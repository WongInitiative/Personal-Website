import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AccessControlClient } from "./AccessControlClient";

export default async function AccessControlPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const [links, recentBookings] = await Promise.all([
    db.schedulingLink.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { bookings: true } },
      },
    }),
    db.booking.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        link: { select: { name: true, token: true } },
      },
    }),
  ]);

  return (
    <AccessControlClient
      initialLinks={links.map((l) => ({
        id: l.id,
        name: l.name,
        visibility: l.visibility,
        allowedEmails: l.allowedEmails,
        isActive: l.isActive,
        duration: l.duration,
        bookingCount: l._count.bookings,
      }))}
      recentBookings={recentBookings.map((b) => ({
        id: b.id,
        guestName: b.guestName,
        guestEmail: b.guestEmail,
        startTime: b.startTime.toISOString(),
        status: b.status,
        linkName: b.link.name,
      }))}
    />
  );
}
