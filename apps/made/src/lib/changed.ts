import { acceptedLoophole } from "@rattle/catalogue/loopholes";
import type { Entry } from "@rattle/catalogue/types";

/**
 * The day a datasheet's own words last changed: when it was listed, when the
 * record was corrected, or when Rattle accepted the hostile program it shows. A
 * push to the project's repository changes only one line of facts, so it does not count.
 */
export function changedOn(entry: Entry): string {
  const days = [entry.dateAdded, entry.changed ?? "", acceptedLoophole(entry)?.accepted.on ?? ""];

  return days.toSorted().at(-1)!;
}
