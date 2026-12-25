import type { Article } from "./blog";

export const escapeXml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** The blog as Atom (RFC 4287). A day has no hour, so each stamp is that day at midnight UTC. */
export function blogFeed({ url, name, articles }: { url: string; name: string; articles: readonly Article[] }): Response {
  const [newest] = articles;

  if (!newest) return new Response("The first article is not out yet\n", { status: 404 });

  const feed = `${url}/blog/feed.xml`;
  const changed = articles.reduce((day, article) => (article.updated > day ? article.updated : day), newest.updated);

  const body = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">',
    `  <id>${feed}</id>`,
    `  <title>${escapeXml(name)}: blog</title>`,
    `  <link rel="self" type="application/atom+xml" href="${feed}"/>`,
    `  <link rel="alternate" type="text/html" href="${url}/blog"/>`,
    `  <updated>${changed}T00:00:00Z</updated>`,
    "  <author><name>Raijuna</name></author>",
    ...articles.map((article) =>
      [
        "  <entry>",
        `    <id>${url}/blog/${article.slug}</id>`,
        `    <title>${escapeXml(article.title)}</title>`,
        `    <link rel="alternate" type="text/html" href="${url}/blog/${article.slug}"/>`,
        `    <published>${article.published}T00:00:00Z</published>`,
        `    <updated>${article.updated}T00:00:00Z</updated>`,
        `    <summary>${escapeXml(article.answer)}</summary>`,
        "  </entry>",
      ].join("\n"),
    ),
    "</feed>",
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
}
