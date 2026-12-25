import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MADE_URL, datasheetUrl } from "@rattle/catalogue/sites";
import { PUBLISHER, RATTLE_LANGUAGE } from "@rattle/catalogue/structured-data";
import { KINDS, type Entry } from "@rattle/catalogue/types";

import { Breadcrumbs, breadcrumbList } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { catalogue, upstream } from "@/lib/catalogue";
import { day } from "@/lib/day";
import { KIND_PAGE } from "@/lib/kinds";
import { SHARE_IMAGES } from "@/lib/share-card";

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return KINDS.map((kind) => ({ kind }));
}

type Props = { params: Promise<{ kind: string }> };

const kindOf = (value: string) => KINDS.find((kind) => kind === value);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const kind = kindOf((await params).kind);

  if (!kind) return {};
  const { name, title } = KIND_PAGE[kind];
  const description = `Every entry of the ledger under “${name}”: what each project does, whether its contract is quoted, and a link to its datasheet.`;
  const url = `/kind/${kind}`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "made with rattle", type: "website", locale: "en", images: SHARE_IMAGES },
  };
}

function Entries({ entries }: { entries: readonly Entry[] }) {
  return (
    <ul className="plain">
      {entries.map((entry) => (
        <li key={entry.slug}>
          {/* A plain link: the browser would otherwise fetch every datasheet scrolled past. */}
          <a href={`/p/${entry.slug}`}>{entry.name}</a> <span className="plain__repo">{entry.repo}</span>
          <p>{entry.summary}</p>
        </li>
      ))}
    </ul>
  );
}

export default async function KindPage({ params }: Props) {
  const kind = kindOf((await params).kind);

  if (!kind) notFound();
  const [{ projects }, meta] = await Promise.all([catalogue(), upstream()]);
  const { name, title, intro } = KIND_PAGE[kind];
  const url = `${MADE_URL}/kind/${kind}`;
  const entries = projects.filter((entry) => entry.kind === kind).toSorted((a, b) => a.name.localeCompare(b.name, "en"));
  const quoted = entries.filter((entry) => entry.contract);
  const others = entries.filter((entry) => !entry.contract);
  const reachesBytes = entries.filter((entry) => entry.reach.x86 === true).length;

  const trail = [
    { name: "made with rattle", path: "/" },
    { name, path: `/kind/${kind}` },
  ];

  return (
    <article className="entry wrap guide">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": `${url}#page`,
              url,
              name: title,
              description: intro,
              dateModified: meta.refreshedAt,
              about: RATTLE_LANGUAGE,
              publisher: { "@id": PUBLISHER["@id"] },
              isPartOf: { "@id": `${MADE_URL}/#website` },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: entries.length,
                itemListElement: [...quoted, ...others].map((entry, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: entry.name,
                  url: datasheetUrl(entry.slug),
                })),
              },
            },
            breadcrumbList(trail),
          ],
        }}
      />
      <Breadcrumbs trail={trail} />

      <header className="first__head">
        <h1 className="entry__title guide__title">{name} made with Rattle</h1>
        <p className="entry__summary">{intro}</p>
        <dl className="facts guide__facts">
          <div>
            <dt>Entries</dt>
            <dd>{entries.length.toLocaleString("en")}</dd>
          </div>
          <div>
            <dt>Contract quoted</dt>
            <dd>{quoted.length.toLocaleString("en")}</dd>
          </div>
          <div>
            <dt>Reach x86 bytes</dt>
            <dd>{reachesBytes.toLocaleString("en")}</dd>
          </div>
          <div>
            <dt>Refreshed</dt>
            <dd>
              <time dateTime={meta.refreshedAt}>{day(meta.refreshedAt)}</time>
            </dd>
          </div>
        </dl>
        <p className="guide__by">
          New to the words? See the <Link href="/rattle/glossary">glossary</Link>, or{" "}
          <Link href="/rattle/what-a-proof-guarantees">what a proof guarantees</Link>. The language itself is at{" "}
          <a href={`https://github.com/${meta.upstreamRepo}`}>{meta.upstreamRepo}</a>.
        </p>
      </header>

      {quoted.length > 0 ? (
        <section className="first__sec" aria-labelledby="quoted">
          <h2 id="quoted" className="entry__h">
            With a contract quoted
          </h2>
          <Entries entries={quoted} />
        </section>
      ) : null}

      {others.length > 0 ? (
        <section className="first__sec" aria-labelledby="others">
          <h2 id="others" className="entry__h">
            Without a quoted contract
          </h2>
          <Entries entries={others} />
        </section>
      ) : null}

      <nav className="first__sec" aria-labelledby="kinds">
        <h2 id="kinds" className="entry__h">
          Other kinds
        </h2>
        <ul className="kinds">
          {KINDS.flatMap((other) =>
            other === kind
              ? []
              : [
                  <li key={other}>
                    <Link href={`/kind/${other}`}>{KIND_PAGE[other].name}</Link>
                  </li>,
                ],
          )}
        </ul>
      </nav>
    </article>
  );
}
