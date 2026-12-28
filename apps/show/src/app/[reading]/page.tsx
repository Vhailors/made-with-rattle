import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { REACH_LABEL, REACH_STEPS, exhibits, type Entry } from "@rattle/catalogue";
import { SHOW_URL } from "@rattle/catalogue/sites";
import { PUBLISHER, PUBLISHER_URL, RATTLE_LANGUAGE } from "@rattle/catalogue/structured-data";

import { JsonLd } from "@/components/json-ld";
import { Crumbs, breadcrumbList, day } from "@/components/page-parts";
import { Credits } from "@/components/parts";
import { catalogue } from "@/lib/catalogue";
import { READINGS, THEOREMS, readingOf } from "@/lib/readings";

export const revalidate = false;

export const dynamicParams = false;

export function generateStaticParams() {
  return READINGS.map((reading) => ({ reading: reading.slug }));
}

// Mathlib is a body of theorems, not a program with a contract, so its own figure stands where the steps would.
const stepsThatHold = (entry: Entry) =>
  REACH_STEPS.filter((step) => entry.reach[step] === true)
    .map((step) => REACH_LABEL[step])
    .join(", ") || (entry.exhibit ? `Not a program: ${entry.exhibit.number} ${entry.exhibit.numberLabel}` : "None checked yet");

/** The works whose main contract the page quotes, each with its reading. */
function Theorems({ shown }: { shown: Entry[] }) {
  return Object.entries(THEOREMS).map(([slug, reading]) => {
    const entry = shown.find((item) => item.slug === slug);

    if (!entry?.contract) return null;

    return (
      <article key={slug} className="theorem">
        <h3>
          <a href={`/exhibit/${slug}`}>{entry.exhibit?.title ?? entry.name}</a>
        </h3>
        <p>{reading}</p>
        <pre>
          <code>{entry.contract.code}</code>
        </pre>
        <p className="theorem__src">
          <a href={entry.contract.url}>{entry.contract.file}</a>
          {entry.license ? `, ${entry.license}` : ""}
        </p>
      </article>
    );
  });
}

type Props = { params: Promise<{ reading: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const reading = readingOf((await params).reading);

  if (!reading) return {};
  const { title, description, slug } = reading;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      title,
      description,
      url: `/${slug}`,
      siteName: "rattle.show",
      type: "article",
      locale: "en",
      modifiedTime: reading.changed ?? reading.checked,
      images: [{ url: "/media/maraca-stage.jpg", width: 1600, height: 1000, alt: "A maraca on a small plinth under a warm spotlight on a dark stage" }],
    },
  };
}

export default async function ReadingPage({ params }: Props) {
  const reading = readingOf((await params).reading);

  if (!reading) notFound();
  const { projects, meta } = await catalogue();
  const shown = exhibits(projects);
  const url = `${SHOW_URL}/${reading.slug}`;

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
              headline: reading.heading,
              description: reading.description,
              inLanguage: "en",
              datePublished: reading.published,
              dateModified: reading.changed ?? reading.checked,
              author: { "@id": PUBLISHER["@id"] },
              publisher: { "@id": PUBLISHER["@id"] },
              about: RATTLE_LANGUAGE,
              citation: reading.sources.map((source) => source.url),
              isPartOf: { "@id": `${SHOW_URL}/#website` },
            },
            breadcrumbList(reading.name, `/${reading.slug}`),
          ],
        }}
      />
      <div className="wrap">
        <Crumbs back="/" name={reading.name} />
        <header className="room__head room__head--plain">
          <div>
            <h1 className="room__h">{reading.heading}</h1>
            <p className="room__lede">{reading.lede}</p>
            <p className="room__by">
              By <a href={PUBLISHER_URL}>Raijuna</a>, unofficial. Read against the sources on{" "}
              <time dateTime={reading.checked}>{day(reading.checked)}</time>.
            </p>
          </div>
        </header>

        <div className="room__main room__main--wide">
          {reading.questions.map((question, index) => (
            <section key={question.id} id={question.id}>
              <h2>{question.heading}</h2>
              {question.body}
              {reading.works === "theorems" && index === 0 ? <Theorems shown={shown} /> : null}
              {reading.works === "table" && index === 0 ? (
                <table className="works">
                  <thead>
                    <tr>
                      <th scope="col">Work</th>
                      <th scope="col">In a sentence</th>
                      <th scope="col">Steps that hold</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((entry) => (
                      <tr key={entry.slug}>
                        <td>
                          <a href={`/exhibit/${entry.slug}`}>{entry.exhibit?.title ?? entry.name}</a>
                        </td>
                        <td>{entry.exhibit?.headline ?? entry.summary}</td>
                        <td>{stepsThatHold(entry)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
            </section>
          ))}

          <section id="sources">
            <h2>Sources</h2>
            <ul>
              {reading.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url}>{source.label}</a>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <Credits meta={meta} />
      </div>
    </main>
  );
}
