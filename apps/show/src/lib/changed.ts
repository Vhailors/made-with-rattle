import { exhibits, type Entry } from "@rattle/catalogue";

import { READINGS } from "./readings";
import { checkedOn, roomOf } from "./rooms";

/** The day or time the home page last changed: the ledger's refresh, or a later reading of a work or page it shows. */
export function homeChanged(projects: Entry[], refreshedAt: string): string {
  const days = exhibits(projects).flatMap((entry) => {
    const room = roomOf(entry.slug);

    return room ? [checkedOn(room)] : [];
  });

  return [refreshedAt, ...days, ...READINGS.map((reading) => reading.changed ?? reading.checked)].reduce((a, b) => (a > b ? a : b));
}
