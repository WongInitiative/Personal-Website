import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { listCalendarEvents } from "@/lib/google-calendar";
import { addDays } from "date-fns";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const timeMin = new Date();
    const timeMax = addDays(timeMin, 60);

    // Fetch Google Calendar events and bookings in parallel
    const [googleEvents, bookings] = await Promise.all([
      listCalendarEvents(userId, timeMin, timeMax).catch(() => []),
      db.booking.findMany({
        where: {
          startTime: { gte: timeMin, lte: timeMax },
          status: { not: "CANCELLED" },
        },
        include: {
          link: { select: { name: true } },
        },
        orderBy: { startTime: "asc" },
      }),
    ]);

    // Format Google Calendar events
    const formattedGoogleEvents = googleEvents
      .filter((event) => event.start && (event.start.dateTime || event.start.date))
      .map((event) => ({
        id: `google-${event.id}`,
        title: event.summary ?? "(No title)",
        start: event.start!.dateTime ?? event.start!.date!,
        end: event.end?.dateTime ?? event.end?.date ?? event.start!.dateTime ?? event.start!.date!,
        backgroundColor: "rgba(100,116,139,0.7)",
        borderColor: "rgba(100,116,139,0.9)",
        textColor: "rgba(255,255,255,0.85)",
        extendedProps: {
          type: "google" as const,
          location: event.location ?? null,
          description: event.description ?? null,
        },
      }));

    // Format bookings
    const formattedBookings = bookings.map((booking) => ({
      id: `booking-${booking.id}`,
      title: `${booking.guestName} — ${booking.link.name}`,
      start: booking.startTime.toISOString(),
      end: booking.endTime.toISOString(),
      backgroundColor: "rgba(59,130,246,0.75)",
      borderColor: "rgba(59,130,246,0.9)",
      textColor: "rgba(255,255,255,0.95)",
      extendedProps: {
        type: "booking" as const,
        guestName: booking.guestName,
        guestEmail: booking.guestEmail,
        notes: booking.notes ?? null,
        status: booking.status,
        linkName: booking.link.name,
      },
    }));

    return NextResponse.json([...formattedGoogleEvents, ...formattedBookings]);
  } catch (error) {
    console.error("[GET /api/calendar]", error);
    return NextResponse.json(
      { error: "Failed to fetch calendar events" },
      { status: 500 }
    );
  }
}
