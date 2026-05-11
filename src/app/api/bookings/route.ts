import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getFreeBusy, createCalendarEvent } from "@/lib/google-calendar";
import { addMinutes, parseISO, isValid, startOfDay, endOfDay, addDays } from "date-fns";
import { z } from "zod";

const createBookingSchema = z.object({
  linkToken: z.string().min(1),
  guestName: z.string().min(1, "Name is required").max(200),
  guestEmail: z.string().email("Valid email is required"),
  startTime: z.string().refine((s) => isValid(parseISO(s)), "Invalid startTime"),
  notes: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { linkToken, guestName, guestEmail, startTime: startTimeStr, notes } = parsed.data;

    // Validate the scheduling link
    const link = await db.schedulingLink.findUnique({
      where: { token: linkToken },
    });

    if (!link) {
      return NextResponse.json(
        { error: "Scheduling link not found" },
        { status: 404 }
      );
    }

    if (!link.isActive) {
      return NextResponse.json(
        { error: "This scheduling link is no longer active" },
        { status: 410 }
      );
    }

    // Visibility check
    if (link.visibility === "ALLOWLIST") {
      const normalised = guestEmail.toLowerCase().trim();
      const allowed = link.allowedEmails.map((e) => e.toLowerCase().trim());
      if (!allowed.includes(normalised)) {
        return NextResponse.json(
          { error: "You are not on the allowed list for this scheduling link" },
          { status: 403 }
        );
      }
    }

    const startTime = parseISO(startTimeStr);
    const endTime = addMinutes(startTime, link.duration);
    const now = new Date();

    // Enforce minNotice
    const minNoticeMs = link.minNotice * 60 * 60 * 1000;
    if (startTime.getTime() - now.getTime() < minNoticeMs) {
      return NextResponse.json(
        { error: "Booking is too soon. Please choose a later time." },
        { status: 400 }
      );
    }

    // Enforce maxAdvance
    const maxDate = addDays(startOfDay(now), link.maxAdvance);
    if (startTime > maxDate) {
      return NextResponse.json(
        { error: "Booking is too far in advance." },
        { status: 400 }
      );
    }

    // Get admin user
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      return NextResponse.json(
        { error: "Server misconfiguration" },
        { status: 500 }
      );
    }

    const adminUser = await db.user.findUnique({
      where: { email: adminEmail },
    });

    if (!adminUser) {
      return NextResponse.json(
        { error: "Admin account not found" },
        { status: 500 }
      );
    }

    // Re-verify the slot is still available
    const busySlots = await getFreeBusy(
      adminUser.id,
      startOfDay(startTime),
      endOfDay(startTime)
    );

    const bufferedStart = new Date(startTime.getTime() - link.bufferBefore * 60_000);
    const bufferedEnd = new Date(endTime.getTime() + link.bufferAfter * 60_000);

    const hasConflict = busySlots.some(
      (busy) => bufferedStart < busy.end && bufferedEnd > busy.start
    );

    if (hasConflict) {
      return NextResponse.json(
        { error: "This time slot is no longer available. Please choose another." },
        { status: 409 }
      );
    }

    // Create the booking in the database
    const booking = await db.booking.create({
      data: {
        linkId: link.id,
        guestName,
        guestEmail,
        startTime,
        endTime,
        notes: notes ?? null,
        status: "CONFIRMED",
      },
    });

    // Create Google Calendar event (best-effort, don't fail if this errors)
    let googleEventId: string | null = null;
    try {
      const calEvent = await createCalendarEvent(adminUser.id, {
        summary: `${link.name} with ${guestName}`,
        description: [
          `Guest: ${guestName} <${guestEmail}>`,
          notes ? `Notes: ${notes}` : null,
        ]
          .filter(Boolean)
          .join("\n"),
        location: link.location ?? undefined,
        startTime,
        endTime,
        attendeeEmail: guestEmail,
        attendeeName: guestName,
      });
      googleEventId = calEvent.id ?? null;

      if (googleEventId) {
        await db.booking.update({
          where: { id: booking.id },
          data: { googleEventId },
        });
      }
    } catch (calError) {
      console.error("[POST /api/bookings] Google Calendar error:", calError);
    }

    return NextResponse.json(
      { ...booking, googleEventId },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/bookings]", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const linkId = searchParams.get("linkId");
    const take = Math.min(parseInt(searchParams.get("take") ?? "50", 10), 200);

    const bookings = await db.booking.findMany({
      where: {
        ...(status ? { status: status as "PENDING" | "CONFIRMED" | "CANCELLED" } : {}),
        ...(linkId ? { linkId } : {}),
      },
      include: {
        link: { select: { id: true, name: true, token: true, duration: true } },
      },
      orderBy: { startTime: "desc" },
      take,
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("[GET /api/bookings]", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}
