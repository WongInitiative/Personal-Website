export type SchedulingLinkWithBookings = {
  id: string;
  token: string;
  name: string;
  duration: number;
  description: string | null;
  location: string | null;
  isActive: boolean;
  visibility: "PUBLIC" | "LINK_ONLY" | "ALLOWLIST";
  allowedEmails: string[];
  bufferBefore: number;
  bufferAfter: number;
  minNotice: number;
  maxAdvance: number;
  createdAt: Date;
  updatedAt: Date;
  bookings?: BookingData[];
};

export type BookingData = {
  id: string;
  linkId: string;
  guestName: string;
  guestEmail: string;
  startTime: Date;
  endTime: Date;
  notes: string | null;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  googleEventId: string | null;
  createdAt: Date;
};

export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  backgroundColor?: string;
  borderColor?: string;
  extendedProps?: Record<string, unknown>;
};

export type TimeSlot = {
  start: Date;
  end: Date;
  available: boolean;
};
