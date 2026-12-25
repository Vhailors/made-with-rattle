import { cache } from "react";

import { getCatalogue, getMeta, getSheet, getSlugs } from "@rattle/catalogue";

// One database read per render pass, shared by the layout and the page.
export const catalogue = cache(getCatalogue);

export const upstream = cache(getMeta);

export const sheet = cache(getSheet);

export const sheetParams = async () => (await getSlugs()).map((slug) => ({ slug }));
