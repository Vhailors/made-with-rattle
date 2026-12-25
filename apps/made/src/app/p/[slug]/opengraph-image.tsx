import { GROUP_LABEL } from "@rattle/catalogue/types";

import { sheet, sheetParams } from "@/lib/catalogue";
import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;

export const contentType = "image/png";

export const alt = "A made with rattle datasheet";

export const generateStaticParams = sheetParams;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = (await sheet(slug))?.entry;

  return shareImage({
    slug,
    kicker: entry ? GROUP_LABEL[entry.group] : "Ledger",
    title: entry?.name ?? "made with rattle",
    line: entry ? `${entry.repo}${entry.path ? ` · ${entry.path}` : ""}` : "",
  });
}
