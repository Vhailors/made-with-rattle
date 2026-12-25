// Public by design: a DSN only lets a client send events to this one Sentry project.
export const SENTRY_DSN = "https://5ba2094541891f67c0880062f914af76@o4510466347106304.ingest.de.sentry.io/4512646227689552";

export const SENTRY_ORIGIN = new URL(SENTRY_DSN).origin;

export type Site = "madewithrattle.com" | "rattle.show";

/** What a report leaves out: nothing in it may say who the visitor is. */
export const DATA_COLLECTION = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: { allow: ["user-agent"] }, response: false },
  httpBodies: [],
  urlQueryParams: false,
  stackFrameVariables: false,
};

/** An address without its query and fragment. */
export function withoutQuery(url: string): string {
  return url.replace(/[?#].*$/s, "");
}
