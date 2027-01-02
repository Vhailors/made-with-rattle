import { Fragment } from "react";

import Link from "next/link";

import { CONTACT_EMAIL, KINDS, REACH_LABEL, REACH_STEPS, exhibits } from "@rattle/catalogue";
import activity from "@rattle/catalogue/activity.json";
import { MADE_URL, SHOW_URL, exhibitUrl } from "@rattle/catalogue/sites";
import { RATTLE_LANGUAGE } from "@rattle/catalogue/structured-data";

import { FigureSource } from "@/components/figure-source";
import { homeChangedOn } from "@/lib/changed";
import { Directory } from "@/components/directory";
import { JsonLd } from "@/components/json-ld";
import LedgerFrame from "@/components/ledger-frame";
import { StartingFunctions } from "@/components/starting-functions";
import { GUIDES } from "@/guides";
import { upstreamFile } from "@/guides/guide";
import { catalogue } from "@/lib/catalogue";
import { KIND_PAGE } from "@/lib/kinds";
import { PAGE, ledgerEntry } from "@/lib/ledger";

export const revalidate = false;

const REACH_TEXT: Record<(typeof REACH_STEPS)[number], string> = {
  source:
    "The program states what it promises: requires and ensures clauses on Rust-like functions in .rt files. Compiling that source to MIR is trusted, not proved.",
  mir: "MIR has a formal semantics. Each contract becomes a proof obligation about the MIR, and AnTT, Rattle's proof checker, checks the proof.",
  x86: "The verified backends prove that the x86-64 Linux executable they emit preserves the MIR's semantics.",
  model: "The executable runs on a formal model of x86, the same model that boots Linux, so the promise holds of the bytes that run.",
};

// Names each step of the ladder lists before it only counts the rest.
const NAMES = 24;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const formatMonth = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

export default async function Home() {
  const { projects, meta } = await catalogue();
  const latest = activity.at(-1);
  const written = projects.filter((entry) => entry.group === "written").length;
  const total = projects.length.toLocaleString("en");
  const quoted = projects.filter((entry) => entry.contract).length.toLocaleString("en");
  const communityCode = projects.filter((entry) => entry.group === "community" && entry.status === "code").length;
  const withCode = communityCode.toLocaleString("en");
  const reachCounts = REACH_STEPS.map((step) => projects.filter((entry) => entry.reach[step] === true).length);
  const shows = exhibits(projects);

  const stack = projects.filter((entry) => entry.group === "stack").length;
  const communityAll = projects.filter((entry) => entry.group === "community").length;

  const kinds = KINDS.map((kind) => ({ kind, name: KIND_PAGE[kind].name, count: projects.filter((entry) => entry.kind === kind).length }));

  const totals = {
    counts: { all: projects.length, written, stack, community: communityAll },
    reach: reachCounts,
    kinds: kinds.flatMap(({ kind, count }) => (count > 0 ? [kind] : [])).toSorted(),
    launch: projects.reduce((min, entry) => (entry.dateAdded < min ? entry.dateAdded : min), projects[0]?.dateAdded ?? ""),
  };

  // The questions people put to search and answer engines about Rattle, each
  // answered in its first sentence. The same words feed the FAQPage data, which
  // must match what the page shows.
  const repository = { label: "The official repository", url: `https://github.com/${meta.upstreamRepo}` };
  const readme = { label: "Rattle's README", url: upstreamFile("README.md") };
  const threatModel = { label: "Rattle's threat model", url: meta.threatModelUrl };

  const questions = [
    {
      question: "What is Rattle?",
      answer: `Rattle is a Rust-like, dependently typed programming language from Anthropic, released as a research preview in ${formatMonth(meta.releasedAt)}. Functions carry requires and ensures contracts written in AnTT, its proof assistant, and verified backends carry the proofs down to the x86-64 Linux executable. It is not the R package called rattle.`,
      sources: [repository],
      more: { label: "What Rattle is", path: "/rattle/what-is-rattle" },
    },
    {
      question: "What has been built with Rattle so far?",
      answer: `This ledger lists ${total} entries: ${written} programs written in Rattle by Anthropic, among them a verified compiler, zlib and a ray tracer; ${stack} parts of the proof stack beneath them, such as Mathlib in AnTT and Linux booting on the x86 model; and ${communityAll.toLocaleString("en")} community projects, ${communityCode === communityAll ? "all" : `${withCode} of them`} with code.`,
      sources: [repository],
      more: { label: "Best examples of real Rattle programs", path: "/rattle/examples" },
    },
    {
      question: "How does Made with Rattle differ from the awesome-rattle lists?",
      answer:
        "Made with Rattle (madewithrattle.com) is a searchable directory with a datasheet for each project. It is separate from builtwithrattle.com. The awesome-rattle lists on GitHub are collections of links chosen by different maintainers. To see the exact contract, open a datasheet: we quote it when we find one and mark the proof steps we have not checked.",
      sources: [{ label: "The zlib datasheet", url: "/p/zlib" }],
      more: { label: "Awesome Rattle lists compared", path: "/rattle/awesome-rattle" },
    },
    {
      question: "How far does a Rattle proof reach?",
      answer:
        "To the bytes that run. A contract becomes a proof obligation about the program's MIR, which has a formal semantics; the verified backends prove that the x86-64 executable keeps that meaning, and the executable runs on a formal model of x86 and Linux. Compiling the source to MIR is trusted, not proved, and the model's match with real processors is tested, not proved.",
      sources: [threatModel],
      more: { label: "What a proof guarantees", path: "/rattle/what-a-proof-guarantees" },
    },
    {
      question: "Can I use Rattle in production?",
      answer:
        "No. Anthropic calls Rattle a research preview: it is not maintained, not accepting contributions and not security audited, and its threat model lists known holes. It supports only x86-64 Linux without glibc.",
      sources: [readme, threatModel],
      more: { label: "How to install it to learn", path: "/rattle/install" },
    },
    {
      question: "Is Rattle free and open source?",
      answer: "Yes. Rattle's code is published on GitHub under the Apache License 2.0, except where a folder's own notice says otherwise.",
      sources: [readme, { label: "its licence", url: upstreamFile("LICENSE") }],
      more: { label: "Where to learn Rattle", path: "/rattle/learn" },
    },
    {
      question: "Is made with rattle official?",
      answer:
        "No. made with rattle is an unofficial ledger and is not affiliated with Anthropic. Every entry is read against its repository before it is listed, and the list is refreshed every day.",
      sources: [],
      more: { label: "All pages about the language", path: "/rattle" },
    },
  ];

  return (
    <LedgerFrame>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": `${MADE_URL}/#ledger`,
              url: `${MADE_URL}/`,
              name: "Rattle projects in one ledger, proved or not",
              isPartOf: { "@id": `${MADE_URL}/#website` },
              about: RATTLE_LANGUAGE,
              dateModified: homeChangedOn(meta.refreshedAt),
              mainEntity: {
                "@type": "ItemList",
                name: "The ledger by kind",
                numberOfItems: kinds.length,
                itemListElement: kinds.map(({ kind, name }, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  url: `${MADE_URL}/kind/${kind}`,
                  name,
                })),
              },
            },
            {
              "@type": "FAQPage",
              "@id": `${MADE_URL}/#questions`,
              mainEntity: questions.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            },
          ],
        }}
      />
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap hero__grid">
          <div className="hero__text">
            <h1 id="hero-title">Rattle projects in one ledger, proved or not.</h1>
            <p className="hero__lede">
              Rattle is Anthropic&apos;s research-preview language whose proofs reach the x86 machine code. This ledger
              lists the programs, proofs, tools and lessons we have found so far. {reachCounts[0]} of {total} entries reach
              the first step, a contract. Each datasheet says which steps hold, which the author does not claim and which
              we have not checked.
            </p>
            <div className="acts">
              <a className="btn btn--primary" href="#ledger">
                Open the ledger
              </a>
              <a className="btn" href={SHOW_URL}>
                Walk the exhibition
              </a>
            </div>
            <dl className="figs">
              <div>
                <dt>Entries</dt>
                <dd>{total}</dd>
              </div>
              <div>
                <dt>Written in Rattle</dt>
                <dd>{written}</dd>
              </div>
              <div>
                <dt>Community, with code</dt>
                <dd>{withCode}</dd>
              </div>
              <div>
                <dt>Stars upstream</dt>
                <dd>{meta.stars.toLocaleString("en")}</dd>
              </div>
            </dl>
            {latest && (
              <p className="refreshed">
                Weekly check, <time dateTime={latest.date}>{formatDate(latest.date)}</time>: {latest.count.toLocaleString("en")} listed community{" "}
                {latest.count === 1 ? "project had" : "projects had"} a push in the previous 24 hours.
              </p>
            )}
            <p className="refreshed">
              Catalogue refreshed {formatDate(meta.refreshedAt)} · Page updated{" "}
              <time dateTime={homeChangedOn(meta.refreshedAt)}>{formatDate(homeChangedOn(meta.refreshedAt))}</time>
            </p>
          </div>
          <nav className="hroute" aria-label="The four steps of the proof ladder">
            <p className="hroute__h">From a contract to the machine</p>
            <ol>
              {REACH_STEPS.map((step, index) => (
                <li key={step}>
                  <a href={`#reach-${step}`}>
                    <span className="hroute__dot" aria-hidden="true" />
                    <span className="hroute__name">{REACH_LABEL[step]}</span>
                    <span className="hroute__n">{reachCounts[index]}</span>
                    <span className="hroute__l">of {total} entries reach this step</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>

      <section id="ledger" className="sec ledger-section" aria-labelledby="ledger-title">
        <div className="wrap">
          <header className="head head--split">
            <h2 id="ledger-title">{total} entries, one datasheet each.</h2>
            <p className="lede">
              {quoted} of them quote a contract, verbatim from the project&apos;s source and with a link to the file it comes from.{" "}
              <Link href="/checked">Checked by us: proofs we ran ourselves</Link>
            </p>
          </header>
          <p className="not-for">
            Not for you if you work in Lean, not Rattle. Try <a href="https://reservoir.lean-lang.org/">Reservoir</a>, the
            registry for all Lean packages.
          </p>
          <nav className="bykind" aria-labelledby="kinds">
            <h3 id="kinds">Every entry as a plain list, by kind</h3>
            <ul className="kinds">
              {kinds.map(({ kind, name, count }) => (
                <li key={kind}>
                  <Link href={`/kind/${kind}`}>
                    {name} <b>{count.toLocaleString("en")}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Directory first={projects.slice(0, PAGE).map(ledgerEntry)} totals={totals} refreshedAt={meta.refreshedAt} />
        </div>
      </section>

      <section id="reach" className="sec reach" aria-labelledby="reach-title">
        <div className="wrap">
          <header className="head head--split">
            <h2 id="reach-title">Four steps from a contract to the machine.</h2>
            <p className="lede">
              Every datasheet carries the same ladder. A filled step holds for that project; the author does not
              claim that an open step is proved; a grey step has not been checked by this ledger yet.
            </p>
          </header>
          <ol className="boards">
            {REACH_STEPS.map((step, index) => {
              const held = projects.filter((entry) => entry.reach[step] === true);
              const notHeld = projects.filter((entry) => entry.reach[step] === false);

              return (
                <li key={step} id={`reach-${step}`} className="board">
                  <p className="board__no" aria-hidden="true">
                    {index + 1}
                  </p>
                  <h3>{REACH_LABEL[step]}</h3>
                  <p className="board__fig">
                    <span>{reachCounts[index]}</span> of {total} entries reach this step
                  </p>
                  <p className="board__text">{REACH_TEXT[step]}</p>
                  <p className="board__k">Holds here</p>
                  <ul className="board__names">
                    {held.slice(0, NAMES).map((entry) => (
                      <li key={entry.slug}>
                        <Link href={`/p/${entry.slug}`}>{entry.name}</Link>
                        {entry.reachNote && (step === "x86" || step === "model") ? " (in part)" : null}
                      </li>
                    ))}
                    {held.length > NAMES ? <li className="board__more">and {held.length - NAMES} more</li> : null}
                  </ul>
                  {notHeld.length > 0 ? (
                    <>
                      <p className="board__k">Not claimed by the author</p>
                      <ul className="board__names board__names--not">
                        {notHeld.slice(0, NAMES).map((entry) => (
                          <li key={entry.slug}>
                            <Link href={`/p/${entry.slug}`}>{entry.name}</Link>
                          </li>
                        ))}
                        {notHeld.length > NAMES ? <li className="board__more">and {notHeld.length - NAMES} more</li> : null}
                      </ul>
                    </>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section id="language" className="sec" aria-labelledby="language-title">
        <div className="wrap">
          <header className="head head--row">
            <div>
              <h2 id="language-title">New to Rattle? Read these first.</h2>
              <p className="lede">
                Short pages on the language, each written from the official documents and linked to them. Unofficial, like the
                rest of this site.
              </p>
            </div>
            <Link className="btn btn--primary" href="/rattle">
              All pages on Rattle
            </Link>
          </header>
          <ul className="kinds">
            {GUIDES.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/rattle/${guide.slug}`}>{guide.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="first-proof" className="sec" aria-labelledby="first-proof-title">
        <div className="wrap">
          <header className="head head--row">
            <div>
              <h2 id="first-proof-title">Your first proof in 14 days.</h2>
              <p className="lede">
                Paste the function that worries you, see the nearest proved example, and take one small step a day. Or
                start from one of these three.
              </p>
            </div>
            <Link className="btn btn--primary" href="/first-proof">
              Find your example
            </Link>
          </header>
          <StartingFunctions />
        </div>
      </section>

      <section className="sec onshow" aria-labelledby="onshow-title">
        <div className="wrap">
          <header className="head head--row">
            <h2 id="onshow-title">The best of the ledger, one exhibit per screen.</h2>
            <a className="btn" href={SHOW_URL}>
              Enter rattle.show
            </a>
          </header>
          <ol className="signs">
            {shows.map((entry) => (
              <li key={entry.slug}>
                <a className="sign" href={exhibitUrl(entry.slug)}>
                  <span className="sign__top">
                    <span className="sign__no">{String(entry.exhibit?.order ?? 0).padStart(2, "0")}</span>
                    <span className="sign__title">{entry.exhibit?.title}</span>
                  </span>
                  <span className="sign__fig">
                    {entry.exhibit?.number} <span className="sign__unit">{entry.exhibit?.numberLabel}</span>
                  </span>
                  <span className="sign__head">{entry.exhibit?.headline}</span>
                </a>
                <FigureSource entry={entry} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="questions" className="sec questions" aria-labelledby="questions-title">
        <div className="wrap questions__grid">
          <h2 id="questions-title">What people ask about Rattle.</h2>
          <div className="qs">
            {questions.map((item) => (
              <div key={item.question} className="q">
                <h3>{item.question}</h3>
                <div>
                  <p>{item.answer}</p>
                  <p className="q__more">
                    {item.sources.map((source, index) => (
                      <Fragment key={source.url}>
                        {index > 0 ? " and " : "Source: "}
                        <a href={source.url}>{source.label}</a>
                      </Fragment>
                    ))}
                    {item.sources.length > 0 ? ". " : null}Read on:{" "}
                    <Link href={item.more.path}>{item.more.label}</Link>.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="submit" className="sec submit" aria-labelledby="submit-title">
        <div className="wrap submit__grid">
          <div>
            <h2 id="submit-title">Made something with Rattle?</h2>
            <p className="lede">
              Write to us with the repository, the file that holds its main contract and what it proves. Every entry is
              read against its repository before it is listed, and the list is refreshed every day.
            </p>
            <p>
              Already listed? Your datasheet has a badge for your README, with the Markdown ready to copy.
            </p>
            <a
              className="btn btn--primary"
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("A project for made with rattle")}`}
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <ol className="steps" aria-label="What to send">
            <li>
              <span className="steps__n">1</span>
              <span>The GitHub repository and branch</span>
            </li>
            <li>
              <span className="steps__n">2</span>
              <span>The .rt file with its requires and ensures</span>
            </li>
            <li>
              <span className="steps__n">3</span>
              <span>How far the proof reaches: source, MIR, x86 bytes or the x86 model</span>
            </li>
          </ol>
        </div>
      </section>
    </LedgerFrame>
  );
}
