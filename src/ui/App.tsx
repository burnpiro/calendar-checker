import { useEffect, useRef, useState } from "react";
import { AppError } from "../shared/errors";
import {
  needsReconnect,
  type Account,
  type Command,
  type Settings,
} from "../shared/model";
import { useExtensionState } from "./use-extension-state";
import { AppearanceSettings, LocalStorageSettings } from "./AppearanceSettings";
import { useTheme } from "./use-theme";
import { NotificationSettings } from "./NotificationSettings";
import { WriteSettings } from "./WriteSettings";
import { SyncSettings } from "./SyncSettings";
import { SettingsNavigation } from "./SettingsNavigation";
import {
  AutoSaveStatus,
  useAutoSavePreferences,
} from "./use-auto-save-preferences";
import { numericPreference } from "./preference-autosave";
import { GoogleAccessDisclosure } from "./GoogleAccessDisclosure";
import "./styles.css";
import "./settings.css";

function timeLabel(value: string | null): string {
  if (!value) return "Not checked yet";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function AccountCard({
  account,
  busy,
  staleAfterMinutes,
  run,
}: {
  account: Account;
  busy: boolean;
  staleAfterMinutes: number;
  run: (command: Command, success?: string) => Promise<void>;
}) {
  const stale =
    !account.lastSuccessfulAt ||
    Date.now() - Date.parse(account.lastSuccessfulAt) >
      staleAfterMinutes * 60_000;
  const label = !account.enabled
    ? "Paused"
    : account.status === "reconnect"
      ? "Reconnect needed"
      : account.status === "offline"
        ? account.errorDetails?.networkFailure === "offline"
          ? "Offline"
          : "Connection issue"
        : account.status === "error"
          ? "Check failed"
          : stale
            ? "Check overdue"
            : "Connected";
  return (
    <article className={`account-card ${!account.enabled ? "paused" : ""}`}>
      <div className="account-heading">
        <span className="avatar" aria-hidden="true">
          {account.email.slice(0, 1).toUpperCase()}
        </span>
        <div className="account-identity">
          <h3>{account.email}</h3>
          <span
            className={`status status-${account.enabled ? account.status : "paused"}`}
          >
            {label}
          </span>
        </div>
        <label
          className="switch"
          title={account.enabled ? "Pause account" : "Enable account"}
        >
          <input
            type="checkbox"
            checked={account.enabled}
            disabled={busy}
            aria-label={`Enable ${account.email}`}
            onChange={(event) =>
              void run({
                type: "SET_ENABLED",
                accountId: account.id,
                enabled: event.target.checked,
              })
            }
          />
          <span aria-hidden="true" />
        </label>
      </div>
      {account.errorCode && account.enabled && (
        <p className="inline-warning">
          {new AppError(account.errorCode, account.errorDetails).message}
        </p>
      )}
      <p className="account-summary">
        {account.calendars.length} calendar
        {account.calendars.length === 1 ? "" : "s"} · Last successful check{" "}
        {timeLabel(account.lastSuccessfulAt)}
      </p>
      <details className="calendar-details">
        <summary>View calendar list</summary>
        <ul>
          {account.calendars.map((calendar) => (
            <li key={calendar.id}>
              <span>
                {calendar.summary}
                {calendar.primary && <small>Primary</small>}
              </span>
              <span className="calendar-role">
                {calendar.accessRole}
                {calendar.timeZone ? ` · ${calendar.timeZone}` : ""}
              </span>
            </li>
          ))}
        </ul>
        {account.calendars.length === 0 && (
          <p className="muted">No calendars returned by Google.</p>
        )}
      </details>
      <div className="account-actions">
        {account.status !== "reconnect" && !account.eventsReadGranted && (
          <button
            className="button primary"
            disabled={busy || !account.enabled}
            title="Review Google calendar event access for this account"
            onClick={() =>
              void run(
                { type: "RECONNECT", accountId: account.id },
                "Event access approved.",
              )
            }
          >
            Reconnect
          </button>
        )}
        {account.status === "reconnect" ? (
          <button
            className="button primary"
            disabled={busy || !account.enabled}
            onClick={() =>
              void run(
                { type: "RECONNECT", accountId: account.id },
                "Account reconnected.",
              )
            }
          >
            Reconnect
          </button>
        ) : (
          <button
            className="button subtle"
            disabled={busy || !account.enabled}
            onClick={() =>
              void run(
                { type: "CHECK", accountId: account.id },
                "Connection checked.",
              )
            }
          >
            Check connection
          </button>
        )}
        <details className="account-more">
          <summary>More options</summary>
          <div className="account-secondary-actions">
            <button
              className="button subtle"
              disabled={busy || !account.enabled}
              title="Discard the cached access token for this account and request another without a sign-in prompt."
              onClick={() =>
                void run(
                  { type: "CHECK", accountId: account.id, freshToken: true },
                  "A fresh token was obtained and calendar access verified.",
                )
              }
            >
              Test token renewal
            </button>
            <button
              className="button text danger"
              disabled={busy}
              onClick={() => {
                if (
                  window.confirm(
                    `Remove ${account.email} and its cached calendars/events from this device? This does not sign you out of Google.`,
                  )
                )
                  void run({ type: "REMOVE", accountId: account.id });
              }}
            >
              Remove
            </button>
          </div>
        </details>
      </div>
    </article>
  );
}

function SettingsForm({ settings }: { settings: Settings }) {
  const save = useAutoSavePreferences(
    settings,
    (s) => ({
      interval: s.connectionCheckMinutes.toString(),
      stale: s.staleAfterMinutes.toString(),
    }),
    (d) => ({
      connectionCheckMinutes: numericPreference(d.interval),
      staleAfterMinutes: numericPreference(d.stale),
    }),
  );
  const { interval, stale } = save.draft;
  const setInterval = (interval: string) =>
    save.setDraft((d) => ({ ...d, interval }));
  const setStale = (stale: string) => save.setDraft((d) => ({ ...d, stale }));
  return (
    <form
      className="settings-form"
      onSubmit={(event) => event.preventDefault()}
    >
      <label>
        Connection check interval{" "}
        <span className="input-unit">
          <input
            name="connectionCheckMinutes"
            type="number"
            min="1"
            max="1440"
            step="1"
            required
            value={interval}
            onChange={(event) => setInterval(event.target.value)}
          />{" "}
          minutes
        </span>
        <small>
          Checks account access and refreshes calendar lists. Event sync has its
          own interval in Sync & offline storage.
        </small>
      </label>
      <label>
        Warn when data is older than{" "}
        <span className="input-unit">
          <input
            name="staleAfterMinutes"
            type="number"
            min="1"
            max="10080"
            step="1"
            required
            value={stale}
            onChange={(event) => setStale(event.target.value)}
          />{" "}
          minutes
        </span>
        <small>
          Saved calendar information stays available if a check fails.
        </small>
      </label>
      <AutoSaveStatus {...save} />
    </form>
  );
}

export function App({ compact = false }: { compact?: boolean }) {
  const {
    state,
    busy,
    error,
    notice,
    report,
    progress,
    run: execute,
    setError,
    setNotice,
  } = useExtensionState();
  type AuthorizationRequest = {
    command: Extract<Command, { type: "CONNECT" | "RECONNECT" }>;
    success?: string;
  };
  const [authorization, setAuthorization] = useState<AuthorizationRequest>();
  const pendingAuthorization = useRef<AuthorizationRequest | undefined>(
    undefined,
  );
  const run = (command: Command, success?: string): Promise<void> => {
    if (command.type === "CONNECT" || command.type === "RECONNECT") {
      const request = { command, success };
      pendingAuthorization.current = request;
      setAuthorization(request);
      return Promise.resolve();
    }
    return execute(command, success);
  };
  const cancelAuthorization = () => {
    pendingAuthorization.current = undefined;
    setAuthorization(undefined);
  };
  const continueAuthorization = () => {
    const request = pendingAuthorization.current;
    // Consume before sending so repeated clicks cannot authorize twice.
    cancelAuthorization();
    if (request) void execute(request.command, request.success);
  };
  useTheme(state?.settings.theme);
  const [, setClock] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(
      () => setClock((value) => value + 1),
      30_000,
    );
    return () => window.clearInterval(timer);
  }, []);
  const reconnectCount = state?.accounts.filter(needsReconnect).length ?? 0;
  return (
    <div className={compact ? "app popup" : "app settings-page"}>
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon" aria-hidden="true">
            ▦
          </span>
          <span>Calendar Checker</span>
          <button
            className="button subtle"
            onClick={() =>
              void chrome.tabs.create({
                url: chrome.runtime.getURL("/calendar.html"),
              })
            }
          >
            Open calendar ↗
          </button>
        </div>
        <span className="local-label">
          <span aria-hidden="true">●</span> Stored on this device
        </span>
      </header>
      <main>
        <div className="page-heading">
          <div>
            <p className="eyebrow">YOUR GOOGLE CALENDARS</p>
            <h1>{compact ? "Your accounts" : "Settings"}</h1>
            <p className="lead">
              Manage accounts, personalize your calendar, and choose how you are
              reminded.
            </p>
          </div>
          {compact && (
            <button
              className="button subtle"
              onClick={() => void chrome.runtime.openOptionsPage()}
            >
              Settings ↗
            </button>
          )}
        </div>
        <div className="settings-feedback">
          {error && (
            <div className="banner error" role="alert">
              {error}
            </div>
          )}
          {notice && (
            <div className="banner success" role="status">
              {notice}
            </div>
          )}
          {busy && (
            <div className="working" role="status">
              <span className="spinner" /> {progress}
            </div>
          )}
          {!state && !error && (
            <p className="muted" role="status">
              Loading your accounts…
            </p>
          )}
        </div>
        {state && (
          <div className={compact ? "" : "settings-layout"}>
            {!compact && <SettingsNavigation />}
            <div className="settings-content">
              {reconnectCount > 0 && (
                <div className="banner warning" role="alert">
                  {reconnectCount} account
                  {reconnectCount === 1 ? " needs" : "s need"} to be
                  reconnected. Saved information is still available below.
                </div>
              )}
              {!state.oauthConfigured && (
                <section className="setup-card">
                  <p className="eyebrow">ONE-TIME GOOGLE SETUP</p>
                  <h2>Connect your extension to Google</h2>
                  <p>
                    Register this extension ID as a Chrome Extension OAuth
                    client in Google Cloud:
                  </p>
                  <code className="extension-id">{state.extensionId}</code>
                  <p>
                    Add the resulting client ID to <code>.env.local</code>, then
                    rebuild and reload the extension. Follow{" "}
                    <code>docs/GOOGLE-SETUP.md</code> in the project for each
                    step.
                  </p>
                  {compact && (
                    <button
                      className="button subtle"
                      onClick={() => void chrome.runtime.openOptionsPage()}
                    >
                      Open setup & settings ↗
                    </button>
                  )}
                </section>
              )}
              <section
                id="accounts"
                className="settings-section accounts-section"
              >
                <div className="section-heading">
                  <div>
                    <h2>
                      Connected accounts{" "}
                      <span className="count">{state.accounts.length}</span>
                    </h2>
                    <p className="muted">
                      Choose which accounts are checked in the background.
                    </p>
                  </div>
                  <button
                    className="button primary"
                    disabled={busy || !state.oauthConfigured}
                    onClick={() =>
                      void run(
                        { type: "CONNECT" },
                        "Account connected and calendar list loaded.",
                      )
                    }
                  >
                    + Add Google account
                  </button>
                </div>
                {state.accounts.length === 0 ? (
                  <div className="empty-state">
                    <span className="empty-icon" aria-hidden="true">
                      ◎
                    </span>
                    <h3>A little more connected.</h3>
                    <p>
                      Add your first Google account to see its calendars here.
                      Google will ask for permission.
                    </p>
                  </div>
                ) : (
                  <div className="accounts">
                    {state.accounts.map((account) => (
                      <AccountCard
                        key={account.id}
                        account={account}
                        busy={busy}
                        staleAfterMinutes={state.settings.staleAfterMinutes}
                        run={run}
                      />
                    ))}
                  </div>
                )}
                {state.accounts.length > 0 && (
                  <button
                    className="button subtle"
                    disabled={busy || !state.oauthConfigured}
                    onClick={() =>
                      void run(
                        { type: "CHECK_ALL" },
                        "Enabled accounts checked. See each account for its status.",
                      )
                    }
                  >
                    Check all enabled accounts
                  </button>
                )}
              </section>
              {!compact && (
                <>
                  <div id="appearance" className="settings-block">
                    <AppearanceSettings settings={state.settings} />
                  </div>
                  <div id="notifications" className="settings-block">
                    <NotificationSettings
                      settings={state.settings}
                      accounts={state.accounts}
                      busy={busy}
                      run={run}
                    />
                  </div>
                  <div id="event-defaults" className="settings-block">
                    <WriteSettings
                      accounts={state.accounts}
                      settings={state.settings}
                    />
                  </div>
                  <div id="sync" className="settings-block">
                    <SyncSettings
                      settings={state.settings}
                      accounts={state.accounts}
                      busy={busy}
                      run={run}
                    />
                    <LocalStorageSettings />
                  </div>
                  <details
                    id="connection-settings"
                    className="settings-disclosure settings-advanced"
                  >
                    <summary>
                      <span>Connection & setup</span>
                      <small>Advanced · background account checks</small>
                    </summary>
                    <div className="disclosure-body">
                      <section className="settings-section">
                        <div>
                          <p className="eyebrow">BACKGROUND ACTIVITY</p>
                          <h2>Connection preferences</h2>
                          <p className="muted">
                            Adjust how often Google access is checked. Changes
                            apply immediately.
                          </p>
                        </div>
                        <SettingsForm settings={state.settings} />
                      </section>
                    </div>
                  </details>
                  <details
                    id="diagnostics"
                    className="settings-disclosure settings-advanced"
                  >
                    <summary>
                      <span>Diagnostics</span>
                      <small>
                        Advanced · generate a private local troubleshooting
                        report
                      </small>
                    </summary>
                    <div className="disclosure-body">
                      <section className="settings-section">
                        <div>
                          <p className="eyebrow">TROUBLESHOOTING</p>
                          <h2>Connection diagnostics</h2>
                          <p className="muted">
                            Generate a local report of check results. It
                            excludes tokens, email addresses, account IDs, and
                            calendar names.
                          </p>
                        </div>
                        <div className="diagnostics-actions">
                          <button
                            className="button subtle"
                            disabled={busy}
                            onClick={() =>
                              void run({ type: "GET_DIAGNOSTICS" })
                            }
                          >
                            Generate report
                          </button>
                          {report && (
                            <button
                              className="button subtle"
                              onClick={() => {
                                void navigator.clipboard
                                  .writeText(report)
                                  .then(() => setNotice("Diagnostics copied."))
                                  .catch(() =>
                                    setError(
                                      "Copy failed. Select the report below to copy it manually.",
                                    ),
                                  );
                              }}
                            >
                              Copy report
                            </button>
                          )}
                        </div>
                        {report && (
                          <pre className="diagnostics" tabIndex={0}>
                            {report}
                          </pre>
                        )}
                      </section>
                    </div>
                  </details>
                  <footer>
                    <p>
                      Extension ID <code>{state.extensionId}</code>
                    </p>
                    <p>
                      Preferences, cached events and notification sounds stay on
                      this device.
                    </p>
                  </footer>
                </>
              )}
            </div>
          </div>
        )}
      </main>
      <GoogleAccessDisclosure
        open={Boolean(authorization)}
        accountEmail={
          authorization?.command.type === "RECONNECT"
            ? state?.accounts.find(
                (account) =>
                  authorization.command.type === "RECONNECT" &&
                  account.id === authorization.command.accountId,
              )?.email
            : undefined
        }
        onCancel={cancelAuthorization}
        onContinue={continueAuthorization}
      />
    </div>
  );
}
