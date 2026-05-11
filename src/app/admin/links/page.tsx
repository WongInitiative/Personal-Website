import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { SchedulingLinksClient } from "./SchedulingLinksClient";

export default async function SchedulingLinksPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const links = await db.schedulingLink.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { bookings: true } },
    },
  });

  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <SchedulingLinksClient
        initialLinks={links.map((l) => ({
          ...l,
          createdAt: l.createdAt.toISOString(),
          updatedAt: l.updatedAt.toISOString(),
          bookingCount: l._count.bookings,
        }))}
        origin={origin}
      />
    </div>
  );
}
