import { shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;

export const contentType = "image/png";

export const alt = "made with rattle: Rattle projects in one ledger, proved or not";

export default function Image() {
  return shareImage({
    slug: "made-with-rattle",
    kicker: "The Rattle ledger",
    title: "Rattle projects, proved or not",
    line: "Each datasheet says how far the proof reaches",
  });
}
