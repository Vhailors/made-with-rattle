import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MADE_URL } from "@rattle/catalogue/sites";
import { CONTACT_EMAIL } from "@rattle/catalogue/types";

import { FourteenDays } from "@/components/fourteen-days";
import { Breadcrumbs, breadcrumbList } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PreviewNote } from "@/components/preview-note";
import { sheet, upstream } from "@/lib/catalogue";
import { day } from "@/lib/day";
import { PATHS, PATHS_CHECKED, licenseUrl, pathBySlug, type Quote } from "@/lib/first-proof";
import { SHARE_IMAGES } from "@/lib/share-card";

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return PATHS.map((path) => ({ path: path.slug }));
}

type Props = { params: Promise<{ path: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const path = pathBySlug((await params).path);

  if (!path) return {};
  const title = `${path.name}: a first Rattle proof in 14 days`;
  const description = `${path.does} Four proved steps from ${path.source.name}, then one small step a day to a proof of your own.`;
  const url = `/first-proof/${path.slug}`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "made with rattle", type: "website", locale: "en", images: SHARE_IMAGES },
  };
}

function QuotedCode({ quote }: { quote: Quote }) {
  const [from, to] = quote.lines;

  return (
    <div className="quoted">
      <p className="file">
        <a href={quote.url}>
          {quote.file}, {from === to ? `line ${from}` : `lines ${from} to ${to}`}
        </a>
      </p>
      <pre className="code">
        <code>{quote.code}</code>
      </pre>
    </div>
  );
}

export default async function ProofPathPage({ params }: Props) {
  const path = pathBySlug((await params).path);

  if (!path) notFound();
  const { source } = path;
  // A database that was seeded before this project was listed has no datasheet to link to.
  const [meta, listed] = await Promise.all([upstream(), sheet(source.entry)]);
  const url = `${MADE_URL}/first-proof/${path.slug}`;

  const trail = [
    { name: "made with rattle", path: "/" },
    { name: "First proof", path: "/first-proof" },
    { name: path.name, path: `/first-proof/${path.slug}` },
  ];

  return (
    <article className="entry wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "HowTo",
              "@id": `${url}#days`,
              name: `${path.name}: a first Rattle proof in 14 days`,
              description: path.does,
              step: path.days.map((day, index) => ({ "@type": "HowToStep", position: index + 1, name: day.title, text: day.text })),
            },
            {
              "@type": "WebPage",
              "@id": `${url}#page`,
              url,
              name: `${path.name}: a first Rattle proof in 14 days`,
              dateModified: PATHS_CHECKED,
              mainEntity: { "@id": `${url}#days` },
              isPartOf: { "@id": `${MADE_URL}/#website` },
            },
            breadcrumbList(trail),
          ],
        }}
      />
      <Breadcrumbs trail={trail} />

      <header className="first__head">
        <h1 className="entry__title">{path.name} in 14 days.</h1>
        <p className="entry__summary">
          {path.does} {path.summary}
        </p>
        <PreviewNote threatModelUrl={meta.threatModelUrl} />
      </header>

      <section className="first__sec" aria-labelledby="steps">
        <h2 id="steps" className="entry__h">
          Four steps carry the proof
        </h2>
        <p className="first__credit" data-testid="source-credit">
          Quoted from <a href={`https://github.com/${source.repo}/tree/${source.commit}`}>{source.name}</a> by {source.author},{" "}
          <a href={licenseUrl(source)}>{source.license}</a>, at commit {source.commit.slice(0, 7)}. Its author reports
          a passing proof; this site has not run it. Last read on{" "}
          <time dateTime={PATHS_CHECKED}>{day(PATHS_CHECKED)}</time>.{" "}
          {listed ? <Link href={`/p/${source.entry}`}>Read its datasheet</Link> : null}
        </p>
        <ol className="key">
          {path.steps.map((step, index) => (
            <li key={step.title}>
              <span className="key__n" aria-hidden="true">
                {index + 1}
              </span>
              <div className="key__text">
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
              <QuotedCode quote={step.quote} />
            </li>
          ))}
        </ol>
        <p className="leave">
          <strong>
            {path.skip.needed} of {path.skip.of}
          </strong>{" "}
          <span>
            {path.skip.what} matter here. {path.skip.rest}
          </span>
        </p>
        <details className="own">
          <summary>No function of your own? Use {path.starter.name}</summary>
          <p>{path.starter.credit}</p>
          <QuotedCode quote={path.starter.quote} />
        </details>
      </section>

      <section className="first__sec" aria-labelledby="days">
        <h2 id="days" className="entry__h">
          One small step a day
        </h2>
        <p className="first__credit">
          This is a first version. The commands follow Rattle&apos;s and its toolchain&apos;s own documents, and nobody has
          walked all 14 days with them yet. <a href={`mailto:${CONTACT_EMAIL}`}>Tell us</a> where one breaks.
        </p>
        <FourteenDays slug={path.slug} name={path.name} sourceName={source.name} days={path.days} promise={path.promise} />
      </section>
    </article>
  );
}
