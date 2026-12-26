/**
 * Checks what an article says about our own pages against the site that is running.
 * It reads pages and changes nothing. Run it on the article's day, before its release.
 *
 *   pnpm blog:check madewithrattle <article.md> --projects 6
 *   pnpm blog:check rattle-show <article.md>
 *   ... --base http://localhost:3711   # a local build instead of the live site
 *
 * The directory: every datasheet the article links, and the count in its table of kinds.
 * The exhibition: the 2038 clock and the three states it sorts machines into.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

import { parse } from "yaml";
import { z } from "zod";

import { BLOGS, BLOG_SITES, berlinDay } from "../src/blog-release";
import { checkedMachines, countStates } from "../src/clock-2038";
import { MACHINE_STATES } from "../src/types";

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { projects: { type: "string" }, base: { type: "string" } },
});

const site = z.enum(BLOG_SITES).parse(positionals[0]);

if (!positionals[1]) throw new Error("Name the article's file");

const base = values.base ?? BLOGS[site].url;

const [, head = "", text = ""] =
  /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(readFileSync(resolve(process.env.INIT_CWD ?? process.cwd(), positionals[1]), "utf8")) ?? [];

const { answer, picture } = z
  .object({ answer: z.string(), picture: z.object({ alt: z.string(), caption: z.string() }) })
  .parse(parse(head));

const passed: string[] = [];

const failed: string[] = [];

const note = (good: boolean, words: string) => (good ? passed : failed).push(words);

async function read(path: string): Promise<string> {
  const response = await fetch(`${base}${path}`, { redirect: "manual", signal: AbortSignal.timeout(30_000) });

  if (response.status !== 200) {
    note(false, `${path} answered ${response.status}`);

    return "";
  }

  return response.text();
}

/** The words of a piece of HTML, without tags and React's comment marks. */
const words = (html: string) =>
  html
    .replaceAll(/<!--.*?-->|<[^>]+>/g, "")
    .replaceAll("&#x27;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .replaceAll(/\s+/g, " ")
    .trim();

const LiveLedger = z.array(z.object({ slug: z.string(), name: z.string(), repo: z.string(), group: z.string() }));

async function checkProjects(slugs: string[], ledger: z.infer<typeof LiveLedger>) {
  note(slugs.length === Number(values.projects), `${slugs.length} project pages linked, --projects says ${values.projects ?? "nothing"}`);

  await Promise.all(
    slugs.map(async (slug) => {
      const entry = ledger.find((item) => item.slug === slug);
      const page = await read(`/p/${slug}`);
      const title = words(/<h1[^>]*>(.*?)<\/h1>/s.exec(page)?.[1] ?? "");

      note(entry !== undefined && title === entry.name && page.includes(`https://github.com/${entry.repo}`), `/p/${slug} shows "${title}" and its repository`);
    }),
  );
}

const amount = (cell = "") => Number(cell.replaceAll(/[*,\s]/g, ""));

/** The count may stay a dated snapshot. Dated today, it must also be today's count. */
async function checkCount(table: string[][], ledger: z.infer<typeof LiveLedger>) {
  const rows = table.filter(([name]) => name !== "**All**");
  const all = table.find(([name]) => name === "**All**") ?? [];
  const total = amount(all[1]);

  // The names of the kinds as the home page links them, each followed by its count.
  const kinds = Array.from((await read("/")).matchAll(/<a href="\/kind\/[a-z-]+">(.*?)<b>/gs), ([, name = ""]) => words(name));

  for (const column of [1, 2]) {
    const sum = rows.reduce((before, row) => before + amount(row[column]), 0);

    note(sum > 0 && sum === amount(all[column]), `column ${column + 1} of the table adds up to ${sum}, its last row says ${all[column] ?? "nothing"}`);
  }

  for (const [name = ""] of rows) note(name !== "" && kinds.some((kind) => kind === name || kind.startsWith(`${name} `)), `the home page has the kind "${name}"`);

  const written = total.toLocaleString("en-US");

  note(answer.includes(written) && picture.alt.includes(written), `the answer and the picture's description both say ${written}`);
  const day = /\d{1,2} [A-Z][a-z]+ \d{4}/.exec(picture.caption)?.[0];

  note(day !== undefined && answer.includes(day), `the answer and the picture's caption both date the count: ${day ?? "no day"}`);
  const live = ledger.filter(({ group }) => group === "community").length;
  const today = day !== undefined && new Date(`${day} UTC`).toISOString().slice(0, 10) >= berlinDay(new Date());

  note(!today || live === total, `${live} community projects are live now, ${today ? "and the count is dated today" : "and the count is an earlier day's"}`);
}

async function checkClock() {
  const page = await read("/");
  const clock = /<section id="clock-2038".*?<\/section>/s.exec(page)?.[0] ?? "";
  const counts = countStates(checkedMachines);

  note(clock !== "", "the 2038 clock is on the home page");
  const shown = Array.from(clock.matchAll(/data-testid="clock-([a-z]+)"><dt>/g)).flatMap(([, name]) => (name && name !== "count" ? [name] : []));

  note(shown.join() === MACHINE_STATES.join(), `the clock sorts machines into: ${shown.join(", ")}`);

  for (const state of MACHINE_STATES) {
    const label = words(new RegExp(`data-testid="clock-${state}"><dt>(.*?)</dt>`, "s").exec(clock)?.[1] ?? "");

    note(label.toLowerCase() === `${state} ${counts[state]}`, `the clock shows "${label}", its record holds ${counts[state]}`);
  }

  note(words(clock).includes("Silent never counts as gone."), "the clock says that silent never counts as gone");
}

if (site === "madewithrattle") {
  const slugs = [...new Set(Array.from(text.matchAll(/\]\((?:https:\/\/madewithrattle\.com)?\/p\/([a-z0-9-]+)\)/g), ([, slug = ""]) => slug))];

  const lines = /^\| Kind \|.*\n\|[-| ]+\|\n((?:\|.*\|\n)+)/m.exec(text)?.[1]?.trim().split("\n") ?? [];
  const table = lines.map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));

  if (slugs.length > 0 || table.length > 0 || values.projects !== undefined) {
    const ledger = LiveLedger.parse(JSON.parse((await read("/ledger.json")) || "[]"));

    await checkProjects(slugs, ledger);

    if (table.length > 0) await checkCount(table, ledger);
  }
} else if (/\]\((?:https:\/\/rattle\.show)?\/#clock-2038\)/.test(text)) {
  await checkClock();
}

for (const line of passed) console.info(`ok    ${line}`);

for (const line of failed) console.error(`FAIL  ${line}`);

if (passed.length + failed.length === 0) console.error("This article has nothing this script can check: check its condition by hand.");

if (failed.length > 0 || passed.length === 0) process.exitCode = 1;
