"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventClickArg, EventInput } from "@fullcalendar/core";
import { RefreshCw, X, Calendar, MapPin, User, Mail, Clock, Tag } from "lucide-react";
import { format } from "date-fns";

interface ExtendedProps {
  type: "google" | "booking";
  guestName?: string;
  guestEmail?: string;
  notes?: string;
  status?: string;
  linkName?: string;
  location?: string;
  description?: string;
}

interface SelectedEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  extendedProps: ExtendedProps;
}

export default function AdminCalendarPage() {
  const calendarRef = useRef<FullCalendar>(null);
  const [events, setEvents] = useState<EventInput[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SelectedEvent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async (showSyncState = false) => {
    if (showSyncState) setSyncing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/calendar");
      if (!res.ok) throw new Error("Failed to fetch calendar events");
      const data = await res.json();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  function handleEventClick(info: EventClickArg) {
    const { event } = info;
    setSelectedEvent({
      id: event.id,
      title: event.title,
      start: event.start!,
      end: event.end!,
      extendedProps: event.extendedProps as ExtendedProps,
    });
  }

  function closeModal() {
    setSelectedEvent(null);
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Calendar className="h-6 w-6 text-blue-400" />
            My Calendar
          </h1>
          <p className="text-white/50 text-sm mt-1">
            View your schedule and bookings in one place.
          </p>
        </div>
        <button
          onClick={() => fetchEvents(true)}
          disabled={syncing || loading}
          className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? "Syncing…" : "Sync with Google Calendar"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-white/50">
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-blue-500" />
          Bookings
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-500" />
          Google Calendar
        </div>
      </div>

      {/* Calendar */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden p-1">
        {loading ? (
          <div className="flex items-center justify-center h-[600px]">
            <div className="text-white/40 text-sm flex items-center gap-2">
              <RefreshCw className="h-4 w-4 animate-spin" />
              Loading calendar…
            </div>
          </div>
        ) : (
          <div className="fc-wrapper">
            <style>{`
              .fc-wrapper .fc {
                --fc-border-color: rgba(255,255,255,0.07);
                --fc-button-bg-color: rgba(255,255,255,0.06);
                --fc-button-border-color: rgba(255,255,255,0.1);
                --fc-button-hover-bg-color: rgba(255,255,255,0.12);
                --fc-button-hover-border-color: rgba(255,255,255,0.2);
                --fc-button-active-bg-color: rgba(59,130,246,0.5);
                --fc-button-active-border-color: rgba(59,130,246,0.6);
                --fc-button-text-color: rgba(255,255,255,0.8);
                --fc-today-bg-color: rgba(59,130,246,0.06);
                --fc-page-bg-color: transparent;
                --fc-neutral-bg-color: transparent;
                --fc-list-event-hover-bg-color: rgba(255,255,255,0.04);
                --fc-event-border-color: transparent;
                color: rgba(255,255,255,0.8);
                font-size: 0.875rem;
              }
              .fc-wrapper .fc .fc-toolbar-title {
                font-size: 1rem;
                font-weight: 600;
                color: rgba(255,255,255,0.9);
              }
              .fc-wrapper .fc .fc-col-header-cell-cushion,
              .fc-wrapper .fc .fc-daygrid-day-number {
                color: rgba(255,255,255,0.5);
                text-decoration: none;
              }
              .fc-wrapper .fc .fc-timegrid-slot-label-cushion {
                color: rgba(255,255,255,0.35);
                font-size: 0.7rem;
              }
              .fc-wrapper .fc .fc-button {
                font-size: 0.8rem;
                padding: 0.3rem 0.7rem;
                border-radius: 0.4rem;
                text-transform: capitalize;
                font-weight: 500;
              }
              .fc-wrapper .fc .fc-button:focus {
                box-shadow: none;
              }
              .fc-wrapper .fc .fc-event {
                border-radius: 4px;
                font-size: 0.75rem;
                padding: 1px 3px;
                cursor: pointer;
              }
              .fc-wrapper .fc .fc-scrollgrid {
                border-radius: 0.5rem;
              }
              .fc-wrapper .fc .fc-timegrid-now-indicator-line {
                border-color: rgba(239,68,68,0.7);
              }
              .fc-wrapper .fc .fc-timegrid-now-indicator-arrow {
                border-top-color: rgba(239,68,68,0.7);
                border-bottom-color: rgba(239,68,68,0.7);
              }
            `}</style>
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="timeGridWeek"
              headerToolbar={{
                left: "prev,next today",
                center: "title",
                right: "dayGridMonth,timeGridWeek,timeGridDay",
              }}
              events={events}
              eventClick={handleEventClick}
              height={640}
              allDaySlot={true}
              slotMinTime="07:00:00"
              slotMaxTime="21:00:00"
              nowIndicator={true}
              weekends={true}
              eventTimeFormat={{
                hour: "numeric",
                minute: "2-digit",
                meridiem: "short",
              }}
            />
          </div>
        )}
      </div>

      {/* Event Detail Modal */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[hsl(222,47%,14%)] shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`inline-block h-2 w-2 rounded-full shrink-0 ${
                      selectedEvent.extendedProps.type === "booking"
                        ? "bg-blue-400"
                        : "bg-slate-400"
                    }`}
                  />
                  <span className="text-xs text-white/40 uppercase tracking-wider">
                    {selectedEvent.extendedProps.type === "booking"
                      ? "Booking"
                      : "Google Calendar"}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-white leading-tight">
                  {selectedEvent.title}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="rounded-md p-1.5 text-white/40 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Time */}
            <div className="flex items-center gap-2 text-sm text-white/60">
              <Clock className="h-4 w-4 text-white/30 shrink-0" />
              <span>
                {format(selectedEvent.start, "EEEE, MMMM d, yyyy")}
                <br />
                {format(selectedEvent.start, "h:mm a")} –{" "}
                {format(selectedEvent.end, "h:mm a")}
              </span>
            </div>

            {/* Booking-specific fields */}
            {selectedEvent.extendedProps.type === "booking" && (
              <>
                {selectedEvent.extendedProps.guestName && (
                  <div className="flex items-center gap-2 text-sm text-white/60">
                    <User className="h-4 w-4 text-white/30 shrink-0" />
                    <span>{selectedEvent.extendedProps.guestName}</span>
                  </div>
                )}
                {selectedEvent.extendedProps.guestEmail && (
                  <div className="flex items-center gap-2 text-sm text-white/60">
                    <Mail className="h-4 w-4 text-white/30 shrink-0" />
                    <a
                      href={`mailto:${selectedEvent.extendedProps.guestEmail}`}
                      className="hover:text-white transition-colors"
                    >
                      {selectedEvent.extendedProps.guestEmail}
                    </a>
                  </div>
                )}
                {selectedEvent.extendedProps.linkName && (
                  <div className="flex items-center gap-2 text-sm text-white/60">
                    <Tag className="h-4 w-4 text-white/30 shrink-0" />
                    <span>{selectedEvent.extendedProps.linkName}</span>
                  </div>
                )}
                {selectedEvent.extendedProps.status && (
                  <div>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                        selectedEvent.extendedProps.status === "CONFIRMED"
                          ? "bg-green-500/15 text-green-400 border-green-500/20"
                          : selectedEvent.extendedProps.status === "PENDING"
                          ? "bg-yellow-500/15 text-yellow-400 border-yellow-500/20"
                          : "bg-red-500/15 text-red-400 border-red-500/20"
                      }`}
                    >
                      {selectedEvent.extendedProps.status}
                    </span>
                  </div>
                )}
                {selectedEvent.extendedProps.notes && (
                  <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-sm text-white/60">
                    <p className="text-xs text-white/30 mb-1 font-medium uppercase tracking-wider">
                      Notes
                    </p>
                    {selectedEvent.extendedProps.notes}
                  </div>
                )}
              </>
            )}

            {/* Google event fields */}
            {selectedEvent.extendedProps.type === "google" && (
              <>
                {selectedEvent.extendedProps.location && (
                  <div className="flex items-center gap-2 text-sm text-white/60">
                    <MapPin className="h-4 w-4 text-white/30 shrink-0" />
                    <span>{selectedEvent.extendedProps.location}</span>
                  </div>
                )}
                {selectedEvent.extendedProps.description && (
                  <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-sm text-white/60">
                    <p className="text-xs text-white/30 mb-1 font-medium uppercase tracking-wider">
                      Description
                    </p>
                    {selectedEvent.extendedProps.description}
                  </div>
                )}
              </>
            )}

            <div className="pt-2 border-t border-white/10">
              <button
                onClick={closeModal}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/60 hover:text-white hover:bg-white/10 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
