import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { exhibits } from "@rattle/catalogue";
import { SHOW_URL, datasheetUrl } from "@rattle/catalogue/sites";
import { PUBLISHER, PUBLISHER_URL, RATTLE_LANGUAGE, pictureNode } from "@rattle/catalogue/structured-data";

import { JsonLd } from "@/components/json-ld";
import { Crumbs, breadcrumbList, day } from "@/components/page-parts";
import { Credits, Ladder, Path, Work } from "@/components/parts";
import { catalogue } from "@/lib/catalogue";
import { githubUrl, hangOf, leadFigure, two, where } from "@/lib/exhibit";
import { checkedOn, roomOf } from "@/lib/rooms";

export const revalidate = false;

export const dynamicParams = false;

/** The exhibits that have a page of their own, in the order they hang. */
async function rooms() {
  const { projects, meta } = await catalogue();

  const shown = exhibits(projects).flatMap((entry) => {
    const room = roomOf(entry.slug);

    return room && entry.exhibit ? [{ entry, room, exhibit: entry.exhibit }] : [];
  });

  return { shown, meta };
}

export async function generateStaticParams() {
  return (await rooms()).shown.map(({ entry }) => ({ slug: entry.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const room = roomOf(slug);

  if (!room) return {};
  const { title, description } = room;

  return {
    title,
    description,
    alternates: { canonical: `/exhibit/${slug}` },
    openGraph: {
      title,
      description,
      url: `/exhibit/${slug}`,
      siteName: "rattle.show",
      type: "article",
      locale: "en",
      modifiedTime: checkedOn(room),
      images: [{ url: "/media/maraca-stage.jpg", width: 1600, height: 1000, alt: "A maraca on a small plinth under a warm spotlight on a dark stage" }],
    },
  };
}

export default async function ExhibitPage({ params }: Props) {
  const { slug } = await params;
  const { shown, meta } = await rooms();
  const at = shown.findIndex(({ entry }) => entry.slug === slug);
  const current = shown[at];

  if (!current) notFound();
  const { entry, room, exhibit } = current;
  const next = shown[(at + 1) % shown.length];
  const figure = leadFigure(entry);
  const url = `${SHOW_URL}/exhibit/${slug}`;
  const picture = entry.pictures.find((item) => item.file === exhibit.picture && item.src);

  return (
    <main className="room">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "TechArticle",
              "@id": `${url}#article`,
              url,
              headline: room.heading,
              description: room.description,
              inLanguage: "en",
              datePublished: "2026-12-22",
              dateModified: checkedOn(room),
              author: { "@id": PUBLISHER["@id"] },
              publisher: { "@id": PUBLISHER["@id"] },
              about: [
                RATTLE_LANGUAGE,
                { "@type": "SoftwareSourceCode", name: entry.name, url: datasheetUrl(slug), codeRepository: githubUrl(entry) },
              ],
              isPartOf: { "@id": `${SHOW_URL}/#website` },
              image: picture?.src
                ? pictureNode(SHOW_URL, entry.repo, { ...picture, src: picture.src })
                : undefined,
            },
            breadcrumbList(exhibit.title, `/exhibit/${slug}`),
          ],
        }}
      />
      <div className="wrap">
        <Crumbs back={`/#${slug}`} name={exhibit.title} />
        <header className="room__head">
          <p className="lab__no" aria-hidden="true">
            {two(exhibit.order)}
          </p>
          <div>
            <h1 className="room__h">{room.heading}</h1>
            <p className="room__lede">{room.lede}</p>
            <p className="room__by">
              By <a href={PUBLISHER_URL}>Raijuna</a>, unofficial. Read against the sources on{" "}
              <time dateTime={checkedOn(room)}>{day(checkedOn(room))}</time>.
            </p>
          </div>
        </header>

        <div className={`room__work ex--${exhibit.media}`}>
          <Work entry={entry} codePicture={hangOf(entry).codePicture} lead />
        </div>

        <div className="room__grid">
          <div className="room__main">
            {room.questions.map((question) => (
              <section key={question.heading}>
                <h2>{question.heading}</h2>
                {question.body}
              </section>
            ))}
          </div>

          <aside className="room__side" aria-label="Its record">
            {figure ? (
              <div>
                <p className="lab__val lab__val--small">{figure.value}</p>
                <p className="lab__what">{figure.label}.</p>
              </div>
            ) : null}
            <dl className="rec__tomb">
              <div>
                <dt>Repository</dt>
                <dd>
                  <a href={githubUrl(entry)}>
                    <Path text={where(entry)} />
                  </a>
                </dd>
              </div>
              <div>
                <dt>Licence</dt>
                <dd>{entry.license ?? "Not recorded here"}</dd>
              </div>
            </dl>
            <div>
              <p className="rec__k">How far the proof reaches</p>
              <Ladder entry={entry} />
            </div>
            <ul className="room__links">
              <li>
                <a href={datasheetUrl(slug)}>Its datasheet, with every contract and figure</a>
              </li>
              <li>
                <a href="/machine-code">From a contract to the machine code</a>
              </li>
              <li>
                <a href="/run-the-works">Run the works yourself</a>
              </li>
              {next ? (
                <li>
                  <a href={`/exhibit/${next.entry.slug}`}>Next exhibit: {next.exhibit.title}</a>
                </li>
              ) : null}
            </ul>
          </aside>
        </div>
        <Credits meta={meta} />
      </div>
    </main>
  );
}
