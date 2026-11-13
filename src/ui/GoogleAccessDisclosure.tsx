import * as Dialog from "@radix-ui/react-dialog";
import { ShieldCheck } from "lucide-react";
import { useDialogFocus } from "./use-dialog-focus";

export function GoogleAccessDisclosure({
  open,
  accountEmail,
  onCancel,
  onContinue,
}: {
  open: boolean;
  accountEmail?: string;
  onCancel: () => void;
  onContinue: () => void;
}) {
  const focus = useDialogFocus("#accounts button");
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onCancel()}>
      <Dialog.Portal>
        <Dialog.Overlay className="google-access-overlay" />
        <Dialog.Content className="google-access-dialog" {...focus}>
          <ShieldCheck size={24} aria-hidden="true" />
          <Dialog.Title>Before you connect to Google</Dialog.Title>
          <Dialog.Description>
            Calendar Checker uses Google data to show your calendars, save the
            event changes you request and provide reminders.
          </Dialog.Description>
          {accountEmail && (
            <p className="google-access-account">Reconnecting {accountEmail}</p>
          )}
          <ul>
            <li>
              <strong>Data accessed:</strong> your account identity and email,
              calendar list, event details (including titles, times, locations,
              guests and descriptions) and shared free/busy times. Google
              controls which calendars you can read or edit.
            </li>
            <li>
              <strong>Saved on this device:</strong> account and calendar
              information, cached events and pending edits stay in Chrome for
              offline use. Descriptions are included by default; you can exclude
              them in Sync &amp; offline storage.
            </li>
            <li>
              <strong>Direct Google access:</strong> sign-in and calendar
              updates go directly to Google. Requested invitations and Google
              Meet details are sent to Google too. No application backend
              receives your calendar data. There are no ads, analytics or AI
              services.
            </li>
          </ul>
          <p>
            Google handles sign-in and permission approval on its own screens.
            Removing an account from Calendar Checker clears its saved calendar
            data after pending edits are resolved. You can withdraw access in
            your Google Account.
          </p>
          <a
            href="https://calendar.burnpiro.com/privacy.html"
            target="_blank"
            rel="noreferrer"
          >
            Read the privacy policy ↗
          </a>
          <div className="google-access-actions">
            <button className="button subtle" onClick={onCancel}>
              Cancel
            </button>
            <button className="button primary" onClick={onContinue}>
              Continue to Google
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
