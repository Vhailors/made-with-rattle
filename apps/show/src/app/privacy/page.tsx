import type { Metadata } from "next";
import { Fragment } from "react";

import { GDPR_URL, PRIVACY_UPDATED, privacySections } from "@rattle/catalogue/privacy";
import { SHOW_URL } from "@rattle/catalogue/sites";
import { PUBLISHER_URL, SELLER_URL } from "@rattle/catalogue/structured-data";
import { CONTACT_EMAIL } from "@rattle/catalogue/types";

import { JsonLd } from "@/components/json-ld";
import { Crumbs, breadcrumbList } from "@/components/page-parts";

const TITLE = "Privacy · rattle.show";

const DESCRIPTION =
  "Who runs rattle.show, what a visit leaves behind and how to ask about your data. No accounts, no ads and no cookies.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/privacy",
    siteName: "rattle.show",
    type: "website",
    locale: "en",
    images: ["/media/maraca-stage.jpg"],
  },
};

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
    <main className="wrap legal" data-no-sticker>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${SHOW_URL}/privacy#page`,
              url: `${SHOW_URL}/privacy`,
              name: TITLE,
              description: DESCRIPTION,
              dateModified: PRIVACY_UPDATED,
              isPartOf: { "@id": `${SHOW_URL}/#website` },
            },
            breadcrumbList("Privacy", "/privacy"),
          ],
        }}
      />
      <Crumbs back="/" name="Privacy" />
      <header>
        <h1 className="sec__h">Privacy</h1>
        <p className="legal__lede">What a visit to rattle.show leaves behind. Last changed on {updated}.</p>
      </header>
      <section>
        <h2 className="legal__h">Who runs this site</h2>
        <p>
          <a href={PUBLISHER_URL}>Raijuna</a> runs this site and is the controller of your data under the{" "}
          <a href={GDPR_URL}>GDPR</a>:
        </p>
        <Operator />
      </section>
      {privacySections("rattle.show").map((section) => (
        <section key={section.title} id={section.id}>
          <h2 className="legal__h">{section.title}</h2>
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
      <footer className="credits">
        <p>
          Made by <a href={PUBLISHER_URL}>Raijuna</a>. <a href={SELLER_URL}>Seller details</a>. Unofficial, not affiliated
          with Anthropic.
        </p>
      </footer>
    </main>
  );
}
