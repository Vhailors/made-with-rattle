import type { Metadata } from "next";
import { Fragment } from "react";

import { GDPR_URL, PRIVACY_UPDATED, privacySections } from "@rattle/catalogue/privacy";
import { MADE_URL } from "@rattle/catalogue/sites";
import { PUBLISHER_URL, SELLER_URL } from "@rattle/catalogue/structured-data";
import { CONTACT_EMAIL } from "@rattle/catalogue/types";

import { Breadcrumbs, breadcrumbList } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { SHARE_IMAGES } from "@/lib/share-card";

const TITLE = "Privacy";

const DESCRIPTION =
  "Who runs madewithrattle.com, what a visit leaves behind and how to ask about your data. No accounts, no ads and no cookies.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/privacy",
    siteName: "made with rattle",
    type: "website",
    locale: "en",
    images: SHARE_IMAGES,
  },
};

const TRAIL = [
  { name: "made with rattle", path: "/" },
  { name: TITLE, path: "/privacy" },
];

const updated = new Date(PRIVACY_UPDATED).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Operator() {
  return (
    <address className="legal__op">
      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      <a href={SELLER_URL}>Seller details</a>
    </address>
  );
}

export default function Privacy() {
  return (
    <article className="entry wrap legal" data-no-sticker>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${MADE_URL}/privacy#page`,
              url: `${MADE_URL}/privacy`,
              name: TITLE,
              description: DESCRIPTION,
              dateModified: PRIVACY_UPDATED,
              isPartOf: { "@id": `${MADE_URL}/#website` },
            },
            breadcrumbList(TRAIL),
          ],
        }}
      />
      <Breadcrumbs trail={TRAIL} />
      <header className="first__head">
        <h1 className="entry__title">Privacy</h1>
        <p className="entry__summary">What a visit to madewithrattle.com leaves behind. Last changed on {updated}.</p>
      </header>
      <section>
        <h2 className="entry__h">Who runs this site</h2>
        <p>
          <a href={PUBLISHER_URL}>Raijuna</a> runs this site and is the controller of your data under the{" "}
          <a href={GDPR_URL}>GDPR</a>:
        </p>
        <Operator />
      </section>
      {privacySections("madewithrattle.com").map((section) => (
        <section key={section.title} id={section.id}>
          <h2 className="entry__h">{section.title}</h2>
          {section.paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
          {section.list ? (
            <dl>
              {section.list.map(({ term, meaning }) => (
                <Fragment key={term}>
                  <dt>{term}</dt>
                  <dd>{meaning}</dd>
                </Fragment>
              ))}
            </dl>
          ) : null}
        </section>
      ))}
    </article>
  );
}
