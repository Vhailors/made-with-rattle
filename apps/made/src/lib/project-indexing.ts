import type { Entry } from "@rattle/catalogue/types";

import zeroClickProjects from "./zero-click-projects.json";

// Search Console, 19–29 December 2026: only current slugs with a final page
// reading and no clicks. Exclude any click in earlier or preliminary readings
// (checked through 31 December). Never add a slug just because it is missing.
const measuredWithoutClicks = new Set(zeroClickProjects);

export function indexProject({ slug, stars }: Entry): boolean {
  return stars !== 0 || !measuredWithoutClicks.has(slug);
}
