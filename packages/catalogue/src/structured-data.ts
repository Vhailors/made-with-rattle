// Schema.org JSON-LD shared by both sites. Search engines and answer engines
// read these nodes to tell which Rattle a page is about and who publishes it.

import type { Entry } from "./types";

type Picture = Entry["pictures"][number];

export type SchemaValue = string | number | boolean | undefined | SchemaNode | readonly SchemaValue[];

/** A JSON-LD node. A property left undefined is dropped when the node is serialized. */
export type SchemaNode = { readonly "@type"?: string; readonly "@id"?: string; readonly [property: string]: SchemaValue };

export type StructuredData = { readonly "@context": "https://schema.org"; readonly "@graph": readonly SchemaNode[] };

// The studio that runs both sites. The id is the one its own site declares for
// itself, so engines join the two into one organization.
export const PUBLISHER = {
  "@type": "Organization",
  "@id": "https://www.raijuna.com/#organization",
  name: "Raijuna",
  url: "https://www.raijuna.com",
  // Company profiles its own site declares for the same id. The LinkedIn one is a person's, so it stays there.
  sameAs: ["https://x.com/vhailors", "https://medium.com/@thraijuna", "https://bsky.app/profile/raijuna.bsky.social"],
} satisfies SchemaNode;

export const PUBLISHER_URL = PUBLISHER.url;

/** The one page with the seller details of every Raijuna product. No site repeats them. */
export const SELLER_URL = `${PUBLISHER_URL}/seller`;

// "Rattle" is also an R package and several unrelated tools; naming the
// creator and the repository keeps engines from mixing them up.
export const RATTLE_LANGUAGE = {
  "@type": "ComputerLanguage",
  name: "Rattle",
  url: "https://github.com/anthropics/rattle",
  description: "A Rust-like, dependently typed research-preview language from Anthropic whose proofs reach the x86 machine code.",
  creator: { "@type": "Organization", name: "Anthropic", url: "https://www.anthropic.com" },
} satisfies SchemaNode;

// Who made and licenses the pictures copied from a repository, read from its own
// LICENSE and NOTICE files. A repository missing here gets its credit line only.
const PICTURE_RIGHTS = new Map<string, SchemaNode>([
  [
    "anthropics/rattle",
    {
      license: "https://www.apache.org/licenses/LICENSE-2.0",
      acquireLicensePage: "https://github.com/anthropics/rattle/blob/main/LICENSE",
      creator: { "@type": "Organization", name: "Anthropic", url: "https://www.anthropic.com" },
      copyrightNotice: "Copyright 2026 Anthropic PBC",
    },
  ],
]);

/** A catalogue picture as an ImageObject, with the licence search engines show beside it. */
export const pictureNode = (site: string, repo: string, picture: Picture & { src: string }) =>
  ({
    "@type": "ImageObject",
    contentUrl: `${site}${picture.src}`,
    caption: picture.caption,
    creditText: picture.credit,
    ...PICTURE_RIGHTS.get(repo),
    width: picture.width ?? undefined,
    height: picture.height ?? undefined,
  }) satisfies SchemaNode;

/** Serializes for an inline script element; `<` is escaped so catalogue text cannot close the element. */
export function serializeStructuredData(data: StructuredData): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
