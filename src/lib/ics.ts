import type { TimeSlot } from "@/interfaces";

const SLOT_HOURS: Record<TimeSlot, { start: string; end: string }> = {
  Manhã: { start: "09:00:00", end: "12:00:00" },
  Tarde: { start: "13:00:00", end: "17:00:00" },
  Noite: { start: "19:00:00", end: "22:00:00" },
};

function toIcsDate(date: string, time: string): string {
  return `${date.replaceAll("-", "")}T${time.replaceAll(":", "")}`;
}

function toGCalDate(date: string, time: string): string {
  return `${date.replaceAll("-", "")}T${time.replaceAll(":", "")}Z`;
}

export interface CalendarEventDetails {
  title: string;
  description: string;
  location: string;
  date: string;
  timeSlot: TimeSlot;
}

export function buildIcsContent({
  title,
  description,
  location,
  date,
  timeSlot,
}: CalendarEventDetails): string {
  const { start, end } = SLOT_HOURS[timeSlot];
  const dtStart = toIcsDate(date, start);
  const dtEnd = toIcsDate(date, end);
  const stamp = toIcsDate(
    new Date().toISOString().slice(0, 10),
    new Date().toISOString().slice(11, 19)
  );

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gruppio//Agendador de Eventos//PT-BR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${crypto.randomUUID()}@gruppio.app`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `LOCATION:${escapeIcs(location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function escapeIcs(value: string): string {
  return value.replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n");
}

export function downloadIcsFile(details: CalendarEventDetails) {
  const content = buildIcsContent(details);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${details.title.replace(/\s+/g, "-").toLowerCase()}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildGoogleCalendarUrl({
  title,
  description,
  location,
  date,
  timeSlot,
}: CalendarEventDetails): string {
  const { start, end } = SLOT_HOURS[timeSlot];
  const dates = `${toGCalDate(date, start)}/${toGCalDate(date, end)}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates,
    details: description,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
