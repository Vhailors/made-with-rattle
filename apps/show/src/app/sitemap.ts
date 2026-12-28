import type { MetadataRoute } from "next";

import { exhibits } from "@rattle/catalogue";
import { blogPages } from "@rattle/catalogue/blog";
import { SHOW_URL } from "@rattle/catalogue/sites";
import { PRIVACY_UPDATED } from "@rattle/catalogue/privacy";

import { catalogue } from "@/lib/catalogue";
import { homeChanged } from "@/lib/changed";
import { READINGS } from "@/lib/readings";
import { MACHINE_CODE_CHANGED, checkedOn, roomOf } from "@/lib/rooms";

export const revalidate = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, meta } = await catalogue();

  const pages = [
    { page: "/machine-code", checked: MACHINE_CODE_CHANGED },
    ...READINGS.map((reading) => ({ page: `/${reading.slug}`, checked: reading.changed ?? reading.checked })),
    ...exhibits(projects).flatMap((entry) => {
      const room = roomOf(entry.slug);

      return room ? [{ page: `/exhibit/${entry.slug}`, checked: checkedOn(room) }] : [];
    }),
  ];

  return [
    { url: SHOW_URL, lastModified: homeChanged(projects, meta.refreshedAt), changeFrequency: "weekly", priority: 1 },
    ...pages.map(({ page, checked }) => ({
      url: `${SHOW_URL}${page}`,
      lastModified: checked,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...blogPages(SHOW_URL),
    { url: `${SHOW_URL}/privacy`, lastModified: PRIVACY_UPDATED, changeFrequency: "yearly", priority: 0.2 },
  ];
}
