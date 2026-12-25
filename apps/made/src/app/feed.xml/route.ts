import { escapeXml } from "@rattle/catalogue/feed";
import { GROUP_LABEL, KIND_LABEL } from "@rattle/catalogue/types";
import { MADE_URL, datasheetUrl } from "@rattle/catalogue/sites";

import { catalogue } from "@/lib/catalogue";

export const revalidate = false;

const FEED_URL = `${MADE_URL}/feed.xml`;

// Atom (RFC 4287) so a feed reader can follow new ledger entries. dateAdded is
// a calendar day, so each entry's updated stamp is that day at midnight UTC.
export async function GET() {
  const { projects, meta } = await catalogue();

  const entries = projects
    .toSorted((a, b) => b.dateAdded.localeCompare(a.dateAdded) || a.name.localeCompare(b.name))
    .map((entry) => {
      const url = datasheetUrl(entry.slug);

      return [
        "  <entry>",
        `    <id>${escapeXml(url)}</id>`,
        `    <title>${escapeXml(entry.name)}</title>`,
        `    <link rel="alternate" type="text/html" href="${escapeXml(url)}"/>`,
        `    <updated>${entry.dateAdded}T00:00:00Z</updated>`,
        `    <published>${entry.dateAdded}T00:00:00Z</published>`,
        `    <summary>${escapeXml(entry.summary)}</summary>`,
        `    <category term="${entry.group}" label="${escapeXml(GROUP_LABEL[entry.group])}"/>`,
        `    <category term="${entry.kind}" label="${escapeXml(KIND_LABEL[entry.kind])}"/>`,
        "  </entry>",
      ].join("\n");
    });

  const body = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">',
    `  <id>${FEED_URL}</id>`,
    "  <title>made with rattle: new entries</title>",
    "  <subtitle>New programs and proofs added to the unofficial ledger of projects built with Rattle.</subtitle>",
    `  <link rel="self" type="application/atom+xml" href="${FEED_URL}"/>`,
    `  <link rel="alternate" type="text/html" href="${MADE_URL}/"/>`,
    `  <updated>${new Date(meta.refreshedAt).toISOString()}</updated>`,
    "  <author><name>made with rattle</name></author>",
    ...entries,
    "</feed>",
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
}
