// The two sites link to each other. Each deployment can point the links at its
// sibling preview; production falls back to the real domains.
const trim = (url: string) => url.replace(/\/+$/, "");

export const MADE_DOMAIN_URL = "https://madewithrattle.com";

export const SHOW_DOMAIN_URL = "https://rattle.show";

export const MADE_URL = trim(process.env.NEXT_PUBLIC_MADE_URL || MADE_DOMAIN_URL);

export const SHOW_URL = trim(process.env.NEXT_PUBLIC_SHOW_URL || SHOW_DOMAIN_URL);

// IndexNow proves a site owns this key by fetching /<key>.txt from the site
// itself, so each app's public/ folder holds a file of that name containing
// exactly the key. Changing the key means renaming both files too.
export const INDEXNOW_KEY = "e5da277037e155548af266a67cae44c7";

export const datasheetUrl = (slug: string) => `${MADE_URL}/p/${slug}`;

export const exhibitUrl = (slug: string) => `${SHOW_URL}/#${slug}`;

const FASTER_URL = "https://fasteralternatives.com";

/** The entries Faster Alternatives has a timed row for: what the row compares, and its page. */
const TIMED = new Map([
  ["rattle-gz", { pair: "gz against gzip", row: "gzip" }],
  ["weklund-rattle-bench", { pair: "Rattle against cargo build", row: "cargo-build" }],
  ["rjq", { pair: "rjq against jq", row: "jq" }],
]);

export function timedRow(slug: string) {
  const timed = TIMED.get(slug);

  return timed ? { pair: timed.pair, url: `${FASTER_URL}/faster-than/${timed.row}` } : null;
}

export const MARACA_CREDIT = "Maraca by Polyfork (https://polyfork.dev/asset/maraca-dc6dce), CC BY 4.0";

export const MARACA_URL = "https://polyfork.dev/asset/maraca-dc6dce";
