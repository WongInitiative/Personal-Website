import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getFreeBusy } from "@/lib/google-calendar";
import { generateTimeSlots } from "@/lib/utils";
import { addDays, startOfDay, endOfDay, parseISO, isValid } from "date-fns";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const linkToken = searchParams.get("linkToken");
    const dateParam = searchParams.get("date"); // YYYY-MM-DD
    const guestEmail = searchParams.get("guestEmail");

    if (!linkToken || !dateParam) {
      return NextResponse.json(
        { error: "linkToken and date are required" },
        { status: 400 }
      );
    }

    // Parse and validate the date
    const parsedDate = parseISO(dateParam);
    if (!isValid(parsedDate)) {
      return NextResponse.json({ error: "Invalid date format" }, { status: 400 });
    }

    // Look up the scheduling link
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
      if (!guestEmail) {
        return NextResponse.json(
          { error: "guestEmail is required for this scheduling link" },
          { status: 403 }
        );
      }
      const normalised = guestEmail.toLowerCase().trim();
      const allowed = link.allowedEmails.map((e) => e.toLowerCase().trim());
      if (!allowed.includes(normalised)) {
        return NextResponse.json(
          { error: "You are not on the allowed list for this scheduling link" },
          { status: 403 }
        );
      }
    }

    // Enforce minNotice: the date must be at least minNotice hours from now
    const now = new Date();
    const minNoticeMs = link.minNotice * 60 * 60 * 1000;
    const dayStart = startOfDay(parsedDate);
    if (dayStart.getTime() < now.getTime() - minNoticeMs) {
      return NextResponse.json({ slots: [] });
    }

    // Enforce maxAdvance: the date must be within maxAdvance days
    const maxDate = addDays(startOfDay(now), link.maxAdvance);
    if (dayStart > maxDate) {
      return NextResponse.json({ slots: [] });
    }

    // Get the admin user id from ADMIN_EMAIL env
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

    // Get free/busy for the full day
    const timeMin = startOfDay(parsedDate);
    const timeMax = endOfDay(parsedDate);

    const busySlots = await getFreeBusy(adminUser.id, timeMin, timeMax);

    // Generate available slots
    const availableSlots = generateTimeSlots(
      parsedDate,
      link.duration,
      busySlots,
      9,  // workday start hour
      18, // workday end hour
      link.bufferBefore,
      link.bufferAfter
    );

    // Filter by minNotice (slots must be at least minNotice hours from now)
    const earliestAllowed = new Date(now.getTime() + minNoticeMs);
    const filteredSlots = availableSlots.filter(
      (slot) => slot >= earliestAllowed
    );

    return NextResponse.json({
      slots: filteredSlots.map((s) => s.toISOString()),
    });
  } catch (error) {
    console.error("[GET /api/availability]", error);
    return NextResponse.json(
      { error: "Failed to fetch availability" },
      { status: 500 }
    );
  }
}
