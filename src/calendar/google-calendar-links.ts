import { Temporal } from "temporal-polyfill";
import type { CalendarEvent } from "./model";

/** Browser navigation only: never use availability keys as Google event IDs. */
export function googleCalendarLink(
  calendarId: string,
  accountEmail: string,
  timeZone: string,
  start?: string,
): string {
  const day = start
    ? Temporal.Instant.from(start).toZonedDateTimeISO(timeZone)
    : undefined;
  const path = day
    ? `/calendar/r/day/${day.year}/${day.month}/${day.day}`
    : "/calendar/r";
  const url = new URL(path, "https://calendar.google.com");
  url.searchParams.set("authuser", accountEmail);
  url.searchParams.set("cid", calendarId);
  url.searchParams.set("ctz", timeZone);
  return url.href;
}

export function eventGoogleCalendarLink(
  event: CalendarEvent,
  timeZone: string,
): string | undefined {
  return event.availabilityOnly
    ? googleCalendarLink(
        event.calendarId,
        event.accountName,
        timeZone,
        event.start,
      )
    : event.htmlLink;
}
