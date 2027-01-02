import type { MetadataRoute } from "next";

import { blogPages } from "@rattle/catalogue/blog";
import { MADE_URL } from "@rattle/catalogue/sites";
import { KINDS } from "@rattle/catalogue/types";
import { PRIVACY_UPDATED } from "@rattle/catalogue/privacy";

import { GUIDES, GUIDES_MODIFIED } from "@/guides";
import { catalogue } from "@/lib/catalogue";
import { changedOn, homeChangedOn, pageChangedOn } from "@/lib/changed";
import { CHECKED_ON } from "@/lib/checked";
import { PATHS, PATHS_CHECKED } from "@/lib/first-proof";
import { indexProject } from "@/lib/project-indexing";

export const revalidate = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, meta } = await catalogue();

  return [
    { url: MADE_URL, lastModified: homeChangedOn(meta.refreshedAt), changeFrequency: "weekly", priority: 1 },
    { url: `${MADE_URL}/checked`, lastModified: CHECKED_ON },
    { url: `${MADE_URL}/rattle`, lastModified: GUIDES_MODIFIED, changeFrequency: "weekly", priority: 0.9 },
    ...GUIDES.map((guide) => ({
      url: `${MADE_URL}/rattle/${guide.slug}`,
      lastModified: guide.modified ?? guide.checked,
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
    ...projects.filter(indexProject).map((entry) => ({
      url: `${MADE_URL}/p/${entry.slug}`,
      lastModified: pageChangedOn(entry),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
