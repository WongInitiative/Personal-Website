"use client";

import React, { useState, useEffect } from "react";
import {
  Link2,
  Plus,
  Copy,
  Check,
  Pencil,
  Trash2,
  Globe,
  Lock,
  Users,
  ToggleLeft,
  ToggleRight,
  Clock,
} from "lucide-react";

// ── Types ───────────────────────────────────────────────────────────────────

type Visibility = "PUBLIC" | "LINK_ONLY" | "ALLOWLIST";

interface SchedulingLink {
  id: string;
  token: string;
  name: string;
  duration: number;
  description: string | null;
  location: string | null;
  isActive: boolean;
  visibility: Visibility;
  allowedEmails: string[];
  bufferBefore: number;
  bufferAfter: number;
  minNotice: number;
  maxAdvance: number;
  createdAt: string;
  updatedAt: string;
  bookingCount: number;
}

interface LinkFormData {
  name: string;
  duration: number;
  description: string;
  location: string;
  customLocation: string;
  isActive: boolean;
  visibility: Visibility;
  allowedEmails: string;
  bufferBefore: number;
  bufferAfter: number;
  minNotice: number;
  maxAdvance: number;
}

const DEFAULT_FORM: LinkFormData = {
  name: "",
  duration: 30,
  description: "",
  location: "Google Meet",
  customLocation: "",
  isActive: true,
  visibility: "LINK_ONLY",
  allowedEmails: "",
  bufferBefore: 0,
  bufferAfter: 0,
  minNotice: 24,
  maxAdvance: 30,
};

const LOCATION_PRESETS = ["Google Meet", "Phone Call", "In Person", "Custom"];

// ── Helpers ─────────────────────────────────────────────────────────────────

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function visibilityInfo(v: Visibility) {
  switch (v) {
    case "PUBLIC":
      return {
        label: "Public",
        icon: Globe,
        color: "bg-green-500/15 text-green-400 border-green-500/20",
      };
    case "LINK_ONLY":
      return {
        label: "Link Only",
        icon: Lock,
        color: "bg-blue-500/15 text-blue-400 border-blue-500/20",
      };
    case "ALLOWLIST":
      return {
        label: "Allowlist",
        icon: Users,
        color: "bg-purple-500/15 text-purple-400 border-purple-500/20",
      };
  }
}

// ── Sub-components ───────────────────────────────────────────────────────────

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string | undefined;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-white/60 uppercase tracking-wider">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-white/30">{hint}</p>}
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-colors";

const selectCls =
  "w-full rounded-lg border border-white/10 bg-[hsl(222,47%,11%)] px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-colors";

// ── Link Form Dialog ─────────────────────────────────────────────────────────

function LinkFormDialog({
  open,
  onClose,
  initial,
  onSave,
  saving,
}: {
  open: boolean;
  onClose: () => void;
  initial: LinkFormData;
  onSave: (data: LinkFormData) => Promise<void>;
  saving: boolean;
}) {
  const [form, setForm] = useState<LinkFormData>(initial);

  // reset when dialog opens with new data
  useEffect(() => {
    if (open) setForm(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const set = <K extends keyof LinkFormData>(key: K, value: LinkFormData[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(form);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[hsl(222,47%,13%)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit}>
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[hsl(222,47%,13%)]">
            <h2 className="text-base font-semibold text-white">
              {initial.name ? "Edit Scheduling Link" : "Create Scheduling Link"}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-white/40 hover:text-white transition-colors text-xl leading-none"
            >
              ×
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-5">
            {/* Name */}
            <Field label="Name">
              <input
                className={inputCls}
                placeholder="e.g. 30-min Coffee Chat"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                required
              />
            </Field>

            {/* Duration */}
            <Field label="Duration">
              <select
                className={selectCls}
                value={form.duration}
                onChange={(e) => set("duration", Number(e.target.value))}
              >
                {[15, 30, 45, 60, 90, 120].map((d) => (
                  <option key={d} value={d}>
                    {formatDuration(d)}
                  </option>
                ))}
              </select>
            </Field>

            {/* Description */}
            <Field label="Description (optional)">
              <textarea
                className={`${inputCls} min-h-[80px] resize-y`}
                placeholder="What is this meeting for?"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </Field>

            {/* Location */}
            <Field label="Location">
              <select
                className={selectCls}
                value={LOCATION_PRESETS.includes(form.location) ? form.location : "Custom"}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val !== "Custom") {
                    set("location", val);
                    set("customLocation", "");
                  } else {
                    set("location", "Custom");
                  }
                }}
              >
                {LOCATION_PRESETS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              {form.location === "Custom" && (
                <input
                  className={`${inputCls} mt-2`}
                  placeholder="Enter custom location or address"
                  value={form.customLocation}
                  onChange={(e) => set("customLocation", e.target.value)}
                />
              )}
            </Field>

            {/* Visibility */}
            <Field label="Visibility">
              <select
                className={selectCls}
                value={form.visibility}
                onChange={(e) => set("visibility", e.target.value as Visibility)}
              >
                <option value="PUBLIC">Public — anyone can find and book</option>
                <option value="LINK_ONLY">Link Only — anyone with the link can book</option>
                <option value="ALLOWLIST">Allowlist — only specific emails can book</option>
              </select>
            </Field>

            {/* Allowed emails (only when ALLOWLIST) */}
            {form.visibility === "ALLOWLIST" && (
              <Field
                label="Allowed Emails"
                hint="Comma-separated email addresses"
              >
                <textarea
                  className={`${inputCls} min-h-[80px] resize-y`}
                  placeholder="alice@example.com, bob@example.com"
                  value={form.allowedEmails}
                  onChange={(e) => set("allowedEmails", e.target.value)}
                />
              </Field>
            )}

            {/* Buffers */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Buffer Before">
                <select
                  className={selectCls}
                  value={form.bufferBefore}
                  onChange={(e) => set("bufferBefore", Number(e.target.value))}
                >
                  {[0, 5, 10, 15].map((v) => (
                    <option key={v} value={v}>
                      {v === 0 ? "None" : `${v} min`}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Buffer After">
                <select
                  className={selectCls}
                  value={form.bufferAfter}
                  onChange={(e) => set("bufferAfter", Number(e.target.value))}
                >
                  {[0, 5, 10, 15].map((v) => (
                    <option key={v} value={v}>
                      {v === 0 ? "None" : `${v} min`}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Min notice / Max advance */}
            <div className="grid grid-cols-2 gap-3">
              <Field label="Min Notice" hint="Minimum hours before booking">
                <select
                  className={selectCls}
                  value={form.minNotice}
                  onChange={(e) => set("minNotice", Number(e.target.value))}
                >
                  {[1, 2, 4, 8, 24, 48].map((v) => (
                    <option key={v} value={v}>
                      {v < 24 ? `${v}h` : `${v / 24}d`}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Max Advance" hint="Maximum days in advance">
                <select
                  className={selectCls}
                  value={form.maxAdvance}
                  onChange={(e) => set("maxAdvance", Number(e.target.value))}
                >
                  {[7, 14, 30, 60, 90].map((v) => (
                    <option key={v} value={v}>
                      {v} days
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {/* Active toggle */}
            <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-white/80">Active</p>
                <p className="text-xs text-white/40 mt-0.5">
                  Allow guests to book through this link
                </p>
              </div>
              <button
                type="button"
                onClick={() => set("isActive", !form.isActive)}
                className="shrink-0"
              >
                {form.isActive ? (
                  <ToggleRight className="h-7 w-7 text-blue-400" />
                ) : (
                  <ToggleLeft className="h-7 w-7 text-white/30" />
                )}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 flex items-center justify-end gap-3 px-6 py-4 border-t border-white/10 bg-[hsl(222,47%,13%)]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-transparent px-4 py-2 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed px-5 py-2 text-sm font-medium text-white transition-colors"
            >
              {saving ? "Saving…" : "Save Link"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Delete Confirm Dialog ────────────────────────────────────────────────────

function DeleteDialog({
  link,
  onCancel,
  onConfirm,
  deleting,
}: {
  link: SchedulingLink;
  onCancel: () => void;
  onConfirm: () => void;
  deleting: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-[hsl(222,47%,13%)] shadow-2xl p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-red-500/10 p-2.5">
            <Trash2 className="h-5 w-5 text-red-400" />
          </div>
          <h2 className="text-base font-semibold text-white">Delete Link</h2>
        </div>
        <p className="text-sm text-white/60">
          Are you sure you want to delete{" "}
          <span className="font-medium text-white">{link.name}</span>? This
          will also delete all associated bookings. This action cannot be
          undone.
        </p>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onCancel}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white/60 hover:text-white hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="rounded-lg bg-red-600 hover:bg-red-500 disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition-colors"
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main Client Component ────────────────────────────────────────────────────

export function SchedulingLinksClient({
  initialLinks,
  origin,
}: {
  initialLinks: SchedulingLink[];
  origin: string;
}) {
  const [links, setLinks] = useState<SchedulingLink[]>(initialLinks);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<SchedulingLink | null>(null);
  const [formInitial, setFormInitial] = useState<LinkFormData>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SchedulingLink | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // ── Open create dialog ──────────────────────────────────────────────────
  function openCreate() {
    setEditingLink(null);
    setFormInitial({ ...DEFAULT_FORM });
    setDialogOpen(true);
    setError(null);
  }

  // ── Open edit dialog ────────────────────────────────────────────────────
  function openEdit(link: SchedulingLink) {
    setEditingLink(link);
    const isCustomLoc =
      link.location !== null && !["Google Meet", "Phone Call", "In Person"].includes(link.location);
    setFormInitial({
      name: link.name,
      duration: link.duration,
      description: link.description ?? "",
      location: isCustomLoc ? "Custom" : (link.location ?? "Google Meet"),
      customLocation: isCustomLoc ? (link.location ?? "") : "",
      isActive: link.isActive,
      visibility: link.visibility,
      allowedEmails: link.allowedEmails.join(", "),
      bufferBefore: link.bufferBefore,
      bufferAfter: link.bufferAfter,
      minNotice: link.minNotice,
      maxAdvance: link.maxAdvance,
    });
    setDialogOpen(true);
    setError(null);
  }

  function closeDialog() {
    setDialogOpen(false);
    setEditingLink(null);
    setError(null);
  }

  // ── Save (create or update) ─────────────────────────────────────────────
  async function handleSave(data: LinkFormData) {
    setSaving(true);
    setError(null);

    const resolvedLocation =
      data.location === "Custom" ? data.customLocation || null : data.location;

    const emails =
      data.visibility === "ALLOWLIST"
        ? data.allowedEmails
            .split(",")
            .map((e) => e.trim())
            .filter(Boolean)
        : [];

    const payload = {
      name: data.name,
      duration: data.duration,
      description: data.description || null,
      location: resolvedLocation,
      isActive: data.isActive,
      visibility: data.visibility,
      allowedEmails: emails,
      bufferBefore: data.bufferBefore,
      bufferAfter: data.bufferAfter,
      minNotice: data.minNotice,
      maxAdvance: data.maxAdvance,
    };

    try {
      if (editingLink) {
        const res = await fetch(`/api/scheduling-links/${editingLink.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error ?? "Failed to update link");
        }
        const updated: SchedulingLink = await res.json();
        setLinks((prev) =>
          prev.map((l) => (l.id === updated.id ? { ...updated, bookingCount: l.bookingCount } : l))
        );
      } else {
        const res = await fetch("/api/scheduling-links", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error ?? "Failed to create link");
        }
        const created: SchedulingLink = await res.json();
        setLinks((prev) => [{ ...created, bookingCount: 0 }, ...prev]);
      }
      closeDialog();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setSaving(false);
    }
  }

  // ── Toggle active ───────────────────────────────────────────────────────
  async function toggleActive(link: SchedulingLink) {
    setTogglingId(link.id);
    try {
      const res = await fetch(`/api/scheduling-links/${link.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !link.isActive }),
      });
      if (!res.ok) throw new Error("Failed to update");
      const updated: SchedulingLink = await res.json();
      setLinks((prev) =>
        prev.map((l) => (l.id === updated.id ? { ...updated, bookingCount: l.bookingCount } : l))
      );
    } catch {
      // silently fail; user can retry
    } finally {
      setTogglingId(null);
    }
  }

  // ── Copy link URL ───────────────────────────────────────────────────────
  function copyLink(link: SchedulingLink) {
    const url = `${origin}/schedule?token=${link.token}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(link.id);
      setTimeout(() => setCopiedId(null), 2000);
    });
  }

  // ── Delete ──────────────────────────────────────────────────────────────
  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/scheduling-links/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      setLinks((prev) => prev.filter((l) => l.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      // silently fail
    } finally {
      setDeleting(false);
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Link2 className="h-6 w-6 text-blue-400" />
            Scheduling Links
          </h1>
          <p className="text-white/50 text-sm mt-1">
            Create and manage your booking pages.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-4 py-2 text-sm font-medium text-white transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create New Link
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Links list */}
      {links.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-12 text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-blue-500/10 p-4">
              <Link2 className="h-8 w-8 text-blue-400" />
            </div>
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">
            No scheduling links yet
          </h2>
          <p className="text-white/50 text-sm mb-6">
            Create your first scheduling link to start accepting bookings.
          </p>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-5 py-2.5 text-sm font-medium text-white transition-colors"
          >
            <Plus className="h-4 w-4" />
            Create Your First Link
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {links.map((link) => {
            const vis = visibilityInfo(link.visibility);
            const VisIcon = vis.icon;

            return (
              <div
                key={link.id}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-5"
              >
                <div className="flex items-start gap-4">
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="text-base font-semibold text-white">
                        {link.name}
                      </h3>
                      {/* Visibility badge */}
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${vis.color}`}
                      >
                        <VisIcon className="h-3 w-3" />
                        {vis.label}
                      </span>
                      {/* Active/inactive badge */}
                      {link.isActive ? (
                        <span className="inline-flex items-center rounded-full border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-400">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-xs font-medium text-white/40">
                          Inactive
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-white/40">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDuration(link.duration)}
                      </span>
                      {link.location && (
                        <span>{link.location}</span>
                      )}
                      <span>{link.bookingCount} bookings</span>
                    </div>

                    {link.description && (
                      <p className="mt-2 text-xs text-white/40 line-clamp-2">
                        {link.description}
                      </p>
                    )}

                    {/* Link URL */}
                    <div className="mt-2 flex items-center gap-2">
                      <code className="text-xs text-white/30 bg-white/5 rounded px-2 py-1 truncate max-w-xs">
                        {`${origin}/schedule?token=${link.token}`}
                      </code>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Copy */}
                    <button
                      onClick={() => copyLink(link)}
                      title="Copy booking link"
                      className="rounded-md p-2 text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      {copiedId === link.id ? (
                        <Check className="h-4 w-4 text-green-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>

                    {/* Toggle active */}
                    <button
                      onClick={() => toggleActive(link)}
                      disabled={togglingId === link.id}
                      title={link.isActive ? "Deactivate" : "Activate"}
                      className="rounded-md p-2 text-white/40 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
                    >
                      {link.isActive ? (
                        <ToggleRight className="h-5 w-5 text-blue-400" />
                      ) : (
                        <ToggleLeft className="h-5 w-5" />
                      )}
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => openEdit(link)}
                      title="Edit link"
                      className="rounded-md p-2 text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => setDeleteTarget(link)}
                      title="Delete link"
                      className="rounded-md p-2 text-white/40 hover:text-red-400 hover:bg-red-500/5 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <LinkFormDialog
        key={editingLink?.id ?? "new"}
        open={dialogOpen}
        onClose={closeDialog}
        initial={formInitial}
        onSave={handleSave}
        saving={saving}
      />

      {/* Delete Confirm Dialog */}
      {deleteTarget && (
        <DeleteDialog
          link={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          deleting={deleting}
        />
      )}
    </>
  );
}
