import type { MetadataRoute } from "next";

import { MADE_URL } from "@rattle/catalogue/sites";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${MADE_URL}/sitemap.xml` };
}
