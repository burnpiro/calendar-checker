import { useDialogFocus } from "../use-dialog-focus";
import * as Dialog from "@radix-ui/react-dialog";
import { CalendarDays, Clock3, MapPin, UserRound, X } from "lucide-react";
import { EVENT_TYPE_NAMES, type CalendarEvent } from "../../calendar/model";
import { eventWhen } from "../../calendar/presentation";
import { eventGoogleCalendarLink } from "../../calendar/google-calendar-links";
import type { Settings } from "../../shared/preferences";

export function EventDetails({
  event,
  onClose,
  timeZone,
  secondaryTimeZone,
  format,
  onEdit,
  pending,
  editingError,
  preparing,
}: {
  event: CalendarEvent | null;
  onClose: () => void;
  timeZone: string;
  secondaryTimeZone?: string;
  format: Settings["timeFormat"];
  onEdit?: (scope: "event" | "series") => void;
  pending?: boolean;
  editingError?: string;
  preparing?: boolean;
}) {
  const dialogFocus = useDialogFocus();
  const googleCalendarUrl = event
    ? eventGoogleCalendarLink(event, timeZone)
    : undefined;
  return (
    <Dialog.Root
      open={Boolean(event)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          className="event-dialog"
          {...dialogFocus}
          aria-describedby="event-description"
        >
          {event && (
            <>
              <div className="event-detail-heading">
                <span
                  className="event-type-chip"
                  style={{ borderColor: event.color }}
                >
                  {event.availabilityOnly
                    ? "Availability"
                    : EVENT_TYPE_NAMES[event.eventType]}
                </span>
                <Dialog.Close
                  className="icon-button"
                  aria-label="Close event details"
                >
                  <X size={18} />
                </Dialog.Close>
              </div>
              <Dialog.Title className="event-detail-title">
                {event.title}
              </Dialog.Title>
              <div className="event-detail-lines">
                <p>
                  <Clock3 size={17} />
                  <span>
                    {eventWhen(event, timeZone, format)}
                    <small>{event.allDay ? "Date-only event" : timeZone}</small>
                  </span>
                </p>
                {secondaryTimeZone && !event.allDay && (
                  <p>
                    <Clock3 size={17} />
                    <span>
                      {eventWhen(event, secondaryTimeZone, format)}
                      <small>{secondaryTimeZone}</small>
                    </span>
                  </p>
                )}
                <p>
                  <CalendarDays size={17} />
                  <span>{event.calendarName}</span>
                </p>
                <p>
                  <UserRound size={17} />
                  <span>{event.accountName}</span>
                </p>
                {event.location && (
                  <p>
                    <MapPin size={17} />
                    <span>{event.location}</span>
                  </p>
                )}
                {event.organizer && (
                  <p>
                    <UserRound size={17} />
                    <span>
                      Organizer: {event.organizer}
                      {event.attendeeCount !== undefined && (
                        <small>
                          {event.attendeeCount} attendees
                          {event.responseStatus
                            ? ` · Your response: ${event.responseStatus}`
                            : ""}
                        </small>
                      )}
                    </span>
                  </p>
                )}
                {event.recurringEventId && (
                  <p>
                    <CalendarDays size={17} />
                    <span>
                      Recurring event instance
                      <small>Original time zone: {event.timeZone}</small>
                    </span>
                  </p>
                )}
              </div>
              <Dialog.Description
                id="event-description"
                className="event-description"
              >
                {event.availabilityOnly
                  ? "Only availability is shared. Google does not provide event titles or details; overlapping events may appear as one busy period."
                  : event.descriptionOmitted
                    ? "Description not downloaded because of your privacy setting."
                    : event.description || "No description."}
              </Dialog.Description>
              {!event.availabilityOnly && (
                <p className="editor-note">
                  {event.transparency === "transparent" ? "Free" : "Busy"} ·{" "}
                  {event.visibility ?? "default"} visibility
                </p>
              )}
              {event.conferenceStatus === "pending" && (
                <p className="editor-note">
                  Google is creating the meeting link. Sync again shortly.
                </p>
              )}
              {event.conferenceStatus === "failure" && (
                <p className="write-error">
                  Google could not create this meeting link. Edit the event to
                  request a new Google Meet.
                </p>
              )}
              {editingError && (
                <p className="write-error" role="alert">
                  {editingError}
                </p>
              )}
              {preparing && <p role="status">Loading event for editing…</p>}
              {event.availabilityOnly ? (
                <p className="editor-note">
                  Busy periods are read-only and do not send event reminders.
                </p>
              ) : pending ? (
                <p className="editor-note">
                  This event has a pending change. Open Pending changes to
                  review it.
                </p>
              ) : onEdit ? (
                <div className="event-write-actions">
                  <button
                    className="write-button primary"
                    disabled={preparing}
                    onClick={() => onEdit("event")}
                  >
                    {event.recurringEventId ? "Edit occurrence" : "Edit event"}
                  </button>
                  {event.recurringEventId && (
                    <button
                      className="write-button"
                      disabled={preparing}
                      onClick={() => onEdit("series")}
                    >
                      Edit series
                    </button>
                  )}
                </div>
              ) : (
                <p className="editor-note">
                  This event is read-only here. Specialized, locked and
                  non-writable events can be managed in Google Calendar.
                </p>
              )}
              {(googleCalendarUrl || event.meetingLink) && (
                <div className="event-links">
                  {googleCalendarUrl && (
                    <a
                      href={googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {event.availabilityOnly
                        ? "View busy time in Google Calendar ↗"
                        : "Open in Google Calendar ↗"}
                    </a>
                  )}
                  {event.meetingLink && (
                    <a
                      href={event.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Join meeting ↗
                    </a>
                  )}
                </div>
              )}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
