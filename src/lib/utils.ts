import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function generateTimeSlots(
  date: Date,
  durationMinutes: number,
  busySlots: { start: Date; end: Date }[],
  workdayStart = 9,
  workdayEnd = 18,
  bufferBefore = 0,
  bufferAfter = 0
): Date[] {
  const slots: Date[] = [];
  const start = new Date(date);
  start.setHours(workdayStart, 0, 0, 0);

  const end = new Date(date);
  end.setHours(workdayEnd, 0, 0, 0);

  const now = new Date();
  let current = new Date(start);

  while (current < end) {
    const slotEnd = new Date(current.getTime() + durationMinutes * 60_000);
    if (slotEnd > end) break;

    // Skip past slots
    if (current <= now) {
      current = new Date(current.getTime() + 30 * 60_000);
      continue;
    }

    const bufferedStart = new Date(current.getTime() - bufferBefore * 60_000);
    const bufferedEnd = new Date(slotEnd.getTime() + bufferAfter * 60_000);

    const hasConflict = busySlots.some(
      (busy) => bufferedStart < busy.end && bufferedEnd > busy.start
    );

    if (!hasConflict) {
      slots.push(new Date(current));
    }

    current = new Date(current.getTime() + 30 * 60_000);
  }

  return slots;
}
