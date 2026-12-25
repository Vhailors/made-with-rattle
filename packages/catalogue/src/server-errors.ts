import { DATA_COLLECTION, SENTRY_DSN, withoutQuery, type Site } from "./error-settings";

/**
 * Sends an error a page or route threw on the live server to Sentry. The library
 * is loaded when the first error happens, so a normal request never pays for it.
 */
export async function reportServerError(site: Site, error: Error, path: string): Promise<void> {
  if (process.env.VERCEL_ENV !== "production") return;

  const Sentry = await import("@sentry/node");

  if (!Sentry.getClient()) {
    Sentry.init({
      dsn: SENTRY_DSN,
      environment: "production",
      release: process.env.VERCEL_GIT_COMMIT_SHA,
      dataCollection: DATA_COLLECTION,
      defaultIntegrations: false,
      integrations: [Sentry.linkedErrorsIntegration(), Sentry.dedupeIntegration()],
      initialScope: { tags: { site, side: "server" } },
    });
  }

  Sentry.captureException(error, { extra: { path: withoutQuery(path) } });
  await Sentry.flush(2000);
}
