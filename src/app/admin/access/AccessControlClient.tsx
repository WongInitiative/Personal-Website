"use client";

import { useState } from "react";
import {
  ShieldCheck,
  Globe,
  Lock,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { format } from "date-fns";

// ── Types ────────────────────────────────────────────────────────────────────

type Visibility = "PUBLIC" | "LINK_ONLY" | "ALLOWLIST";
type BookingStatus = "PENDING" | "CONFIRMED" | "CANCELLED";

interface LinkSummary {
  id: string;
  name: string;
  visibility: Visibility;
  allowedEmails: string[];
  isActive: boolean;
  duration: number;
  bookingCount: number;
}

interface BookingSummary {
  id: string;
  guestName: string;
  guestEmail: string;
  startTime: string;
  status: BookingStatus;
  linkName: string;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function visibilityConfig(v: Visibility) {
  switch (v) {
    case "PUBLIC":
      return {
        label: "Public",
        description: "Anyone can find and book — link may be indexed.",
        icon: Globe,
        color: "text-green-400",
        bg: "bg-green-500/10",
        border: "border-green-500/20",
        badge: "bg-green-500/15 text-green-400 border-green-500/20",
      };
    case "LINK_ONLY":
      return {
        label: "Link Only",
        description: "Anyone with the link can book — not publicly listed.",
        icon: Lock,
        color: "text-blue-400",
        bg: "bg-blue-500/10",
        border: "border-blue-500/20",
        badge: "bg-blue-500/15 text-blue-400 border-blue-500/20",
      };
    case "ALLOWLIST":
      return {
        label: "Allowlist",
        description: "Only specific email addresses on the allowlist can book.",
        icon: Users,
        color: "text-purple-400",
        bg: "bg-purple-500/10",
        border: "border-purple-500/20",
        badge: "bg-purple-500/15 text-purple-400 border-purple-500/20",
      };
  }
}

function bookingStatusConfig(s: BookingStatus) {
  switch (s) {
    case "CONFIRMED":
      return {
        icon: CheckCircle2,
        color: "text-green-400",
        badge: "bg-green-500/15 text-green-400 border-green-500/20",
      };
    case "PENDING":
      return {
        icon: AlertCircle,
        color: "text-yellow-400",
        badge: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
      };
    case "CANCELLED":
      return {
        icon: XCircle,
        color: "text-red-400",
        badge: "bg-red-500/15 text-red-400 border-red-500/20",
      };
  }
}

const selectCls =
  "rounded-lg border border-white/10 bg-[hsl(222,47%,11%)] px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-colors";

const inputCls =
  "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-colors";

// ── Inline Edit Row ──────────────────────────────────────────────────────────

function LinkRow({ link: initialLink }: { link: LinkSummary }) {
  const [link, setLink] = useState(initialLink);
  const [editing, setEditing] = useState(false);
  const [editVisibility, setEditVisibility] = useState<Visibility>(initialLink.visibility);
  const [editEmails, setEditEmails] = useState(initialLink.allowedEmails.join(", "));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const vis = visibilityConfig(link.visibility);
  const VisIcon = vis.icon;

  function openEdit() {
    setEditVisibility(link.visibility);
    setEditEmails(link.allowedEmails.join(", "));
    setEditing(true);
    setError(null);
  }

  function cancelEdit() {
    setEditing(false);
    setError(null);
  }

  async function saveEdit() {
    setSaving(true);
    setError(null);

    const emails =
      editVisibility === "ALLOWLIST"
        ? editEmails
            .split(",")
            .map((e) => e.trim())
            .filter(Boolean)
        : [];

    try {
      const res = await fetch(`/api/scheduling-links/${link.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visibility: editVisibility,
          allowedEmails: emails,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Failed to save");
      }

      const updated = await res.json();
      setLink((prev) => ({
        ...prev,
        visibility: updated.visibility,
        allowedEmails: updated.allowedEmails,
      }));
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
      {/* Top row */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`rounded-lg p-2 ${vis.bg} shrink-0`}>
            <VisIcon className={`h-4 w-4 ${vis.color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{link.name}</p>
            <p className="text-xs text-white/40">
              {link.bookingCount} bookings ·{" "}
              {link.isActive ? (
                <span className="text-green-400">Active</span>
              ) : (
                <span className="text-white/30">Inactive</span>
              )}
            </p>
          </div>
        </div>

        {!editing && (
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${vis.badge}`}
            >
              <VisIcon className="h-3 w-3" />
              {vis.label}
            </span>
            <button
              onClick={openEdit}
              className="rounded-md p-1.5 text-white/40 hover:text-white hover:bg-white/10 transition-colors"
              title="Edit visibility"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Inline edit */}
      {editing && (
        <div className="space-y-3 pt-1 border-t border-white/10">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-white/50 uppercase tracking-wider">
              Visibility
            </label>
            <select
              className={selectCls}
              value={editVisibility}
              onChange={(e) => setEditVisibility(e.target.value as Visibility)}
            >
              <option value="PUBLIC">Public</option>
              <option value="LINK_ONLY">Link Only</option>
              <option value="ALLOWLIST">Allowlist</option>
            </select>
          </div>

          {/* Visibility description */}
          <p className="text-xs text-white/40">
            {visibilityConfig(editVisibility).description}
          </p>

          {editVisibility === "ALLOWLIST" && (
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-white/50 uppercase tracking-wider">
                Allowed Emails
              </label>
              <textarea
                className={`${inputCls} min-h-[72px] resize-y`}
                placeholder="alice@example.com, bob@example.com"
                value={editEmails}
                onChange={(e) => setEditEmails(e.target.value)}
              />
              <p className="text-xs text-white/30">Comma-separated email addresses</p>
            </div>
          )}

          {error && (
            <p className="text-xs text-red-400">{error}</p>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={saveEdit}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-3 py-1.5 text-xs font-medium text-white transition-colors"
            >
              <Check className="h-3 w-3" />
              {saving ? "Saving…" : "Save"}
            </button>
            <button
              onClick={cancelEdit}
              className="flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 text-xs text-white/50 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="h-3 w-3" />
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Allowlist preview (when not editing) */}
      {!editing && link.visibility === "ALLOWLIST" && link.allowedEmails.length > 0 && (
        <div className="pt-1 border-t border-white/5">
          <p className="text-xs text-white/30 mb-1.5">Allowed emails:</p>
          <div className="flex flex-wrap gap-1.5">
            {link.allowedEmails.slice(0, 5).map((email) => (
              <span
                key={email}
                className="inline-block rounded bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 text-xs text-purple-300"
              >
                {email}
              </span>
            ))}
            {link.allowedEmails.length > 5 && (
              <span className="text-xs text-white/30 self-center">
                +{link.allowedEmails.length - 5} more
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────────────────────

export function AccessControlClient({
  initialLinks,
  recentBookings,
}: {
  initialLinks: LinkSummary[];
  recentBookings: BookingSummary[];
}) {
  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-blue-400" />
          Access Control
        </h1>
        <p className="text-white/50 text-sm mt-1">
          Manage who can see and book your scheduling links.
        </p>
      </div>

      {/* Visibility system explanation */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
        <h2 className="text-sm font-semibold text-white/60 uppercase tracking-wider">
          Visibility Levels
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(["PUBLIC", "LINK_ONLY", "ALLOWLIST"] as Visibility[]).map((v) => {
            const cfg = visibilityConfig(v);
            const Icon = cfg.icon;
            return (
              <div
                key={v}
                className={`rounded-lg border ${cfg.border} ${cfg.bg} p-4 space-y-2`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${cfg.color}`} />
                  <span className={`text-sm font-semibold ${cfg.color}`}>
                    {cfg.label}
                  </span>
                </div>
                <p className="text-xs text-white/50">{cfg.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scheduling links with inline visibility editor */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider">
          Scheduling Links ({initialLinks.length})
        </h2>

        {initialLinks.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center">
            <p className="text-white/40 text-sm">No scheduling links yet.</p>
            <a
              href="/admin/links"
              className="mt-2 inline-block text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              Create one →
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            {initialLinks.map((link) => (
              <LinkRow key={link.id} link={link} />
            ))}
          </div>
        )}
      </div>

      {/* Recent Booking Activity */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-white/40 uppercase tracking-wider">
          Recent Booking Activity
        </h2>

        {recentBookings.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-8 text-center">
            <p className="text-white/40 text-sm">No bookings yet.</p>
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
                  <th className="text-left text-xs font-medium text-white/40 px-5 py-3 hidden md:table-cell">
                    Time
                  </th>
                  <th className="text-left text-xs font-medium text-white/40 px-5 py-3 hidden lg:table-cell">
                    Link
                  </th>
                  <th className="text-left text-xs font-medium text-white/40 px-5 py-3">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.map((booking, i) => {
                  const sc = bookingStatusConfig(booking.status);
                  const StatusIcon = sc.icon;
                  return (
                    <tr
                      key={booking.id}
                      className={`${
                        i < recentBookings.length - 1
                          ? "border-b border-white/5"
                          : ""
                      } hover:bg-white/[0.02] transition-colors`}
                    >
                      <td className="px-5 py-3.5 font-medium text-white/80">
                        {booking.guestName}
                      </td>
                      <td className="px-5 py-3.5 text-white/50 hidden sm:table-cell">
                        {booking.guestEmail}
                      </td>
                      <td className="px-5 py-3.5 text-white/40 whitespace-nowrap hidden md:table-cell">
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3" />
                          {format(new Date(booking.startTime), "MMM d, h:mm a")}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-white/40 hidden lg:table-cell">
                        {booking.linkName}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${sc.badge}`}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
