"use client";

import { cn } from "@/lib/utils";

interface DatePickerProps {
  availableDays: string[];
  selectedDate: string | null;
  onSelect: (date: string) => void;
  maxAdvance: number;
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function toLocalISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function DatePicker({
  availableDays,
  selectedDate,
  onSelect,
  maxAdvance,
}: DatePickerProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const maxDate = new Date(today);
  maxDate.setDate(maxDate.getDate() + maxAdvance);

  // Build 30-day chip list starting from today
  const chips: Date[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    chips.push(d);
  }

  const availableSet = new Set(availableDays);

  return (
    <div className="w-full">
      <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
        {chips.map((date) => {
          const iso = toLocalISODate(date);
          const isToday = iso === toLocalISODate(today);
          const isPast = date < today;
          const isBeyondMax = date > maxDate;
          const isWeekend = date.getDay() === 0 || date.getDay() === 6;
          const hasSlots = availableSet.has(iso);
          const isSelected = selectedDate === iso;

          // Disable if: past, beyond max, or weekend with no known slots
          const disabled = isPast || isBeyondMax || (!hasSlots && isWeekend);

          return (
            <button
              key={iso}
              onClick={() => !disabled && onSelect(iso)}
              disabled={disabled}
              aria-pressed={isSelected}
              aria-label={`${DAY_NAMES[date.getDay()]} ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`}
              className={cn(
                "flex flex-col items-center gap-0.5 min-w-[56px] px-3 py-3 rounded-xl border text-sm font-medium transition-all duration-150 select-none",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                isSelected
                  ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-105"
                  : disabled
                  ? "bg-card/40 border-border/30 text-muted-foreground/40 cursor-not-allowed"
                  : hasSlots
                  ? "bg-card border-border text-foreground hover:border-primary/60 hover:bg-primary/10 hover:text-primary cursor-pointer"
                  : "bg-card/60 border-border/50 text-muted-foreground cursor-pointer hover:border-border"
              )}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">
                {DAY_NAMES[date.getDay()]}
              </span>
              <span
                className={cn(
                  "text-lg font-bold leading-none",
                  isToday && !isSelected && "text-primary"
                )}
              >
                {date.getDate()}
              </span>
              <span className="text-[10px] opacity-60 leading-none">
                {MONTH_NAMES[date.getMonth()]}
              </span>
              {isToday && (
                <span
                  className={cn(
                    "w-1 h-1 rounded-full mt-0.5",
                    isSelected ? "bg-primary-foreground" : "bg-primary"
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
