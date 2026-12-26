import { acceptedLoophole } from "@rattle/catalogue/loopholes";
import type { Entry } from "@rattle/catalogue/types";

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
