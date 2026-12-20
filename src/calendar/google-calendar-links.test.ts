import { describe, expect, it } from "vitest";
import { busyEvents } from "./availability";
import {
  eventGoogleCalendarLink,
  googleCalendarLink,
} from "./google-calendar-links";

describe("Google Calendar navigation", () => {
  it("encodes the specific account/calendar without allowing URL injection", () => {
    const calendarId = "shared+calendar@example.test&authuser=other#fragment";
    const url = new URL(
      googleCalendarLink(calendarId, "me+work@example.test", "UTC"),
    );
    expect(url.origin).toBe("https://calendar.google.com");
    expect(url.searchParams.get("cid")).toBe(calendarId);
    expect(url.searchParams.getAll("authuser")).toEqual([
      "me+work@example.test",
    ]);
    expect(url.hash).toBe("");
  });

  it("opens availability on its display-zone date without inventing an event ID", () => {
    const event = busyEvents(
      [{ start: "2026-11-02T00:30:00Z", end: "2026-11-02T01:30:00Z" }],
      { id: "account", email: "me@example.test" },
      {
        id: "shared",
        summary: "Shared",
        primary: false,
        accessRole: "freeBusyReader",
      },
      "2026-11-01T00:00:00Z",
    )[0]!;
    const url = new URL(eventGoogleCalendarLink(event, "America/Los_Angeles")!);
    expect(url.pathname).toBe("/calendar/r/day/2026/11/1");
    expect(url.searchParams.get("ctz")).toBe("America/Los_Angeles");
    expect(url.searchParams.get("cid")).toBe("shared");
    expect(url.searchParams.has("eid")).toBe(false);
    expect(url.href).not.toContain("availability");
    const normal = {
      ...event,
      availabilityOnly: undefined,
      htmlLink: "https://calendar.google.com/calendar/event?eid=original",
    };
    expect(eventGoogleCalendarLink(normal, "UTC")).toBe(normal.htmlLink);
    expect(
      eventGoogleCalendarLink({ ...normal, htmlLink: undefined }, "UTC"),
    ).toBeUndefined();
  });
});
