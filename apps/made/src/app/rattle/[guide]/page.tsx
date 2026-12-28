import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MADE_URL } from "@rattle/catalogue/sites";
import { PUBLISHER, PUBLISHER_URL, RATTLE_LANGUAGE } from "@rattle/catalogue/structured-data";

import { Breadcrumbs, breadcrumbList } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { GUIDES, guideBySlug } from "@/guides";
import { day } from "@/lib/day";
import { SHARE_IMAGES } from "@/lib/share-card";

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ guide: guide.slug }));
}

type Props = { params: Promise<{ guide: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = guideBySlug((await params).guide);

  if (!guide) return {};
  const { title, description } = guide;
  const url = `/rattle/${guide.slug}`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "made with rattle", type: "article", locale: "en", images: SHARE_IMAGES, modifiedTime: guide.modified ?? guide.checked },
  };
}

export default async function GuidePage({ params }: Props) {
  const guide = guideBySlug((await params).guide);

  if (!guide) notFound();
  const url = `${MADE_URL}/rattle/${guide.slug}`;
  const next = GUIDES[(GUIDES.indexOf(guide) + 1) % GUIDES.length];

  const trail = [
    { name: "made with rattle", path: "/" },
    { name: "The Rattle language", path: "/rattle" },
    { name: guide.name, path: `/rattle/${guide.slug}` },
  ];

  return (
    <article className="entry wrap guide">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "TechArticle",
              "@id": `${url}#article`,
              url,
              headline: guide.heading,
              description: guide.description,
              inLanguage: "en",
              datePublished: guide.published ?? "2026-12-22",
              dateModified: guide.modified ?? guide.checked,
              author: { "@id": PUBLISHER["@id"] },
              publisher: { "@id": PUBLISHER["@id"] },
              about: RATTLE_LANGUAGE,
              citation: guide.sources.map((source) => source.url),
              isPartOf: { "@id": `${MADE_URL}/#website` },
            },
            breadcrumbList(trail),
          ],
        }}
      />
      <Breadcrumbs trail={trail} />

      <header className="first__head">
        <h1 className="entry__title guide__title">{guide.heading}</h1>
        <p className="entry__summary">{guide.lede}</p>
        <p className="guide__by">
          By <a href={PUBLISHER_URL}>Raijuna</a>, unofficial. Last full source check:{" "}
          <time dateTime={guide.checked}>{day(guide.checked)}</time>.
          {guide.modified ? <> Updated <time dateTime={guide.modified}>{day(guide.modified)}</time>.</> : null}
        </p>
      </header>

      <div className="guide__grid">
        <nav className="guide__toc" aria-labelledby="toc">
          <h2 id="toc" className="h4">
            On this page
          </h2>
          <ol>
            {guide.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.heading}</a>
              </li>
            ))}
            <li>
              <a href="#sources">Sources</a>
            </li>
          </ol>
        </nav>

        <div className="guide__main">
          {guide.sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-h`}>
              <h2 id={`${section.id}-h`} className="entry__h">
                {section.heading}
              </h2>
              {section.body}
            </section>
          ))}

          <section id="sources" aria-labelledby="sources-h">
            <h2 id="sources-h" className="entry__h">
              Sources
            </h2>
            <p>
              Each statement on this page comes from the documents below, each read at a fixed commit, or for a website on the
              day named above. Rattle changes quickly, so check the current text before you rely on a detail.
            </p>
            <ul className="guide__list">
              {guide.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url}>{source.label}</a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {next ? (
        <nav className="pager" aria-label="More about Rattle">
          <Link href="/rattle">
            <span className="pager__k">All pages</span>
            <span className="pager__name">The Rattle language</span>
          </Link>
          <Link href={`/rattle/${next.slug}`} className="pager__next">
            <span className="pager__k">Next</span>
            <span className="pager__name">{next.name}</span>
          </Link>
        </nav>
      ) : null}
    </article>
  );
}
