"use client";

import Link from "next/link";
import { CheckCircle, Calendar, Clock, MapPin, User } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ConfirmationBooking {
  guestName: string;
  startTime: string | Date;
  endTime: string | Date;
  link: {
    name: string;
    duration: number;
    location: string | null;
    description: string | null;
  };
}

interface BookingConfirmationProps {
  booking: ConfirmationBooking;
}

function formatGoogleCalDate(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatDisplayTime(date: Date): string {
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function BookingConfirmation({ booking }: BookingConfirmationProps) {
  const startTime = new Date(booking.startTime);
  const endTime = new Date(booking.endTime);

  const googleCalUrl = new URL("https://calendar.google.com/calendar/render");
  googleCalUrl.searchParams.set("action", "TEMPLATE");
  googleCalUrl.searchParams.set("text", booking.link.name);
  googleCalUrl.searchParams.set(
    "dates",
    `${formatGoogleCalDate(startTime)}/${formatGoogleCalDate(endTime)}`
  );
  const details = [
    "Meeting with Kelton Wong",
    booking.link.description ?? "",
  ]
    .filter(Boolean)
    .join("\n\n");
  googleCalUrl.searchParams.set("details", details);
  if (booking.link.location) {
    googleCalUrl.searchParams.set("location", booking.link.location);
  }

  return (
    <div className="flex flex-col items-center gap-8 py-4 px-2 text-center">
      {/* Success icon */}
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center ring-4 ring-primary/10">
          <CheckCircle className="w-10 h-10 text-primary" strokeWidth={1.5} />
        </div>
        <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-green-400 flex items-center justify-center">
          <svg
            className="w-3.5 h-3.5 text-green-900"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </span>
      </div>

      {/* Heading */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-foreground">You&apos;re booked!</h2>
        <p className="text-muted-foreground text-base max-w-sm mx-auto">
          Your meeting has been confirmed. A calendar invite has been sent to
          your email.
        </p>
      </div>

      {/* Details card */}
      <div className="w-full max-w-sm bg-card border border-border rounded-2xl overflow-hidden text-left shadow-xl shadow-black/20">
        {/* Card header */}
        <div className="px-6 py-4 bg-primary/10 border-b border-border">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">
            Meeting confirmed
          </p>
          <h3 className="text-lg font-bold text-foreground">
            {booking.link.name}
          </h3>
        </div>

        {/* Card body */}
        <div className="px-6 py-5 space-y-4">
          <div className="flex items-start gap-3">
            <User className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-medium">With</p>
              <p className="text-sm font-semibold text-foreground">
                Kelton Wong
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-medium">Date</p>
              <p className="text-sm font-semibold text-foreground">
                {formatDisplayDate(startTime)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <p className="text-xs text-muted-foreground font-medium">Time</p>
              <p className="text-sm font-semibold text-foreground">
                {formatDisplayTime(startTime)} &ndash;{" "}
                {formatDisplayTime(endTime)}{" "}
                <span className="text-muted-foreground font-normal">
                  ({formatDuration(booking.link.duration)})
                </span>
              </p>
            </div>
          </div>

          {booking.link.location && (
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground font-medium">
                  Location
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {booking.link.location}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CTA buttons */}
      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-sm">
        <Button
          asChild
          className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
        >
          <a
            href={googleCalUrl.toString()}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Add to Google Calendar
          </a>
        </Button>
        <Button
          asChild
          variant="outline"
          className="flex-1 border-border hover:bg-secondary"
        >
          <Link href="/schedule">Book Another Time</Link>
        </Button>
      </div>

      <p className="text-xs text-muted-foreground/60">
        Having trouble?{" "}
        <a
          href="mailto:hello@keltonwong.com"
          className="text-primary hover:underline"
        >
          Contact Kelton directly
        </a>
      </p>
    </div>
  );
}
