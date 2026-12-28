import type { Entry } from "@rattle/catalogue/types";

import { day } from "@/lib/day";

export function FigureSource({ entry }: { entry: Entry }) {
  const source = entry.slug === "exprc" && entry.readmeUrl
    ? `${entry.readmeUrl}#L6-L8`
    : entry.numbers.find((item) => item.value === entry.exhibit?.number)?.source;

  if (!source) return null;
  const recorded = entry.changed ?? entry.dateAdded;

  return (
    <small>
      <a href={source}>Source</a> · Recorded <time dateTime={recorded}>{day(recorded)}</time>
    </small>
  );
}
