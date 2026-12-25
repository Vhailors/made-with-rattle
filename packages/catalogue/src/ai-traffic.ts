import { getCache } from "@vercel/functions";
import { sql } from "drizzle-orm";
import { z } from "zod";

import { createDb } from "./db";
import { aiVisits } from "./schema";

// The sources aeo/report.md's Measurement section asks to count. Each app's
// proxy.ts repeats these names in its matcher, which Next.js reads as literal
// text at build time, so a name added here must be added there too.
export const AI_CRAWLERS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "bingbot",
  "Googlebot",
] as const;

export const AI_REFERRERS = [
  "chatgpt.com",
  "chat.openai.com",
  "perplexity.ai",
  "gemini.google.com",
  "copilot.microsoft.com",
  "claude.ai",
] as const;

// ChatGPT tags the links in its answers, because its own pages often send no
// referrer. Both tags mean ChatGPT, so they count under its domain.
const CHATGPT_UTM_SOURCES = new Set(["chatgpt.com", "openai"]);

const MAX_PATH = 200;

// A tally this long is written before its day ends, so the cache item, which
// every counted visit reads and writes whole, stays a few kilobytes.
const MAX_TALLY = 500;

const TALLY_TTL_SECONDS = 30 * 86_400;

// One site's counts for one UTC day, held in Vercel's Runtime Cache: kind, source, path, count.
const Tally = z.object({
  day: z.string(),
  counts: z.array(z.tuple([z.enum(["referral", "crawler"]), z.string(), z.string(), z.number()])),
});

type Tally = z.infer<typeof Tally>;

export type AiVisit = {
  site: string;
  kind: "referral" | "crawler";
  source: string;
  path: string;
};

function referrerSource(referrer: string | null): string | null {
  if (!referrer || !URL.canParse(referrer)) return null;

  const host = new URL(referrer).hostname;

  return AI_REFERRERS.find((domain) => host === domain || host.endsWith(`.${domain}`)) ?? null;
}

/**
 * Says whether a request is one to count: a listed crawler by its user agent,
 * or a person's page load arriving from an AI engine. People who send Do Not
 * Track or Global Privacy Control are never counted; crawlers are not people.
 */
export function classifyAiVisit(request: Request, site: string): AiVisit | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;

  const { headers } = request;
  const url = new URL(request.url);
  const path = url.pathname.slice(0, MAX_PATH);
  const agent = headers.get("user-agent") ?? "";
  const crawler = AI_CRAWLERS.find((token) => agent.includes(token));

  if (crawler) return { site, kind: "crawler", source: crawler, path };

  if (headers.get("dnt") === "1" || headers.get("sec-gpc") === "1") return null;

  const destination = headers.get("sec-fetch-dest");

  if (destination && destination !== "document") return null;

  const utm = url.searchParams.get("utm_source");
  const source = referrerSource(headers.get("referer")) ?? (utm && CHATGPT_UTM_SOURCES.has(utm) ? "chatgpt.com" : null);

  return source ? { site, kind: "referral", source, path } : null;
}

async function writeTally(site: string, { day, counts }: Tally): Promise<void> {
  await createDb()
    .insert(aiVisits)
    .values(counts.map(([kind, source, path, count]) => ({ day, site, kind, source, path, count })))
    .onConflictDoUpdate({
      target: [aiVisits.day, aiVisits.site, aiVisits.kind, aiVisits.source, aiVisits.path],
      set: { count: sql`${aiVisits.count} + excluded.count` },
    });
}

async function addToTally(visit: AiVisit): Promise<void> {
  const cache = getCache();
  const key = `ai-visits ${visit.site}`;
  const day = new Date().toISOString().slice(0, 10);
  const held = Tally.safeParse(await cache.get(key)).data;
  let counts = held?.counts ?? [];

  if (held && (held.day !== day || counts.length >= MAX_TALLY)) {
    await writeTally(visit.site, held);
    counts = [];
  }

  const same = counts.find(([kind, source, path]) => kind === visit.kind && source === visit.source && path === visit.path);

  if (same) same[3] += 1;
  else counts.push([visit.kind, visit.source, visit.path, 1]);

  await cache.set(key, { day, counts } satisfies Tally, { ttl: TALLY_TTL_SECONDS });
}

let last: Promise<void> = Promise.resolve();

/**
 * Adds one to today's (UTC) tally for the visit's site, kind, source and path.
 * A write per visit would keep the database awake, so the tally waits in the
 * cache and the first counted visit of the next day writes it. The cache can
 * forget, and two instances can count over each other, so totals may run a
 * little low. Visits in one instance take turns.
 */
export function recordAiVisit(visit: AiVisit): Promise<void> {
  const add = () => addToTally(visit);

  last = last.then(add, add);

  return last;
}
