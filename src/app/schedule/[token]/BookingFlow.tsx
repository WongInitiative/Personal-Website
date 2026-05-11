"use client";

import { useState, useCallback } from "react";
import { ArrowLeft, ArrowRight, Clock, MapPin, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/scheduling/DatePicker";
import { TimeSlotGrid } from "@/components/scheduling/TimeSlotGrid";
import { BookingConfirmation } from "@/components/scheduling/BookingConfirmation";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface LinkData {
  id: string;
  token: string;
  name: string;
  duration: number;
  description: string | null;
  location: string | null;
  visibility: "PUBLIC" | "LINK_ONLY" | "ALLOWLIST";
  allowedEmails: string[];
  maxAdvance: number;
}

interface ConfirmedBooking {
  guestName: string;
  startTime: string;
  endTime: string;
  link: {
    name: string;
    duration: number;
    location: string | null;
    description: string | null;
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

function formatDisplayDate(iso: string): string {
  // Parse YYYY-MM-DD without timezone shift
  const [y, mo, d] = iso.split("-").map(Number);
  const date = new Date(y, mo - 1, d);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatDisplayTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// ---------------------------------------------------------------------------
// Step indicator
// ---------------------------------------------------------------------------

function StepIndicator({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 rounded-full transition-all duration-300",
            i < current
              ? "bg-primary w-6"
              : i === current
              ? "bg-primary w-10"
              : "bg-border w-6"
          )}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Email Gate (Step 0 — ALLOWLIST only)
// ---------------------------------------------------------------------------

function EmailGate({
  allowedEmails,
  onVerified,
}: {
  allowedEmails: string[];
  onVerified: (email: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const trimmed = email.trim().toLowerCase();
    const allowed = allowedEmails.map((e) => e.toLowerCase());

    setTimeout(() => {
      if (allowed.includes(trimmed)) {
        onVerified(trimmed);
      } else {
        setError(
          "Sorry, you don't have access to book this time slot. Please contact Kelton directly if you believe this is a mistake."
        );
        setLoading(false);
      }
    }, 600);
  }

  return (
    <div className="flex flex-col items-center gap-8 py-4">
      <div className="w-16 h-16 rounded-2xl bg-accent/15 border border-accent/30 flex items-center justify-center">
        <Lock className="w-8 h-8 text-accent" strokeWidth={1.5} />
      </div>

      <div className="text-center space-y-2">
        <h2 className="text-xl font-bold text-foreground">Access Required</h2>
        <p className="text-muted-foreground text-sm max-w-xs">
          This booking page is invite-only. Enter your email to verify access.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="gate-email"
            className="text-sm font-medium text-foreground"
          >
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <input
              id="gate-email"
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder="you@example.com"
              className={cn(
                "w-full pl-10 pr-4 h-11 rounded-lg bg-card border text-foreground text-sm placeholder:text-muted-foreground/60",
                "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background transition-colors",
                error ? "border-destructive" : "border-border"
              )}
            />
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <Button
          type="submit"
          disabled={loading || !email.trim()}
          className="w-full font-semibold"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Verifying…
            </span>
          ) : (
            <span className="flex items-center gap-2">
              Verify access
              <ArrowRight className="w-4 h-4" />
            </span>
          )}
        </Button>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 1 — Date + Time picker
// ---------------------------------------------------------------------------

function DateTimePicker({
  link,
  guestEmail,
  onSelect,
}: {
  link: LinkData;
  guestEmail: string;
  onSelect: (date: string, slot: string) => void;
}) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const fetchSlots = useCallback(
    async (date: string) => {
      setLoadingSlots(true);
      setSlots([]);
      setSelectedSlot(null);
      try {
        const params = new URLSearchParams({
          linkToken: link.token,
          date,
        });
        if (guestEmail) params.set("guestEmail", guestEmail);

        const res = await fetch(`/api/availability?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch availability");
        const data: string[] = await res.json();
        setSlots(data);
      } catch {
        setSlots([]);
      } finally {
        setLoadingSlots(false);
      }
    },
    [link.token, guestEmail]
  );

  function handleDateSelect(date: string) {
    setSelectedDate(date);
    void fetchSlots(date);
  }

  function handleSlotSelect(slot: string) {
    setSelectedSlot(slot);
  }

  function handleContinue() {
    if (selectedDate && selectedSlot) {
      onSelect(selectedDate, selectedSlot);
    }
  }

  return (
    <div className="space-y-8">
      {/* Date picker section */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">
          Select a date
        </h3>
        <DatePicker
          availableDays={[]}
          selectedDate={selectedDate}
          onSelect={handleDateSelect}
          maxAdvance={link.maxAdvance}
        />
      </div>

      {/* Time slots section */}
      {selectedDate && (
        <div>
          <div className="flex items-baseline justify-between mb-4">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Select a time
            </h3>
            <span className="text-xs text-muted-foreground/60">
              {formatDisplayDate(selectedDate)}
            </span>
          </div>
          <TimeSlotGrid
            slots={slots}
            selectedSlot={selectedSlot}
            onSelect={handleSlotSelect}
            isLoading={loadingSlots}
          />
        </div>
      )}

      {/* Continue button */}
      <div className="pt-2">
        <Button
          onClick={handleContinue}
          disabled={!selectedDate || !selectedSlot}
          className="w-full font-semibold"
          size="lg"
        >
          <span className="flex items-center gap-2">
            Continue
            <ArrowRight className="w-4 h-4" />
          </span>
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Step 2 — Guest details form
// ---------------------------------------------------------------------------

function GuestDetailsForm({
  link,
  selectedDate,
  selectedSlot,
  prefillEmail,
  onBack,
  onConfirmed,
}: {
  link: LinkData;
  selectedDate: string;
  selectedSlot: string;
  prefillEmail: string;
  onBack: () => void;
  onConfirmed: (booking: ConfirmedBooking) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState(prefillEmail);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const endTime = new Date(
    new Date(selectedSlot).getTime() + link.duration * 60_000
  ).toISOString();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          linkToken: link.token,
          guestName: name.trim(),
          guestEmail: email.trim().toLowerCase(),
          startTime: selectedSlot,
          notes: notes.trim() || undefined,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          (body as { error?: string }).error ??
            "Booking failed. Please try again."
        );
      }

      onConfirmed({
        guestName: name.trim(),
        startTime: selectedSlot,
        endTime,
        link: {
          name: link.name,
          duration: link.duration,
          location: link.location,
          description: link.description,
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Booking summary card */}
      <div className="rounded-xl bg-primary/8 border border-primary/20 px-5 py-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-3">
          Your booking summary
        </p>
        <div className="space-y-1.5 text-sm">
          <div className="flex items-center gap-2 text-foreground">
            <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
            <span className="font-medium">
              {formatDisplayDate(selectedDate)} at{" "}
              {formatDisplayTime(selectedSlot)}
            </span>
            <span className="text-muted-foreground">
              ({formatDuration(link.duration)})
            </span>
          </div>
          {link.location && (
            <div className="flex items-center gap-2 text-foreground">
              <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
              <span>{link.location}</span>
            </div>
          )}
        </div>
      </div>

      {/* Details form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Your details
        </h3>

        <div className="space-y-1.5">
          <label htmlFor="guest-name" className="text-sm font-medium text-foreground">
            Full name <span className="text-destructive">*</span>
          </label>
          <input
            id="guest-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Smith"
            className={cn(
              "w-full px-4 h-11 rounded-lg bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground/60",
              "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background transition-colors"
            )}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="guest-email" className="text-sm font-medium text-foreground">
            Email address <span className="text-destructive">*</span>
          </label>
          <input
            id="guest-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            readOnly={!!prefillEmail}
            className={cn(
              "w-full px-4 h-11 rounded-lg bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground/60",
              "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background transition-colors",
              prefillEmail && "opacity-70 cursor-not-allowed"
            )}
          />
          {prefillEmail && (
            <p className="text-xs text-muted-foreground/60">
              Pre-filled from your verified email.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="guest-notes" className="text-sm font-medium text-foreground">
            Notes{" "}
            <span className="text-muted-foreground font-normal">(optional)</span>
          </label>
          <textarea
            id="guest-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Anything you'd like Kelton to know before the meeting…"
            className={cn(
              "w-full px-4 py-3 rounded-lg bg-card border border-border text-foreground text-sm placeholder:text-muted-foreground/60 resize-none",
              "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background transition-colors"
            )}
          />
        </div>

        {error && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/30 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            className="flex-1 border-border hover:bg-secondary font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Back
          </Button>
          <Button
            type="submit"
            disabled={loading || !name.trim() || !email.trim()}
            className="flex-1 font-semibold"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Confirming…
              </span>
            ) : (
              "Confirm Booking"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main BookingFlow component
// ---------------------------------------------------------------------------

type FlowStep = "gate" | "datetime" | "details" | "confirmed";

export function BookingFlow({ link }: { link: LinkData }) {
  const needsGate = link.visibility === "ALLOWLIST";

  const [step, setStep] = useState<FlowStep>(needsGate ? "gate" : "datetime");
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedBooking | null>(null);

  // Step numbers for indicator (gate is 0 but hidden, so we map to visible steps)
  const stepIndex =
    step === "gate" ? 0 : step === "datetime" ? 0 : step === "details" ? 1 : 2;
  const totalSteps = 3; // datetime, details, confirmed

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-xl mx-auto px-4 py-12 sm:py-20">
        {/* ---- Header ---- */}
        <div className="mb-10">
          {step !== "confirmed" && (
            <a
              href="/schedule"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 group"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
              All meeting types
            </a>
          )}

          {/* Meeting meta */}
          {step !== "confirmed" && (
            <div className="space-y-3 mb-8">
              <div className="flex items-center gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/30 via-accent/20 to-primary/10 border border-border flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-primary select-none">
                    KW
                  </span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Kelton Wong
                  </p>
                  <h1 className="text-xl font-bold text-foreground leading-tight">
                    {link.name}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  {formatDuration(link.duration)}
                </span>
                {link.location && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    {link.location}
                  </span>
                )}
              </div>

              {link.description && (
                <p className="text-sm text-muted-foreground leading-relaxed max-w-prose">
                  {link.description}
                </p>
              )}
            </div>
          )}

          {/* Step indicator (hidden on gate step) */}
          {step !== "gate" && step !== "confirmed" && (
            <StepIndicator current={stepIndex} total={totalSteps} />
          )}
        </div>

        {/* ---- Content card ---- */}
        <div className="rounded-2xl border border-border bg-card shadow-xl shadow-black/20 p-6 sm:p-8">
          {step === "gate" && (
            <EmailGate
              allowedEmails={link.allowedEmails}
              onVerified={(email) => {
                setVerifiedEmail(email);
                setStep("datetime");
              }}
            />
          )}

          {step === "datetime" && (
            <DateTimePicker
              link={link}
              guestEmail={verifiedEmail}
              onSelect={(date, slot) => {
                setSelectedDate(date);
                setSelectedSlot(slot);
                setStep("details");
              }}
            />
          )}

          {step === "details" && (
            <GuestDetailsForm
              link={link}
              selectedDate={selectedDate}
              selectedSlot={selectedSlot}
              prefillEmail={verifiedEmail}
              onBack={() => setStep("datetime")}
              onConfirmed={(booking) => {
                setConfirmedBooking(booking);
                setStep("confirmed");
              }}
            />
          )}

          {step === "confirmed" && confirmedBooking && (
            <BookingConfirmation booking={confirmedBooking} />
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground/50 mt-10">
          All times shown in your local timezone.
        </p>
      </div>
    </div>
  );
}
