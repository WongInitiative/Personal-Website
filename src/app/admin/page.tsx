import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import {
  Calendar,
  Link2,
  ShieldCheck,
  Users,
  Clock,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { formatDistanceToNow, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays } from "date-fns";

function statusColor(status: string) {
  switch (status) {
    case "CONFIRMED":
      return "bg-green-500/15 text-green-400 border-green-500/20";
    case "PENDING":
      return "bg-yellow-500/15 text-yellow-400 border-yellow-500/20";
    case "CANCELLED":
      return "bg-red-500/15 text-red-400 border-red-500/20";
    default:
      return "bg-white/10 text-white/60";
  }
}

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/admin/login");

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });

  const [
    totalThisMonth,
    upcomingThisWeek,
    activeLinks,
    recentBookings,
  ] = await Promise.all([
    // Total bookings this month
    db.booking.count({
      where: {
        createdAt: { gte: monthStart, lte: monthEnd },
        status: { not: "CANCELLED" },
      },
    }),
    // Upcoming bookings this week
    db.booking.count({
      where: {
        startTime: { gte: weekStart, lte: weekEnd },
        status: "CONFIRMED",
      },
    }),
    // Active scheduling links
    db.schedulingLink.count({ where: { isActive: true } }),
    // Recent bookings (last 5)
    db.booking.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { link: { select: { name: true } } },
    }),
  ]);

  const stats = [
    {
      label: "Bookings This Month",
      value: totalThisMonth,
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      label: "Upcoming This Week",
      value: upcomingThisWeek,
      icon: Clock,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      label: "Active Links",
      value: activeLinks,
      icon: CheckCircle2,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
  ];

  const quickActions = [
    {
      href: "/admin/calendar",
      label: "View Calendar",
      icon: Calendar,
      description: "See your schedule at a glance",
    },
    {
      href: "/admin/links",
      label: "Create New Link",
      icon: Link2,
      description: "Set up a new scheduling page",
    },
    {
      href: "/admin/access",
      label: "Manage Access",
      icon: ShieldCheck,
      description: "Control who can book with you",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">
          Welcome back, {session.user.name?.split(" ")[0] ?? "Admin"}
        </h1>
        <p className="text-white/50 text-sm mt-1">
          Here&apos;s an overview of your scheduling activity.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="rounded-xl border border-white/10 bg-white/[0.03] p-5 flex items-center gap-4"
          >
            <div className={`rounded-lg p-3 ${bg}`}>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-xs text-white/50 mt-0.5">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-3">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {quickActions.map(({ href, label, icon: Icon, description }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 hover:bg-white/[0.06] hover:border-white/20 transition-all"
            >
              <div className="rounded-lg bg-blue-500/10 p-2.5 shrink-0">
                <Icon className="h-5 w-5 text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white group-hover:text-white/90">
                  {label}
                </p>
                <p className="text-xs text-white/40 mt-0.5 truncate">{description}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-white/20 group-hover:text-white/50 shrink-0 transition-colors" />
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Bookings */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider">
            Recent Bookings
          </h2>
          <Link
            href="/admin/access"
            className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
          >
            View all
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center">
            <p className="text-white/40 text-sm">No bookings yet.</p>
            <Link
              href="/admin/links"
              className="mt-2 inline-block text-sm text-blue-400 hover:text-blue-300"
            >
              Create a scheduling link to get started →
            </Link>
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left text-xs font-medium text-white/40 px-5 py-3">
                    Guest
                  </th>
                  <th className="text-left text-xs font-medium text-white/40 px-5 py-3 hidden sm:table-cell">
                    Email
                  </th>
                  <th className="text-left text-xs font-medium text-white/40 px-5 py-3">
                    Time
                  </th>
                  <th className="text-left text-xs font-medium text-white/40 px-5 py-3 hidden md:table-cell">
                    Link
                  </th>
                  <th className="text-left text-xs font-medium text-white/40 px-5 py-3">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking, i) => (
                  <tr
                    key={booking.id}
                    className={`${
                      i < recentBookings.length - 1
                        ? "border-b border-white/5"
                        : ""
                    } hover:bg-white/[0.03] transition-colors`}
                  >
                    <td className="px-5 py-3.5 font-medium text-white/80">
                      {booking.guestName}
                    </td>
                    <td className="px-5 py-3.5 text-white/50 hidden sm:table-cell">
                      {booking.guestEmail}
                    </td>
                    <td className="px-5 py-3.5 text-white/50 whitespace-nowrap">
                      {formatDistanceToNow(booking.startTime, { addSuffix: true })}
                    </td>
                    <td className="px-5 py-3.5 text-white/40 hidden md:table-cell">
                      {booking.link.name}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${statusColor(booking.status)}`}
                      >
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
