import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { deleteCalendarEvent } from "@/lib/google-calendar";
import { z } from "zod";

const patchSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const booking = await db.booking.findUnique({
      where: { id },
      include: {
        link: {
          select: {
            id: true,
            name: true,
            token: true,
            duration: true,
            location: true,
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("[GET /api/bookings/[id]]", error);
    return NextResponse.json(
      { error: "Failed to fetch booking" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { status } = parsed.data;

    const existing = await db.booking.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // If cancelling and there's a Google Calendar event, delete it
    if (status === "CANCELLED" && existing.googleEventId) {
      try {
        const adminEmail = process.env.ADMIN_EMAIL;
        if (adminEmail) {
          const adminUser = await db.user.findUnique({
            where: { email: adminEmail },
          });
          if (adminUser && existing.googleEventId) {
            await deleteCalendarEvent(adminUser.id, existing.googleEventId);
          }
        }
      } catch (calError) {
        // Log but don't fail the cancellation
        console.error(
          "[PATCH /api/bookings/[id]] Google Calendar delete error:",
          calError
        );
      }
    }

    const updated = await db.booking.update({
      where: { id },
      data: { status },
      include: {
        link: { select: { id: true, name: true, token: true } },
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("[PATCH /api/bookings/[id]]", error);
    return NextResponse.json(
      { error: "Failed to update booking" },
      { status: 500 }
    );
  }
}
