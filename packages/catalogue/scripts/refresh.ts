import { setTimeout as wait } from "node:timers/promises";

import { refreshKey } from "../src/refresh";
import { MADE_URL, SHOW_URL } from "../src/sites";

const REQUESTS_AT_ONCE = 20;

async function sitemapUrls(site: string): Promise<string[]> {
  const response = await fetch(`${site}/sitemap.xml`);

  if (!response.ok) throw new Error(`${site}/sitemap.xml answered ${response.status}`);

  return Array.from((await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)).flatMap(([, loc]) => (loc ? [loc.trim()] : []));
}

/**
 * Has both sites drop their cached pages, then opens every page once. The seed
 * has just woken the database, so the pages are read again in that one wake
 * instead of one by one as visitors reach them.
 */
export async function refreshSites(slugs: string[]): Promise<void> {
  for (const site of [MADE_URL, SHOW_URL]) {
    const response = await fetch(`${site}/refresh`, { method: "POST", headers: { Authorization: `Bearer ${refreshKey()}` } });

    if (!response.ok) throw new Error(`${site}/refresh answered ${response.status}: ${await response.text()}`);
  }

  // Vercel drops cached pages worldwide in under a second.
  await wait(2_000);

  const pages = await Promise.all([MADE_URL, SHOW_URL].map(sitemapUrls));

  // The sitemaps leave out what is not a page. The new slugs are named here too,
  // in case a sitemap still answers from before the refresh.
  const urls = [
    ...new Set([
      ...pages.flat(),
      ...["/feed.xml", "/llms.txt", "/ledger.json"].map((path) => MADE_URL + path),
      `${SHOW_URL}/llms.txt`,
      ...slugs.flatMap((slug) => [`/p/${slug}`, `/p/${slug}/opengraph-image`, `/seal/${slug}`, `/badge/${slug}`].map((path) => MADE_URL + path)),
    ]),
  ];

  const queue = urls.values();
  const failed: string[] = [];

  const open = async () => {
    for (const url of queue) {
      const ok = await fetch(url).then(
        async (response) => {
          await response.arrayBuffer();

          return response.ok;
        },
        () => false,
      );

      if (!ok) failed.push(url);
    }
  };

  await Promise.all(Array.from({ length: REQUESTS_AT_ONCE }, open));

  console.info(`refreshed ${urls.length - failed.length} of ${urls.length} pages`);

  if (failed.length > 0) throw new Error(`these pages did not load and will be read at their next visit:\n${failed.join("\n")}`);
}
