import type { Metadata } from "next";
import Link from "next/link";

import { MADE_URL, SHOW_URL } from "@rattle/catalogue/sites";
import { PUBLISHER, RATTLE_LANGUAGE } from "@rattle/catalogue/structured-data";

import { Breadcrumbs, breadcrumbList } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PreviewNote } from "@/components/preview-note";
import { GUIDES, GUIDES_CHECKED, GUIDES_MODIFIED } from "@/guides";
import { upstream } from "@/lib/catalogue";
import { day } from "@/lib/day";
import { SHARE_IMAGES } from "@/lib/share-card";

export const revalidate = false;

const TITLE = "The Rattle language: guides, install and comparisons";

const DESCRIPTION =
  "Unofficial, sourced guides to Rattle, Anthropic's verified language: install it, read examples, write contracts, and compare it with Rust, Lean and Dafny.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/rattle" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/rattle", siteName: "made with rattle", type: "website", locale: "en", images: SHARE_IMAGES },
};

const TRAIL = [
  { name: "made with rattle", path: "/" },
  { name: "The Rattle language", path: "/rattle" },
];

export default async function RattleHub() {
  const meta = await upstream();

  return (
    <article className="entry wrap guide">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": `${MADE_URL}/rattle#page`,
              url: `${MADE_URL}/rattle`,
              name: TITLE,
              description: DESCRIPTION,
              dateModified: GUIDES_MODIFIED,
              about: RATTLE_LANGUAGE,
              publisher: { "@id": PUBLISHER["@id"] },
              isPartOf: { "@id": `${MADE_URL}/#website` },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: GUIDES.length,
                itemListElement: GUIDES.map((guide, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: guide.name,
                  url: `${MADE_URL}/rattle/${guide.slug}`,
                })),
              },
            },
            breadcrumbList(TRAIL),
          ],
        }}
      />
      <Breadcrumbs trail={TRAIL} />

      <header className="first__head">
        <h1 className="entry__title guide__title">The Rattle language, explained from its sources.</h1>
        <p className="entry__summary">
          Rattle is Anthropic&apos;s Rust-like language in which a program carries a proof of what it promises. These pages
          answer what people ask about it, and link each answer to{" "}
          <a href={`https://github.com/${meta.upstreamRepo}`}>the official repository</a>.
        </p>
        <p className="guide__by">
          Unofficial. Last read against the sources on <time dateTime={GUIDES_CHECKED}>{day(GUIDES_CHECKED)}</time>.
        </p>
        <PreviewNote threatModelUrl={meta.threatModelUrl} />
      </header>

      <section className="first__sec" aria-labelledby="pages">
        <h2 id="pages" className="entry__h">
          Start here, then read in any order
        </h2>
        <ol className="hub">
          {GUIDES.map((guide) => (
            <li key={guide.slug}>
              <h3>
                <Link href={`/rattle/${guide.slug}`}>{guide.name}</Link>
              </h3>
              <p>{guide.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="first__sec" aria-labelledby="then">
        <h2 id="then" className="entry__h">
          Then see it used
        </h2>
        <ul className="guide__list">
          <li>
            <Link href="/first-proof">Your first proof in 14 days</Link>: one small step a day, from a function of your own.
          </li>
          <li>
            <Link href="/#ledger">The ledger</Link>: the Rattle programs, proofs and tools we know of, and how far each one is proved.
          </li>
          <li>
            <a href={`${SHOW_URL}/machine-code`}>From a contract to the machine code</a>, on rattle.show: one function followed
            down to its instructions.
          </li>
        </ul>
      </section>
    </article>
  );
}
