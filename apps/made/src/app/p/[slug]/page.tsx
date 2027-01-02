import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import type { Sheet } from "@rattle/catalogue";
import { GROUP_LABEL, KIND_LABEL, PROVED_LABEL, REACH_LABEL, REACH_STEPS, type Entry, type Group } from "@rattle/catalogue/types";
import { acceptedLoophole } from "@rattle/catalogue/loopholes";
import { readmeText } from "@rattle/catalogue/readme";
import { MADE_DOMAIN_URL, MADE_URL, datasheetUrl, exhibitUrl, timedRow } from "@rattle/catalogue/sites";
import { RATTLE_LANGUAGE, pictureNode } from "@rattle/catalogue/structured-data";

import { Breadcrumbs, breadcrumbList } from "@/components/breadcrumbs";
import { CompareSlider } from "@/components/compare-slider";
import { CopyButton } from "@/components/copy-button";
import { JsonLd } from "@/components/json-ld";
import { RouteRows, leadFigure, stopState } from "@/components/line-track";
import { ShakeIt } from "@/components/shake-it";
import { ToTheLetter } from "@/components/to-the-letter";
import { sheet, sheetParams } from "@/lib/catalogue";
import { badgeWidth } from "@/lib/badge";
import { FigureSource } from "@/components/figure-source";
import { pageChangedOn, pageEdit } from "@/lib/changed";
import { acceptedProof, CHECKED_ON } from "@/lib/checked";
import { day } from "@/lib/day";
import { deeper } from "@/lib/deeper";
import { pathByEntry } from "@/lib/first-proof";
import { KIND_PAGE } from "@/lib/kinds";
import { indexProject } from "@/lib/project-indexing";

export const revalidate = false;

export const dynamicParams = true;

export const generateStaticParams = sheetParams;

type Props = { params: Promise<{ slug: string }> };

// Titles say how each entry relates to Rattle, so a result reads on its own
// and is not taken for the R package or another tool called rattle.
const TITLE_PHRASE: Record<Group, string> = {
  written: "written in Rattle",
  stack: "in Rattle's proof stack",
  community: "built with Rattle",
};

// Search results cut titles at about 60 characters. Past that the site name,
// which the layout's title template appends, is dropped and the Rattle phrase kept.
const TITLE_LIMIT = 60;

const SITE_SUFFIX = " · made with rattle";

const DESCRIPTION_LIMIT = 160;

/**
 * Names repeat across the community: there are several Awesome Rattles. So a
 * community title also says whose the project is, and gives up words from the
 * end until it fits. Where one owner has two entries of one name, the
 * repository tells them apart.
 */
function titleOf({ entry, nameRepeats }: Sheet): string {
  const named = `${entry.name}, ${TITLE_PHRASE[entry.group]}`;

  if (entry.group !== "community") return [named, `${entry.name} · Rattle`].find((title) => title.length <= TITLE_LIMIT) ?? entry.name;

  if (nameRepeats) return `${entry.name} · ${entry.repo}`.slice(0, TITLE_LIMIT);
  const [owner] = entry.repo.split("/");
  const whose = `${entry.name} by ${owner}`;

  return [`${whose}, ${TITLE_PHRASE.community}`, `${whose}, in Rattle`, `${whose} · Rattle`, whose].find((title) => title.length <= TITLE_LIMIT) ?? named.slice(0, TITLE_LIMIT);
}

/** The summary, and what the datasheet adds to it where that fits: a short summary alone makes a poor search result. */
function descriptionOf(entry: Entry): string {
  const adds = entry.contract ? "Contract quoted from its source, and how far its proof reaches." : "What is known of its proof, and its source.";
  const full = `${entry.summary} ${adds}`;

  return full.length <= DESCRIPTION_LIMIT ? full : entry.summary;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await sheet((await params).slug);

  if (!found) return {};
  const { entry } = found;
  const subject = titleOf(found);
  const description = descriptionOf(entry);
  const full = `${subject}${SITE_SUFFIX}`;

  return {
    title: full.length > TITLE_LIMIT ? { absolute: subject } : subject,
    description,
    robots: indexProject(entry) ? undefined : { index: false, follow: true },
    alternates: { canonical: `/p/${entry.slug}` },
    // A page's openGraph replaces the layout's whole, so the site name and type are repeated here.
    openGraph: {
      title: full,
      description,
      url: `/p/${entry.slug}`,
      siteName: "made with rattle",
      type: "website",
      locale: "en",
    },
  };
}

const date = (iso: string | null) => (iso ? day(iso) : "Not known");

export default async function ProjectPage({ params }: Props) {
  const found = await sheet((await params).slug);

  if (!found) notFound();
  const { entry, index, prev, next } = found;
  const pictures = entry.pictures.flatMap((picture) => (picture.src ? [{ ...picture, src: picture.src }] : []));
  const fast = pictures.find((picture) => picture.file.endsWith("-fast.jpg"));
  const reference = pictures.find((picture) => picture.file.endsWith("-embree.jpg"));
  const gallery = pictures.filter((picture) => picture !== fast && picture !== reference);
  const githubUrl = entry.homepage;
  const url = datasheetUrl(entry.slug);
  // A README outlives any preview deployment, so the badge always names the real domain.
  const badgeMarkdown = `[![Listed on made with rattle](${MADE_DOMAIN_URL}/badge/${entry.slug})](${MADE_DOMAIN_URL}/p/${entry.slug})`;
  const lead = leadFigure(entry);
  const updated = pageChangedOn(entry);
  const edit = pageEdit(entry);
  const proof = acceptedProof(entry);
  const proofPath = pathByEntry(entry.slug);
  const rest = entry.numbers.filter((figure) => figure.value !== lead?.value);
  const answers = deeper(entry.slug);
  const loophole = acceptedLoophole(entry);
  const timed = timedRow(entry.slug);

  const trail = [
    { name: "Ledger", path: "/" },
    { name: KIND_PAGE[entry.kind].name, path: `/kind/${entry.kind}` },
    { name: entry.name, path: `/p/${entry.slug}` },
  ];

  return (
    <article className="entry wrap">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "SoftwareSourceCode",
              "@id": `${url}#code`,
              name: entry.name,
              description: entry.summary,
              url,
              codeRepository: entry.homepage,
              // The proof stack is written in AnTT and Lean as well as Rattle, so only programs name a language.
              programmingLanguage: entry.group === "stack" ? undefined : RATTLE_LANGUAGE,
              license: entry.license?.split(" OR ").map((id) => `https://spdx.org/licenses/${id}.html`),
              keywords: [KIND_LABEL[entry.kind], ...entry.proved.map((p) => PROVED_LABEL[p])].join(", "),
              dateModified: entry.lastPush ?? undefined,
              image: pictures.map((picture) => pictureNode(MADE_URL, entry.repo, picture)),
              isPartOf: { "@id": `${MADE_URL}/#website` },
            },
            breadcrumbList(trail),
          ],
        }}
      />
      <Breadcrumbs trail={trail} />

      <header className="entry__head">
        <div className="entry__strip">
          <span className="plate__no">No. {String(index + 1).padStart(3, "0")}</span>
          <span>{GROUP_LABEL[entry.group]}</span>
          <span>{KIND_LABEL[entry.kind]}</span>
        </div>
        <div className="entry__body">
          <img className="entry__seal" src={`/seal/${entry.slug}`} alt="" width={168} height={168} />
          <div className="entry__text">
            <h1 className="entry__title">{entry.name}</h1>
            <p className="entry__repo">
              {entry.repo}
              {entry.branch !== "main" ? ` at ${entry.branch}` : ""}
              {entry.path ? (
                <>
                  <br />
                  {entry.path}
                </>
              ) : null}
            </p>
            <p className="entry__summary">{entry.summary}</p>
            <div className="acts">
              <a className="btn btn--primary" href={githubUrl} data-testid="github-link">
                Open on GitHub
              </a>
              {entry.exhibit ? (
                <a className="btn" href={exhibitUrl(entry.slug)}>
                  See it on rattle.show
                </a>
              ) : null}
              {proofPath ? (
                <Link className="btn" href={`/first-proof/${proofPath.slug}`}>
                  Learn from it in 14 days
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div className="entry__grid">
        <div className="entry__main">
          <section aria-labelledby="about">
            <h2 id="about" className="entry__h">
              About
            </h2>
            <p>{entry.description}</p>
            {entry.readmeExcerpt ? (
              <figure className="quote">
                <blockquote>{readmeText(entry.readmeExcerpt)}</blockquote>
                {entry.readmeUrl ? (
                  <figcaption>
                    From the <a href={entry.readmeUrl}>README</a>
                  </figcaption>
                ) : null}
              </figure>
            ) : null}
          </section>

          {entry.contract ? (
            <section aria-labelledby="contract">
              <h2 id="contract" className="entry__h">
                Contract
              </h2>
              <p className="file">
                <a href={entry.contract.url}>{entry.contract.file}</a>
              </p>
              <pre className="code">
                <code>{entry.contract.code}</code>
              </pre>
              {proof ? (
                <p className="guide__by">
                  <Link href={`/checked#${entry.slug}`}>Checked by us</Link> on {day(CHECKED_ON)}: Rattle accepted the proof for{" "}
                  <code>{proof.fn}</code> at commit {proof.commit}. This check covers the named target, not the whole project.
                </p>
              ) : null}
            </section>
          ) : null}

          {loophole ? <ToTheLetter loophole={loophole} /> : null}

          {answers.map((item, index) => (
            <section key={item.question} aria-labelledby={`q-${index}`}>
              <h2 id={`q-${index}`} className="entry__h">
                {item.question}
              </h2>
              {item.answer}
            </section>
          ))}

          {entry.terminal ? (
            <section aria-labelledby="terminal">
              <h2 id="terminal" className="entry__h">
                From the project&apos;s documents
              </h2>
              <pre className="term">
                <code>{entry.terminal}</code>
              </pre>
            </section>
          ) : null}

          {entry.build ? (
            <section aria-labelledby="build">
              <h2 id="build" className="entry__h">
                Project command
              </h2>
              <div className="build">
                <code>{entry.build}</code>
                <CopyButton text={entry.build} />
              </div>
            </section>
          ) : null}

          {fast && reference ? (
            <section aria-labelledby="compare">
              <h2 id="compare" className="entry__h">
                Verified render against the reference
              </h2>
              <CompareSlider
                left={{ src: fast.src, label: "Rattle's verified ray tracer" }}
                right={{ src: reference.src, label: "Embree reference" }}
                width={fast.width ?? 1600}
                height={fast.height ?? 900}
              />
              <p className="credit">{fast.credit}</p>
            </section>
          ) : null}

          {gallery.length > 0 ? (
            <section aria-labelledby="pictures">
              <h2 id="pictures" className="entry__h">
                Pictures from the repository
              </h2>
              <div className="gallery">
                {gallery.map((picture) => (
                  <figure key={picture.file} className="pic">
                    <img
                      src={picture.src}
                      alt={picture.caption}
                      width={picture.width ?? undefined}
                      height={picture.height ?? undefined}
                      loading="lazy"
                    />
                    <figcaption>
                      {picture.caption} <span className="credit">{picture.credit}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="datasheet" aria-labelledby="datasheet-h">
          <h2 id="datasheet-h" className="datasheet__h">
            Datasheet
          </h2>
          <div className="datasheet__body">
            <h3 className="h4">How far its proof reaches</h3>
            <ShakeIt steps={REACH_STEPS.map((step) => ({ label: REACH_LABEL[step], state: stopState(entry, step) }))}>
              <RouteRows entry={entry} />
            </ShakeIt>
            {entry.reachNote ? <p className="datasheet__note">{entry.reachNote}</p> : null}
            {lead ? (
              <div className="figure">
                <p className="figure__v">{lead.value}</p>
                <p className="figure__l">
                  {lead.label}. {entry.slug === "exprc" ? <FigureSource entry={entry} /> : lead.source ? <a href={lead.source}>Source</a> : null}
                </p>
              </div>
            ) : null}
            {rest.length > 0 ? (
              <ul className="nums">
                {rest.map((figure) => (
                  <li key={figure.value + figure.label}>
                    <span className="nums__v">{figure.value}</span>
                    <span className="nums__l">
                      {figure.label}. <a href={figure.source}>Source</a>
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
            {timed ? (
              <p className="datasheet__note">
                {timed.pair} on{" "}
                <a href={timed.url} rel="nofollow">
                  Faster Alternatives
                </a>
              </p>
            ) : null}
            <p className="datasheet__help">
              <Link href="/rattle/what-a-proof-guarantees">What these steps guarantee</Link>
            </p>
            <h3 className="h4">Proved</h3>
            <ul className="tags">
              {entry.proved.length > 0 ? (
                entry.proved.map((p) => <li key={p}>{PROVED_LABEL[p]}</li>)
              ) : (
                <li className="is-none">Not stated</li>
              )}
            </ul>
            {entry.provedNote ? <p className="datasheet__note">{entry.provedNote}</p> : null}
            <dl className="facts">
              <div>
                <dt>Status</dt>
                <dd>{entry.status === "code" ? "Has code" : "Name only so far"}</dd>
              </div>
              <div>
                <dt>Licence</dt>
                <dd>{entry.license ?? "Not recorded here"}</dd>
              </div>
              <div>
                <dt>Stars</dt>
                <dd>{entry.stars.toLocaleString("en")}</dd>
              </div>
              <div>
                <dt>Forks</dt>
                <dd>{entry.forks.toLocaleString("en")}</dd>
              </div>
              <div>
                <dt>Last push</dt>
                <dd>{date(entry.lastPush)}</dd>
              </div>
              <div>
                <dt>Listed</dt>
                <dd>{date(entry.dateAdded)}</dd>
              </div>
              {entry.changed && entry.changed > entry.dateAdded ? (
                <div>
                  <dt>Record changed</dt>
                  <dd><time dateTime={entry.changed}>{date(entry.changed)}</time></dd>
                </div>
              ) : null}
              <div>
                <dt>Page updated</dt>
                <dd>
                  <time dateTime={updated}>{day(updated)}</time>
                  {edit ? <p>{edit}</p> : null}
                </dd>
              </div>
              {entry.upstreamPr ? (
                <div>
                  <dt>Upstream</dt>
                  <dd>
                    <a href={entry.upstreamPr}>Offered as a pull request</a>
                  </dd>
                </div>
              ) : null}
            </dl>
            <section className="badge" aria-labelledby="badge-title" data-testid="readme-badge">
              <h3 id="badge-title" className="h4">
                Badge for your README
              </h3>
              <img src={`/badge/${entry.slug}`} alt="Listed on made with rattle" width={badgeWidth(entry)} height={20} />
              <div className="badge__code">
                <code>{badgeMarkdown}</code>
                <CopyButton text={badgeMarkdown} />
              </div>
            </section>
          </div>
        </aside>
      </div>

      <nav className="pager" aria-label="More entries">
        {prev ? (
          <Link href={`/p/${prev.slug}`} rel="prev">
            <span className="pager__k">Previous</span>
            <span className="pager__name">{prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/p/${next.slug}`} rel="next" className="pager__next">
            <span className="pager__k">Next</span>
            <span className="pager__name">{next.name}</span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
