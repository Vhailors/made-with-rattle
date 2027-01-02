import type { Metadata, Viewport } from "next";
import { Chivo_Mono, Host_Grotesk } from "next/font/google";

import { blogArticles } from "@rattle/catalogue/blog";
import { ContactPanel } from "@rattle/catalogue/contact-panel";
import { CornerSticker } from "@rattle/catalogue/corner-sticker";
import { MADE_URL } from "@rattle/catalogue/sites";
import { PUBLISHER, RATTLE_LANGUAGE } from "@rattle/catalogue/structured-data";
import { CONTACT_EMAIL } from "@rattle/catalogue/types";

import { JsonLd } from "@/components/json-ld";
import { SiteHeader } from "@/components/site-header";
import { WEEKLY_MAIL } from "@/lib/weekly-mail";
import "@rattle/catalogue/contact-panel.css";
import "@rattle/catalogue/corner-sticker.css";
import "./styles.css";

// next/font downloads this OFL font at build time and serves it from the site itself.
// Chivo Mono is the theme's one face: headings, text, figures and code all use it.
const mono = Chivo_Mono({ subsets: ["latin"], weight: ["400", "500", "800"], variable: "--font-mono", display: "swap" });

// The corner sticker's label is set in the other site's own face. It loads with the sticker, after the page.
const sticker = Host_Grotesk({ subsets: ["latin"], variable: "--font-sticker", display: "swap", preload: false });

const DESCRIPTION =
  "An unofficial ledger of programs and proofs built with Rattle, Anthropic's research-preview language whose proofs reach the x86 machine code.";

export const metadata: Metadata = {
  metadataBase: new URL(MADE_URL),
  title: { default: "made with rattle — Rattle projects, proved or not", template: "%s · made with rattle" },
  description: DESCRIPTION,
  alternates: {
    canonical: "/",
    types: { "application/atom+xml": [{ url: "/feed.xml", title: "made with rattle: new entries" }] },
  },
  openGraph: { siteName: "made with rattle", type: "website", locale: "en", url: "/" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#eceff3" };

// This layout reads no database, because the blog's pages must not wake it. LedgerFrame
// adds the footer with the catalogue's date to every other page.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${mono.variable} ${sticker.variable}`}>
      <body>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${MADE_URL}/#website`,
                url: `${MADE_URL}/`,
                name: "made with rattle",
                alternateName: "madewithrattle.com",
                description: DESCRIPTION,
                inLanguage: "en",
                about: RATTLE_LANGUAGE,
                publisher: { "@id": PUBLISHER["@id"] },
              },
              PUBLISHER,
            ],
          }}
        />
        <a className="skip" href="#main">
          Skip to the ledger
        </a>
        <SiteHeader blog={blogArticles().length > 0} />
        {children}
        <ContactPanel site="made with rattle" email={CONTACT_EMAIL} subjects={["Add a project", "A correction", "Work with us", WEEKLY_MAIL]} />
        <CornerSticker site="made with rattle" avoid=".credit, .first__credit" />
      </body>
    </html>
  );
}
