import { SENTRY_ORIGIN } from "./error-settings";

// The policy both sites send. Pages are cached, so an inline script cannot carry
// a fresh nonce for each visit: Next.js's own inline scripts and the pages' style
// attributes need 'unsafe-inline'. Everything else comes from the site itself,
// except error reports and the contact panel's messages, which raijuna.com takes.
// The show's 3D loader reads its textures from blob: URLs.
const POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' blob: https://www.raijuna.com ${SENTRY_ORIGIN}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const HEADERS = [
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The directory's shake-to-hear button reads the phone's motion sensors, so those stay on.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

/** For next.config's `headers`. A development server needs eval and a socket, so it goes without the policy. */
export function securityHeaders() {
  const headers =
    process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: POLICY }, ...HEADERS] : HEADERS;

  return [{ source: "/:path*", headers }];
}
