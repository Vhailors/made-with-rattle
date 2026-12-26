import type { Metadata, Viewport } from "next";
import { Fraunces, Host_Grotesk, Inter, JetBrains_Mono } from "next/font/google";

import { blogArticles } from "@rattle/catalogue/blog";
import { ContactPanel } from "@rattle/catalogue/contact-panel";
import { CornerSticker } from "@rattle/catalogue/corner-sticker";
import { SHOW_URL } from "@rattle/catalogue/sites";
import { PUBLISHER, RATTLE_LANGUAGE } from "@rattle/catalogue/structured-data";
import { CONTACT_EMAIL } from "@rattle/catalogue/types";

import { Door } from "@/components/door";
import { JsonLd } from "@/components/json-ld";

import "@rattle/catalogue/contact-panel.css";
import "@rattle/catalogue/corner-sticker.css";
import "./styles.css";

// next/font downloads these OFL fonts at build time and serves them from the site itself.
const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["opsz", "SOFT"], display: "swap" });

// Only the 2038 clock's plate sets italics, far below the opening, so the file is not preloaded.
const displayItalic = Fraunces({
  subsets: ["latin"],
  style: "italic",
  variable: "--font-display-italic",
  axes: ["opsz", "SOFT"],
  display: "swap",
  preload: false,
});

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

// The corner sticker's label is set in the other site's own face. It loads with the sticker, after the page.
const sticker = Host_Grotesk({ subsets: ["latin"], variable: "--font-sticker", display: "swap", preload: false });

const TITLE = "rattle.show — an exhibition of Rattle programs and proofs";

const DESCRIPTION =
  "An unofficial exhibition of programs and proofs made with Rattle, Anthropic's research-preview language. Each work says what is proved and what is not.";

export const metadata: Metadata = {
  metadataBase: new URL(SHOW_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "rattle.show",
    type: "website",
    locale: "en",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: "/media/maraca-stage.jpg", width: 1600, height: 1000, alt: "A maraca on a small plinth under a warm spotlight on a dark stage" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0f0d0c", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${displayItalic.variable} ${sans.variable} ${mono.variable} ${sticker.variable}`}>
      <body>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${SHOW_URL}/#website`,
                url: `${SHOW_URL}/`,
                name: "rattle.show",
                description: DESCRIPTION,
                inLanguage: "en",
                about: RATTLE_LANGUAGE,
                publisher: { "@id": PUBLISHER["@id"] },
              },
              PUBLISHER,
            ],
          }}
        />
        <Door blog={blogArticles().length > 0} />
        {children}
        <ContactPanel site="rattle.show" email={CONTACT_EMAIL} subjects={["Suggest an exhibit", "A correction", "Work with us"]} />
        <CornerSticker site="rattle.show" avoid=".idx, .ex a, .ck a, .work__credit, .credits p, .opening__credit" />
      </body>
    </html>
  );
}
