import type { Metadata } from "next";

import { MADE_URL } from "@rattle/catalogue/sites";

import { Breadcrumbs, breadcrumbList } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { NearestExample } from "@/components/nearest-example";
import { PreviewNote } from "@/components/preview-note";
import { StartingFunctions } from "@/components/starting-functions";
import { upstream } from "@/lib/catalogue";
import { day } from "@/lib/day";
import { PATHS, PATHS_CHECKED } from "@/lib/first-proof";
import { SHARE_IMAGES } from "@/lib/share-card";

export const revalidate = false;

const TITLE = "Your first Rattle proof in 14 days";

const DESCRIPTION =
  "Paste a function or describe it, see the nearest proved Rattle example, and take one small step a day to a proof of your own.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/first-proof" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/first-proof", siteName: "made with rattle", type: "website", locale: "en", images: SHARE_IMAGES },
};

const TRAIL = [
  { name: "made with rattle", path: "/" },
  { name: "First proof", path: "/first-proof" },
];

export default async function FirstProof() {
  const meta = await upstream();

  return (
    <article className="entry wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": `${MADE_URL}/first-proof#page`,
              url: `${MADE_URL}/first-proof`,
              name: TITLE,
              description: DESCRIPTION,
              dateModified: PATHS_CHECKED,
              isPartOf: { "@id": `${MADE_URL}/#website` },
            },
            breadcrumbList(TRAIL),
          ],
        }}
      />
      <Breadcrumbs trail={TRAIL} />
      <header className="first__head">
        <h1 className="entry__title">Your first proof in 14 days.</h1>
        <p className="entry__summary">
          Paste the function that worries you. This page finds the nearest of three proved examples, shows the few steps
          that carry it, and gives you one small step a day.
        </p>
        <p className="guide__by">
          The quoted proofs were last read on <time dateTime={PATHS_CHECKED}>{day(PATHS_CHECKED)}</time>.
        </p>
        <PreviewNote threatModelUrl={meta.threatModelUrl} />
      </header>

      <NearestExample
        examples={PATHS.map((path) => ({ slug: path.slug, name: path.name, sourceName: path.source.name, sourceFunction: path.sourceFunction }))}
      />

      <section className="first__sec" aria-labelledby="starts">
        <h2 id="starts" className="entry__h">
          Or start from one of these three
        </h2>
        <StartingFunctions />
      </section>

      <section className="first__sec" aria-labelledby="needs">
        <h2 id="needs" className="entry__h">
          What you need
        </h2>
        <dl className="facts needs">
          <div>
            <dt>Day 1</dt>
            <dd>Something to write with. You only say what must be true.</dd>
          </div>
          <div>
            <dt>From Day 2</dt>
            <dd>An x86-64 Linux machine with AVX2, 16 GB of memory and Docker. Windows with WSL2 works; the image does not run on Apple silicon.</dd>
          </div>
          <div>
            <dt>Disk</dt>
            <dd>About 10 GB for the toolchain image, which is an unofficial build.</dd>
          </div>
          <div>
            <dt>Cost</dt>
            <dd>Nothing. The three paths are free, and no AI reads your function.</dd>
          </div>
        </dl>
      </section>
    </article>
  );
}
