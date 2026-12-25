import type { MetadataRoute } from "next";

import { SHOW_URL } from "@rattle/catalogue/sites";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SHOW_URL}/sitemap.xml` };
}
