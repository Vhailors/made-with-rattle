// A loopback-only shop and mailbox. Neither Next app imports this script.
import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { z } from "zod";

import { MADE_DOMAIN_URL, SHOW_DOMAIN_URL } from "../src/sites";
import { EntrySchema } from "../src/types";

const host = "127.0.0.1:3713";

const origin = `http://${host}`;

const folder = new URL("../.feed-test/", import.meta.url);

mkdirSync(folder, { recursive: true, mode: 0o700 });

const db = new DatabaseSync(new URL("sandbox.sqlite", folder));

db.exec(`CREATE TABLE IF NOT EXISTS plans (
  session TEXT PRIMARY KEY, token TEXT UNIQUE, started TEXT NOT NULL,
  offsetDays INTEGER DEFAULT 0, months INTEGER DEFAULT 1, nextIssue TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS inbox (
  session TEXT, issue TEXT, message TEXT, PRIMARY KEY(session, issue),
  FOREIGN KEY(session) REFERENCES plans(session) ON DELETE CASCADE
)`);

const Plan = z.object({
  session: z.string(), token: z.string(), started: z.string(),
  offsetDays: z.number(), months: z.number(), nextIssue: z.string(),
});

type Subscription = z.infer<typeof Plan>;

const token = () => randomBytes(32).toString("hex");

const day = (date: Date) => date.toISOString().slice(0, 10);

const shift = (date: string, days: number) => day(new Date(Date.parse(date) + days * 86_400_000));

const today = (plan: Subscription) => shift(day(new Date()), plan.offsetDays);

// Keep the original day through short months: Jan 31, Feb 28, Mar 31.
function renewal({ started, months }: Subscription) {
  const date = new Date(started);
  const month = date.getUTCMonth() + months;
  const last = new Date(Date.UTC(date.getUTCFullYear(), month + 1, 0));

  return day(new Date(Date.UTC(date.getUTCFullYear(), month, Math.min(date.getUTCDate(), last.getUTCDate()))));
}

function additions(from: string, until: string) {
  const source = readFileSync(new URL("../data/projects.json", import.meta.url), "utf8");
  const entries = z.array(EntrySchema).parse(JSON.parse(source));
  const items = [];

  for (const { slug, dateAdded, name, summary, repo, kind } of entries) {
    if (dateAdded < from || dateAdded >= until) continue;
    items.push({ id: slug, dateAdded, name, summary, repo, kind, url: `${MADE_DOMAIN_URL}/p/${slug}` });
  }

  return items.sort((a, b) => b.dateAdded.localeCompare(a.dateAdded) || a.id.localeCompare(b.id));
}

function deliver(plan: Subscription) {
  const until = plan.nextIssue;
  const from = shift(until, -7);
  const items = additions(from, until);

  const message = [
    `To: reader-${plan.token.slice(0, 8)}@example.test`,
    `Subject: Made with Rattle | ${items.length} new projects`,
    "", `Unofficial weekly digest, ${from} through ${shift(until, -1)}`, "",
    ...items.map(item => `${item.name} (${item.dateAdded})\n${item.summary}\n${item.url}\n`),
    items.length ? "" : "No new projects this week.\n",
    `Manage or cancel your test subscription: ${origin}/`,
  ].join("\n");

  db.prepare("INSERT OR IGNORE INTO inbox VALUES (?, ?, ?)").run(plan.session, until, message);
  plan.nextIssue = shift(until, 7);
}

function settle(plan: Subscription) {
  const now = today(plan);
  const previous = plan.nextIssue;
  const paid = plan.months;

  while (renewal(plan) <= now) plan.months++;

  while (plan.nextIssue <= now) deliver(plan);

  if (previous !== plan.nextIssue || paid !== plan.months) {
    db.prepare("UPDATE plans SET months = ?, nextIssue = ? WHERE session = ?")
      .run(plan.months, plan.nextIssue, plan.session);
  }
}

function tick() {
  for (const row of db.prepare("SELECT * FROM plans").all()) settle(Plan.parse(row));
}

function page(plan: Subscription | undefined, declined: boolean) {
  const offer = `<p>Get a JSON feed of the last 30 days of listings and a weekly email. The first issue covers the last seven complete days.</p>
    <p>Test terms: €9 now and each month until you cancel. Cancellation ends access immediately. No money changes hands.</p>
    ${declined ? '<p role="alert">Test payment declined. No subscription started.</p>' : ''}
    <form method="post"><button formaction="/pay">Approve €9 test payment</button>
    <button formaction="/decline">Simulate decline</button></form>`;

  const account = plan && `<p>Active · Test date ${today(plan)} · Payments (€9 each): ${plan.months}<br>Next payment: ${renewal(plan)}</p>
    <p><a href="/feed/${plan.token}">Private JSON feed</a> · Anyone with this link can read the feed until cancellation.</p>
    <form method="post"><button formaction="/week">Advance one week</button>
    <button formaction="/cancel">Cancel and erase mailbox</button></form>
    <h2>Local mailbox</h2><p>Next issue ${plan.nextIssue} (UTC)</p>
    ${db.prepare("SELECT issue FROM inbox WHERE session = ? ORDER BY issue DESC").all(plan.session)
      .map(row => `<p><a href="/mail/${row.issue}">Read issue · ${row.issue}</a></p>`).join("")}`;

  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>New projects · Made with Rattle</title><style>
    body{max-width:40rem;margin:6vh auto;padding:1rem;font:1rem/1.6 system-ui;color:#172e29;background:#f9f8ef}
    h1,h2{font-family:Georgia,serif;line-height:1.15}a{color:#00634c}button{background:#154f41;color:white;border:0;padding:.8rem;margin:0 .4rem .5rem 0;font:inherit;cursor:pointer}
    footer{border-top:1px solid;margin-top:2rem;font-size:.9rem}</style><main>
    <strong>Raijuna · Local test only</strong><h1>New Rattle projects · €9 a month</h1>${account ?? offer}
    <footer><p>Both unofficial catalogues stay free: <a href="${MADE_DOMAIN_URL}">Made with Rattle</a> and <a href="${SHOW_DOMAIN_URL}">rattle.show</a>.</p>
    <p>We use a local browser cookie for access and store test payments and messages on this machine until cancellation. No mail leaves it.</p></footer></main></html>`;
}

createServer((req, res) => {
  function send(status: number, body: string, type = "text/plain") {
    res.writeHead(status, { "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "no-store",
      "Referrer-Policy": "same-origin", "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'" });
    res.end(body);
  }

  if (req.headers.host !== host) return send(403, "Local requests only");
  const path = req.url ?? "";
  const session = req.headers.cookie?.match(/(?:^|; )mwrTest=([a-f0-9]{64})(?:;|$)/)?.[1];
  const row = session && db.prepare("SELECT * FROM plans WHERE session = ?").get(session);
  const plan = row ? Plan.parse(row) : undefined;

  if (req.method === "POST") {
    if (req.headers.origin !== origin) return send(403, "Local requests only");
    const cookie = "; HttpOnly; SameSite=Strict; Path=/";

    if (!plan && path === "/decline") return send(402, page(undefined, true), "text/html");

    if (!plan && path === "/pay") {
      const id = token();
      const start = day(new Date());
      db.prepare("INSERT INTO plans(session, token, started, nextIssue) VALUES (?, ?, ?, ?)").run(id, token(), start, start);
      res.setHeader("Set-Cookie", `mwrTest=${id}${cookie}; Max-Age=31536000`);
    } else if (plan && path === "/cancel") {
      db.prepare("DELETE FROM plans WHERE session = ?").run(plan.session);
      res.setHeader("Set-Cookie", `mwrTest=${cookie}; Max-Age=0`);
    } else if (plan && path === "/week") {
      db.prepare("UPDATE plans SET offsetDays = offsetDays + 7 WHERE session = ?").run(plan.session);
    } else return send(409, "Action unavailable");
    tick();
    res.writeHead(303, { Location: "/" });

    return res.end();
  }

  if (req.method !== "GET") return send(405, "Method not allowed");

  if (path.startsWith("/feed/")) {
    const owner = db.prepare("SELECT * FROM plans WHERE token = ?").get(path.slice(6));

    if (!owner) return send(404, "Feed unavailable");
    const now = today(Plan.parse(owner));

    return send(200, JSON.stringify({ title: "Made with Rattle · Unofficial", items: additions(shift(now, -29), shift(now, 1)) }), "application/json");
  }

  if (plan && path.startsWith("/mail/")) {
    const mail = db.prepare("SELECT message FROM inbox WHERE session = ? AND issue = ?").get(plan.session, path.slice(6));

    if (mail) return send(200, String(mail.message));
  }

  if (path === "/") return send(200, page(plan, false), "text/html");

  return send(404, "Not found");
}).listen(3713, "127.0.0.1", () => {
  tick();
  setInterval(tick, 3_600_000);
  process.stdout.write(`Local test checkout: ${origin}\n`);
});
