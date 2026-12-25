import { cache } from "react";

import { getCatalogue } from "@rattle/catalogue";

// One database read per render pass, shared by the layout and the page.
export const catalogue = cache(getCatalogue);
