import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { marked } from "marked";
import { parse } from "yaml";
import { z } from "zod";

import { PUBLISHER, RATTLE_LANGUAGE, type SchemaNode } from "./structured-data";

// Each site keeps its articles as Markdown files in its own content/blog folder.
// A blog page reads those files and never the database, so opening one wakes nothing.

const Day = z.iso.date();

/** The block between the two `---` lines at the top of an article. AGENTS.md explains each field. */
const HeadSchema = z
  .strictObject({
    title: z.string().min(1).max(110),
    description: z.string().min(70).max(160),
    published: Day,
    updated: Day.optional(),
    answer: z.string().min(1),
    picture: z.strictObject({
      src: z.string().startsWith("/media/"),
      alt: z.string().min(1),
      caption: z.string().min(1),
      width: z.int().positive(),
      height: z.int().positive(),
    }),
    product: z.strictObject({ name: z.string().min(1), url: z.url({ protocol: /^https$/ }), line: z.string().min(1) }),
    sources: z.array(z.strictObject({ label: z.string().min(1), url: z.url(), date: Day })).min(1),
    corrections: z.array(z.strictObject({ date: Day, text: z.string().min(1) })).default([]),
  })
  .refine((head) => head.product.line.split(head.product.name).length === 2, {
    path: ["product", "line"],
    error: "The line must hold the product's name exactly once: that is where the link goes",
  });

export type Article = Omit<z.infer<typeof HeadSchema>, "updated"> & {
  slug: string;
  /** The day of the last change, or the day it came out. */
  updated: string;
  /** The text below the head, as HTML. */
  html: string;
};

function readArticle(file: string): Article {
  const slug = file.replace(/\.md$/, "");
  const [, head, text] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(readFileSync(join(process.cwd(), "content/blog", file), "utf8")) ?? [];

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`content/blog/${file}: name it in lowercase words joined by hyphens`);

  if (head === undefined || text === undefined) throw new Error(`content/blog/${file}: it must open with a head between two --- lines`);
  const parsed = HeadSchema.safeParse(parse(head));

  if (!parsed.success) throw new Error(`content/blog/${file}: ${z.prettifyError(parsed.error)}`);

  return { ...parsed.data, slug, updated: parsed.data.updated ?? parsed.data.published, html: marked.parse(text, { async: false }) };
}

/** Every article of the site that is running, newest first. Every file in the folder is out, except its README. */
export function blogArticles(): Article[] {
  return readdirSync(join(process.cwd(), "content/blog"))
    .filter((file) => file.endsWith(".md") && file !== "README.md")
    .map(readArticle)
    .toSorted((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
}

const latestChange = (articles: readonly Article[]) => articles.map((article) => article.updated).toSorted().at(-1);

export function blogIndexNode(site: string, title: string, articles: readonly Article[]): SchemaNode {
  return {
    "@type": "CollectionPage",
    url: `${site}/blog`,
    name: title,
    dateModified: latestChange(articles),
  };
}

export function articleNode(site: string, article: Article): SchemaNode {
  const url = `${site}/blog/${article.slug}`;

  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: url,
    headline: article.title,
    description: article.description,
    abstract: article.answer,
    inLanguage: "en",
    datePublished: article.published,
    dateModified: article.updated,
    author: { "@id": PUBLISHER["@id"] },
    publisher: { "@id": PUBLISHER["@id"] },
    about: RATTLE_LANGUAGE,
    citation: article.sources.map((source) => source.url),
    isPartOf: { "@id": `${site}/#website` },
    image: {
      "@type": "ImageObject",
      contentUrl: `${site}${article.picture.src}`,
      caption: article.picture.caption,
      width: article.picture.width,
      height: article.picture.height,
    },
  };
}

/** The blog's part of llms.txt, or nothing before the first article. */
export function blogLines(site: string): string[] {
  const articles = blogArticles();

  if (articles.length === 0) return [];

  return ["## Blog", "", ...articles.map((article) => `- [${article.title}](${site}/blog/${article.slug}): ${article.answer} ${article.updated}.`), ""];
}

/** The blog's part of the sitemap, or nothing before the first article. */
export function blogPages(site: string) {
  const articles = blogArticles();

  if (articles.length === 0) return [];

  return [
    { url: `${site}/blog`, lastModified: latestChange(articles), changeFrequency: "weekly" as const, priority: 0.8 },
    ...articles.map((article) => ({
      url: `${site}/blog/${article.slug}`,
      lastModified: article.updated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
