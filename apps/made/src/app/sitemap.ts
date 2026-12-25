import type { MetadataRoute } from "next";

import { blogPages } from "@rattle/catalogue/blog";
import { MADE_URL } from "@rattle/catalogue/sites";
import { KINDS } from "@rattle/catalogue/types";
import { PRIVACY_UPDATED } from "@rattle/catalogue/privacy";

import { GUIDES, GUIDES_CHECKED } from "@/guides";
import { catalogue } from "@/lib/catalogue";
import { changedOn } from "@/lib/changed";
import { PATHS, PATHS_CHECKED } from "@/lib/first-proof";

export const revalidate = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, meta } = await catalogue();

  return [
    { url: MADE_URL, lastModified: meta.refreshedAt, changeFrequency: "weekly", priority: 1 },
    { url: `${MADE_URL}/rattle`, lastModified: GUIDES_CHECKED, changeFrequency: "weekly", priority: 0.9 },
    ...GUIDES.map((guide) => ({
      url: `${MADE_URL}/rattle/${guide.slug}`,
      lastModified: guide.checked,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...KINDS.map((kind) => ({
      url: `${MADE_URL}/kind/${kind}`,
      lastModified: projects.filter((entry) => entry.kind === kind).map(changedOn).toSorted().at(-1),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...["/first-proof", ...PATHS.map((path) => `/first-proof/${path.slug}`)].map((page) => ({
      url: `${MADE_URL}${page}`,
      lastModified: PATHS_CHECKED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...blogPages(MADE_URL),
    { url: `${MADE_URL}/privacy`, lastModified: PRIVACY_UPDATED, changeFrequency: "yearly", priority: 0.2 },
    ...projects.map((entry) => ({
      url: `${MADE_URL}/p/${entry.slug}`,
      lastModified: changedOn(entry),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
