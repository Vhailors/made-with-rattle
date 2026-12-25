import type { Group } from "@rattle/catalogue/types";

// Each group's ink, shared by the seal and the README badge so an entry's
// marks read in the same colour wherever they appear: the site's cobalt, ink
// and amber, darkened so each reads on the grey paper and under white badge text.
export const INK = { written: "#2449d6", stack: "#12161f", community: "#9a6a00" } satisfies Record<Group, string>;
