/**
 * Prints the AI referral and crawler counts kept in ai_visits as Markdown.
 * Without dates it prints the baseline: the first 30 days that hold a count.
 *
 *   pnpm ai:report                                        # the baseline window
 *   pnpm ai:report --from 2027-02-01 --to 2027-02-28      # any other window
 *   pnpm ai:report --out aeo/ai-traffic-baseline.md       # also write the file
 *
 * --out is read from the folder the command was started in.
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

import { and, asc, desc, gte, lte, min, sql } from "drizzle-orm";
import { z } from "zod";

import { createDb } from "../src/db";
import { aiVisits } from "../src/schema";

const BASELINE_DAYS = 30;

const Day = z.iso.date();

const { values } = parseArgs({
  options: { from: { type: "string" }, to: { type: "string" }, out: { type: "string" } },
});

const addDays = (day: string, days: number) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

const db = createDb();

const [first] = await db.select({ day: min(aiVisits.day) }).from(aiVisits);

const from = values.from ? Day.parse(values.from) : first?.day;

if (!from) {
  console.info("ai_visits holds no counts yet");
  process.exit(0);
}

const to = values.to ? Day.parse(values.to) : addDays(from, BASELINE_DAYS - 1);

const today = new Date().toISOString().slice(0, 10);

const inWindow = and(gte(aiVisits.day, from), lte(aiVisits.day, to));

const total = sql<number>`sum(${aiVisits.count})::int`;

const [bySource, byPage] = await Promise.all([
  db
    .select({ site: aiVisits.site, kind: aiVisits.kind, source: aiVisits.source, total })
    .from(aiVisits)
    .where(inWindow)
    .groupBy(aiVisits.site, aiVisits.kind, aiVisits.source)
    .orderBy(asc(aiVisits.site), asc(aiVisits.kind), desc(total)),
  db
    .select({ site: aiVisits.site, kind: aiVisits.kind, source: aiVisits.source, path: aiVisits.path, total })
    .from(aiVisits)
    .where(inWindow)
    .groupBy(aiVisits.site, aiVisits.kind, aiVisits.source, aiVisits.path)
    .orderBy(asc(aiVisits.site), asc(aiVisits.path), asc(aiVisits.kind), desc(total)),
]);

const table = (head: string[], rows: string[][]) =>
  rows.length === 0
    ? ["None in this window."]
    : [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((row) => `| ${row.join(" | ")} |`)];

const sourceRows = (kind: "referral" | "crawler") =>
  bySource.flatMap((row) => (row.kind === kind ? [[row.site, row.source, String(row.total)]] : []));

const lines = [
  `# AI visits from ${from} to ${to}`,
  "",
  `Daily totals from the ai_visits table, counted by each site's proxy (UTC days).${
    to >= today ? " The window is still open, and a day's counts are written the day after, so the latest are missing." : ""
  }`,
  "",
  "## Referrals from AI engines",
  "",
  ...table(["Site", "Engine", "Visits"], sourceRows("referral")),
  "",
  "## AI crawler requests",
  "",
  ...table(["Site", "Crawler", "Requests"], sourceRows("crawler")),
  "",
  "## By page",
  "",
  ...table(
    ["Site", "Path", "Kind", "Source", "Count"],
    byPage.map((row) => [row.site, `\`${row.path}\``, row.kind, row.source, String(row.total)]),
  ),
  "",
];

const report = lines.join("\n");

console.info(report);

if (values.out) {
  const out = resolve(process.env.INIT_CWD ?? process.cwd(), values.out);

  writeFileSync(out, report);
  console.info(`wrote ${out}`);
}
