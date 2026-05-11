import { auth, signOut } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Calendar,
  Link2,
  ShieldCheck,
  Home,
  LogOut,
  ChevronRight,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/calendar", label: "Calendar", icon: Calendar, exact: false },
  { href: "/admin/links", label: "Scheduling Links", icon: Link2, exact: false },
  { href: "/admin/access", label: "Access Control", icon: ShieldCheck, exact: false },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  const user = session.user;
  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : user.email?.[0]?.toUpperCase() ?? "?";

  return (
    <div className="min-h-screen bg-[hsl(222,47%,11%)] flex">
      {/* ── Sidebar (desktop) ── */}
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 border-r border-white/10 bg-white/[0.03]">
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500 text-white font-bold text-sm select-none">
            KW
          </div>
          <span className="text-white/80 font-semibold text-sm tracking-wide">
            Admin
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-white/60 hover:text-white hover:bg-white/8 transition-colors group"
            >
              <Icon className="h-4 w-4 shrink-0 text-white/40 group-hover:text-white/70" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Bottom: public site link + user */}
        <div className="border-t border-white/10 px-3 py-3 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors"
          >
            <Home className="h-4 w-4 shrink-0" />
            Public Site
          </Link>

          {/* User info + sign out */}
          <div className="flex items-center gap-3 rounded-md px-3 py-2">
            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold shrink-0 select-none">
              {user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.image}
                  alt={user.name ?? "User"}
                  className="w-7 h-7 rounded-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white/70 font-medium truncate">
                {user.name ?? "Admin"}
              </p>
              <p className="text-xs text-white/30 truncate">{user.email}</p>
            </div>
          </div>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/admin/login" });
            }}
          >
            <button
              type="submit"
              className="w-full flex items-center gap-3 rounded-md px-3 py-2 text-sm text-white/40 hover:text-red-400 hover:bg-red-500/5 transition-colors"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      {/* ── Mobile top bar ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 bg-[hsl(222,47%,11%)] border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-blue-500 text-white font-bold text-xs select-none">
            KW
          </div>
          <span className="text-white/80 font-semibold text-sm">Admin</span>
        </div>

        {/* Mobile nav as horizontal pills */}
        <nav className="flex items-center gap-1">
          {navItems.map(({ href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="p-2 rounded-md text-white/50 hover:text-white hover:bg-white/8 transition-colors"
            >
              <Icon className="h-4 w-4" />
            </Link>
          ))}
          <Link
            href="/"
            className="p-2 rounded-md text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
          >
            <Home className="h-4 w-4" />
          </Link>
        </nav>
      </div>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-auto md:pt-0 pt-14">
        <div className="min-h-full p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}
