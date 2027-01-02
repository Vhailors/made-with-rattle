import { acceptedLoophole } from "@rattle/catalogue/loopholes";
import type { Entry } from "@rattle/catalogue/types";

import { acceptedProof, CHECKED_ON } from "./checked";
import { DEEPER_CHANGED, deeper } from "./deeper";

/**
 * The day a datasheet's own words last changed: when it was listed, when the
 * record was corrected, when its extra questions were answered, or when Rattle accepted the hostile program it shows. A
 * push to the project's repository changes only one line of facts, so it does not count.
 */
export function changedOn(entry: Entry): string {
  const days = [entry.dateAdded, entry.changed ?? "", deeper(entry.slug).length > 0 ? DEEPER_CHANGED : "", acceptedLoophole(entry)?.accepted.on ?? ""];

  return days.toSorted().at(-1)!;
}

// Only the confirmed datasheets changed by each release, not their catalogue records.
const templateChanged = new Map([
  // Revised benchmark comparisons.
  ["ray-tracer", "2026-12-21"],
  ["zlib", "2026-12-21"],
  // Command sources broadened from the README to the project's documents.
  ["agent-skills", "2026-12-26"],
  ["apple-arm64", "2026-12-26"],
  ["compiler", "2026-12-26"],
  ["exprc", "2026-12-26"],
  ["grh", "2026-12-26"],
  ["jiayaoqijia-rattle-arm", "2026-12-26"],
  ["linux-on-model", "2026-12-26"],
  ["programs-on-model", "2026-12-26"],
  ["rattle-candles", "2026-12-26"],
  ["rattle-finance", "2026-12-26"],
  ["rattle-orderbook", "2026-12-26"],
  ["x86-demo", "2026-12-26"],
]);

export function pageChangedOn(entry: Entry): string {
  const history = [changedOn(entry), templateChanged.get(entry.slug) ?? ""];

  if (acceptedProof(entry)) history.push(CHECKED_ON);

  if (entry.slug === "exprc") history.push("2026-12-28"); // Source for the example output.

  return history.toSorted().at(-1)!;
}

// The catalogue can refresh before or after an editorial change.
export function homeChangedOn(refreshedAt: string): string {
  return refreshedAt > "2026-12-28" ? refreshedAt : "2026-12-28";
}

/** Identify the edit behind the date, without attributing a page edit to the repository. */
export function pageEdit(entry: Entry): string | undefined {
  const latest = pageChangedOn(entry);

  if (latest === CHECKED_ON && acceptedProof(entry)) return "Added our proof run for the quoted contract.";

  if (entry.slug === "exprc" && latest === "2026-12-28") return "Linked the output to the README example.";

  if (latest === templateChanged.get(entry.slug)) {
    return latest === "2026-12-21" ? "Revised the benchmark comparison." : "Clarified where the commands come from.";
  }

  if (latest === "2026-12-26" && entry.slug === "mathlib") return "Clarified which theorems the count covers.";

  if (latest === "2026-12-26" && entry.slug === "opentick") return "Included tests in the line count description.";
}
