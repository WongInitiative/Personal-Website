"use client";

import { cn } from "@/lib/utils";

interface TimeSlotGridProps {
  slots: string[];
  selectedSlot: string | null;
  onSelect: (slot: string) => void;
  isLoading: boolean;
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 === 0 ? 12 : hours % 12;
  const displayMin = String(minutes).padStart(2, "0");
  return `${displayHour}:${displayMin} ${ampm}`;
}

function SkeletonButton() {
  return (
    <div className="h-11 rounded-lg bg-card border border-border animate-pulse" />
  );
}

export function TimeSlotGrid({
  slots,
  selectedSlot,
  onSelect,
  isLoading,
}: TimeSlotGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <SkeletonButton key={i} />
        ))}
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
          <svg
            className="w-6 h-6 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5"
            />
          </svg>
        </div>
        <p className="text-muted-foreground font-medium">
          No availability on this day.
        </p>
        <p className="text-muted-foreground/60 text-sm mt-1">
          Try selecting a different date.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {slots.map((slot) => {
        const isSelected = selectedSlot === slot;
        return (
          <button
            key={slot}
            onClick={() => onSelect(slot)}
            aria-pressed={isSelected}
            className={cn(
              "h-11 rounded-lg border text-sm font-medium transition-all duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              isSelected
                ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/25 scale-[1.02]"
                : "bg-card border-border text-foreground hover:border-primary/50 hover:bg-primary/10 hover:text-primary cursor-pointer"
            )}
          >
            {formatTime(slot)}
          </button>
        );
      })}
    </div>
  );
}
