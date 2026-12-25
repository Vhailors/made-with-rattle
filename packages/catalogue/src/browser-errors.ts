import { DATA_COLLECTION, SENTRY_DSN, withoutQuery, type Site } from "./error-settings";

// A page that throws in a loop is one fault, not a hundred reports.
const MAX_REPORTS = 5;

async function report(site: Site, error: Error): Promise<void> {
  const Sentry = await import("@sentry/browser");

  if (!Sentry.getClient()) {
    Sentry.init({
      dsn: SENTRY_DSN,
      environment: "production",
      dataCollection: DATA_COLLECTION,
      // Only what a single report needs: no sessions, breadcrumbs or patched browser functions.
      defaultIntegrations: false,
      integrations: [Sentry.linkedErrorsIntegration(), Sentry.dedupeIntegration(), Sentry.httpContextIntegration()],
      initialScope: { tags: { site, side: "browser" } },
      beforeSend: (event) => {
        if (event.request?.url) event.request.url = withoutQuery(event.request.url);

        return event;
      },
    });
  }

  Sentry.captureException(error);
}

/**
 * Sends a visitor's uncaught errors to Sentry. The library is fetched when the
 * first error happens, so a page that works never downloads it. Only the live
 * address reports; an error without its Error object (another origin's script,
 * mostly browser extensions) says nothing useful and is dropped.
 */
export function watchBrowserErrors(site: Site): void {
  if (window.location.hostname !== site) return;

  let sent = 0;

  const send = (error: Error) => {
    if (sent >= MAX_REPORTS) return;
    sent += 1;
    report(site, error).catch(() => {});
  };

  window.addEventListener("error", ({ error }) => {
    if (error instanceof Error) send(error);
  });

  window.addEventListener("unhandledrejection", ({ reason }) => {
    if (reason instanceof Error) send(reason);
  });
}
