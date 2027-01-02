import { readFileSync, writeFileSync } from "node:fs";

import type { Entry } from "../src/types";

const DAY = 86_400_000;

// Treat the Berlin calendar date as midnight UTC for weekday arithmetic only.
function monday(date: string) {
  const day = new Date(date);

  return day.getTime() - ((day.getUTCDay() + 6) % 7) * DAY;
}

export function recordActivity(entries: Entry[], refreshedAt: string, upstream: string) {
  const file = new URL("../data/activity.json", import.meta.url);
  const history: { date: string; count: number }[] = JSON.parse(readFileSync(file, "utf8"));
  const latest = history.at(-1);
  const reading = new Date(refreshedAt);
  const date = reading.toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });

  if (latest && monday(latest.date) >= monday(date)) return;

  const end = reading.getTime();

  const count = entries.filter((entry) => {
    if (entry.group !== "community" || entry.repo === upstream || !entry.lastPush) return false;

    const pushed = Date.parse(entry.lastPush);

    return pushed > end - DAY && pushed <= end;
  }).length;

  history.push({ date, count });
  writeFileSync(file, `${JSON.stringify(history, null, 2)}\n`);
}
