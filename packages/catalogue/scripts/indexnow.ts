/**
 * Tells IndexNow (Bing, Yandex, Seznam and others) about every page in both
 * live sitemaps. Run it after a production deploy, once the deploy serves the
 * pages it should announce.
 *
 *   pnpm indexnow            # check each key file, then submit both sitemaps
 *   pnpm indexnow --dry-run  # check each key file and print the URLs only
 */
import { INDEXNOW_KEY, MADE_DOMAIN_URL, SHOW_DOMAIN_URL } from "../src/sites";

const dryRun = process.argv.includes("--dry-run");

const ENDPOINT = "https://api.indexnow.org/indexnow";

async function text(url: string): Promise<string> {
  const response = await fetch(url, { redirect: "manual" });

  if (response.status !== 200) throw new Error(`${url} answered ${response.status}, expected 200`);

  return response.text();
}

for (const site of [MADE_DOMAIN_URL, SHOW_DOMAIN_URL]) {
  const keyLocation = `${site}/${INDEXNOW_KEY}.txt`;

  // IndexNow answers 403 for every URL when the key file is missing, so a
  // deploy that has not shipped the file yet fails here with a clearer message.
  const keyFile = await fetch(keyLocation, { redirect: "manual" });

  if (keyFile.status !== 200 || (await keyFile.text()).trim() !== INDEXNOW_KEY) {
    throw new Error(`${keyLocation} does not serve the IndexNow key (${keyFile.status}); deploy it before submitting`);
  }

  const sitemap = await text(`${site}/sitemap.xml`);

  const urlList = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).flatMap(([, loc]) => (loc ? [loc.trim()] : []));

  if (urlList.length === 0) throw new Error(`${site}/sitemap.xml lists no URLs`);

  if (dryRun) {
    console.info(`${site}: ${urlList.length} URLs`, urlList);

    continue;
  }

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: new URL(site).host, key: INDEXNOW_KEY, keyLocation, urlList }),
  });

  // 200 means the key is known and the URLs were taken; 202 means they were
  // taken while IndexNow still checks the key file.
  if (response.status !== 200 && response.status !== 202) {
    throw new Error(`IndexNow refused ${site}: ${response.status} ${await response.text()}`);
  }

  console.info(`${site}: IndexNow answered ${response.status} for ${urlList.length} URLs`);
}
