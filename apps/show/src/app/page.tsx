import { CONTACT_EMAIL, GROUPS, GROUP_LABEL, KINDS, KIND_LABEL, exhibits, type Entry } from "@rattle/catalogue";
import { checkedMachines } from "@rattle/catalogue/clock-2038";
import { MADE_URL, MARACA_CREDIT, MARACA_URL, SHOW_URL, datasheetUrl } from "@rattle/catalogue/sites";
import { PUBLISHER, PUBLISHER_URL, RATTLE_LANGUAGE } from "@rattle/catalogue/structured-data";

import { ClockExhibit } from "@/components/clock-exhibit";
import { JsonLd } from "@/components/json-ld";
import { day } from "@/components/page-parts";
import { MaracaStage } from "@/components/maraca-stage";
import { Credits, Ladder, Path, Work } from "@/components/parts";
import { ShowNav } from "@/components/show-nav";
import { catalogue } from "@/lib/catalogue";
import { homeChanged } from "@/lib/changed";
import {
  CLOCK,
  githubUrl,
  hangOf,
  leadFigure,
  machinesChecked,
  outputOf,
  provedWords,
  reachSentence,
  terminalLines,
  two,
  where,
} from "@/lib/exhibit";
import { READINGS } from "@/lib/readings";
import { ROOMS_CHECKED, roomOf } from "@/lib/rooms";

export const revalidate = false;

/**
 * Entries off show that keep a full label in each group; past it, a long group links to the directory's page for each kind,
 * which names every entry, so this page does not grow with the catalogue.
 */
const LABELLED = 60;

function Exhibit({ entry, count }: { entry: Entry; count: number }) {
  const exhibit = entry.exhibit!;
  const { hang, record, codePicture } = hangOf(entry);
  const figure = leadFigure(entry);
  const proved = provedWords(entry);
  // When the work already shows the figure at scale, the label repeats it small.
  const figureInWork = exhibit.media === "terminal" && terminalLines(entry).some((line) => outputOf(line.note));

  return (
    <section
      id={entry.slug}
      className={`ex ex--${hang} ex--rec-${record} ex--${exhibit.media}`}
      tabIndex={-1}
      aria-labelledby={`${entry.slug}-title`}
    >
      <div className="ex__in">
        <Work entry={entry} codePicture={codePicture} />
        <div className="lab">
          <div className="lab__head">
            <p className="lab__no" aria-hidden="true">
              {two(exhibit.order)}
            </p>
            <div>
              <h2 className="lab__h" id={`${entry.slug}-title`}>
                {exhibit.headline}
              </h2>
              <p className="lab__title">
                {exhibit.title}, exhibit {exhibit.order} of {count}
              </p>
            </div>
          </div>
          <div className="lab__body">
            {figure ? (
              <div>
                <p className={figureInWork ? "lab__val lab__val--small" : "lab__val"}>{figure.value}</p>
                <p className="lab__what">
                  {figure.label}.
                  {figure.source ? (
                    <>
                      {" "}
                      <a className="lab__src" href={figure.source}>
                        Source
                      </a>
                    </>
                  ) : null}
                </p>
              </div>
            ) : null}
            <p className="lab__cap">{exhibit.caption}</p>
          </div>
        </div>
        <div className="rec">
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
            {proved ? (
              <div>
                <dt>Proved</dt>
                <dd>{proved}</dd>
              </div>
            ) : null}
          </dl>
          <div>
            <p className="rec__k">How far the proof reaches</p>
            <Ladder entry={entry} />
          </div>
          {roomOf(entry.slug) ? (
            <a className="rec__sheet" href={`/exhibit/${entry.slug}`}>
              Read what is proved, and what is not
            </a>
          ) : null}
          <a className="rec__sheet" href={datasheetUrl(entry.slug)} data-testid={`datasheet-${entry.slug}`}>
            See its datasheet on madewithrattle.com
          </a>
        </div>
      </div>
    </section>
  );
}

export default async function Show() {
  const { projects, meta } = await catalogue();
  const shown = exhibits(projects);
  const count = shown.length + 1;
  const others = projects.filter((entry) => !entry.exhibit);
  const toMachineCode = shown.filter((entry) => entry.reach.x86 === true).length;
  const nothingProved = shown.filter((entry) => entry.proved.length === 0).length;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": `${SHOW_URL}/#exhibition`,
              url: `${SHOW_URL}/`,
              name: "Proofs, on show",
              isPartOf: { "@id": `${SHOW_URL}/#website` },
              about: RATTLE_LANGUAGE,
              dateModified: homeChanged(projects, meta.refreshedAt),
              primaryImageOfPage: {
                "@type": "ImageObject",
                contentUrl: `${SHOW_URL}/media/maraca-stage.jpg`,
                caption: "A maraca on a small plinth under a warm spotlight on a dark stage",
                creditText: MARACA_CREDIT,
                license: "https://creativecommons.org/licenses/by/4.0/",
                acquireLicensePage: MARACA_URL,
                creator: { "@id": PUBLISHER["@id"] },
                copyrightNotice: MARACA_CREDIT,
                width: 1600,
                height: 1000,
              },
              mainEntity: {
                "@type": "ItemList",
                numberOfItems: count,
                // An exhibit points at its own page; one without a page yet, and the clock, are found here.
                itemListElement: [
                  ...shown.map((entry, index) => ({
                    "@type": "ListItem",
                    position: index + 1,
                    url: roomOf(entry.slug) ? `${SHOW_URL}/exhibit/${entry.slug}` : `${SHOW_URL}/#${entry.slug}`,
                    name: entry.exhibit?.title ?? entry.name,
                  })),
                  { "@type": "ListItem", position: count, url: `${SHOW_URL}/#${CLOCK.slug}`, name: CLOCK.title },
                ],
              },
            },
          ],
        }}
      />
      <main className="show">
        <section id="opening" className="opening" data-stage="still" tabIndex={-1} aria-labelledby="opening-title">
          <picture>
            <source media="(max-width: 700px)" srcSet="/media/maraca-stage-800.jpg" />
            <img
              className="opening__still"
              src="/media/maraca-stage.jpg"
              alt="A maraca on a small plinth under a warm spotlight on a dark stage"
              width={1600}
              height={1000}
              fetchPriority="high"
              data-testid="opening-still"
            />
          </picture>
          <MaracaStage glb="/media/maraca.glb" />
          <p className="opening__now">Now showing, {count} exhibits</p>
          <div className="opening__copy">
            <h1 id="opening-title" className="opening__title">
              Proofs, on show.
            </h1>
            <p className="opening__lede">
              Programs and proofs made with Rattle, Anthropic&apos;s research-preview language. {toMachineCode} of the{" "}
              {shown.length} are proved down to the machine code. One exhibit per screen. Drag the maraca; scroll to enter.
            </p>
            <a className="opening__enter" href={shown[0] ? `#${shown[0].slug}` : "#closing"}>
              Enter the exhibition
            </a>
          </div>
          <p className="opening__credit">
            <a href={MARACA_URL}>Maraca by Polyfork</a>, CC BY 4.0, rendered with Baku.
          </p>
        </section>

        <div className="hang">
          <ShowNav
            items={[
              ...shown.map((entry) => ({ slug: entry.slug, order: entry.exhibit!.order, title: entry.exhibit!.title })),
              { slug: CLOCK.slug, order: count, title: CLOCK.title },
            ]}
          />
          {shown.map((entry) => (
            <Exhibit key={entry.slug} entry={entry} count={count} />
          ))}
          <ClockExhibit order={count} />
        </div>

        <section id="checklist" className="ck" tabIndex={-1} aria-labelledby="checklist-title">
          <div className="wrap">
            <h2 className="sec__h" id="checklist-title">
              The checklist
            </h2>
            <p className="ck__read">
              The works were read against their sources on <time dateTime={ROOMS_CHECKED}>{day(ROOMS_CHECKED)}</time> or later; each
              work&apos;s own page has its day. The ledger behind them was refreshed on{" "}
              <time dateTime={meta.refreshedAt}>{day(meta.refreshedAt.slice(0, 10))}</time>.
            </p>
            <table className="ck__t">
              <thead>
                <tr>
                  <th scope="col">No.</th>
                  <th scope="col">Work</th>
                  <th scope="col">Figure</th>
                  <th scope="col">How far the proof reaches</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((entry) => {
                  const figure = leadFigure(entry);

                  return (
                    <tr key={entry.slug}>
                      <td className="ck__n">{two(entry.exhibit!.order)}</td>
                      <th scope="row" className="ck__w">
                        <a href={`#${entry.slug}`}>{entry.exhibit!.title}</a>
                        <span className="ck__repo">
                          <Path text={where(entry)} />
                        </span>
                      </th>
                      <td className="ck__f">
                        <span className="ck__v">{figure?.value}</span>
                        <span className="ck__l">{figure?.label}</span>
                      </td>
                      <td className="ck__r">
                        <Ladder entry={entry} mini />
                        <span className="ck__rs">{reachSentence(entry)}</span>
                      </td>
                    </tr>
                  );
                })}
                <tr>
                  <td className="ck__n">{two(count)}</td>
                  <th scope="row" className="ck__w">
                    <a href={`#${CLOCK.slug}`}>{CLOCK.title}</a>
                  </th>
                  <td className="ck__f">
                    <span className="ck__v">{checkedMachines.length}</span>
                    <span className="ck__l">{machinesChecked(checkedMachines.length)} so far</span>
                  </td>
                  <td className="ck__r">
                    <span className="ck__rs">A failure, not a program. Its machines are counted as living, gone or silent.</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="questions" className="qa" tabIndex={-1} aria-labelledby="questions-title">
          <div className="wrap">
            <h2 className="sec__h" id="questions-title">
              Questions from the door
            </h2>
            <div className="qa__l">
              <div>
                <h3>What is rattle.show?</h3>
                <p>
                  rattle.show is an online exhibition of programs and proofs made with{" "}
                  <a href={`https://github.com/${meta.upstreamRepo}`}>the Rattle language</a>. It hangs {shown.length} works, one
                  per screen, and one famous failure. On our record, the proof reaches the x86 machine code in {toMachineCode} of the
                  works, and {nothingProved} are not programs with a proved contract. Each work has a page on what is proved and what is not. The
                  full record of every project is at <a href={MADE_URL}>madewithrattle.com</a>.
                </p>
              </div>
              <div>
                <h3>What is Rattle?</h3>
                <p>
                  Rattle is a programming language from Anthropic, much like Rust, in which a program carries a proof of what it
                  promises. The proof reaches the x86 machine code. It is a research preview.{" "}
                  <a href={`https://github.com/${meta.upstreamRepo}`}>Its repository</a> has the source, and{" "}
                  <a href={`${MADE_URL}/rattle`}>our pages on the language</a> explain it.
                </p>
              </div>
              <div>
                <h3>What are the best programs written in Rattle?</h3>
                <p>
                  Three programs to see first are <a href="/exhibit/zlib">zlib</a>, which decompresses files at high speed,{" "}
                  <a href="/exhibit/ray-tracer">a ray tracer</a> proved from the physics of light, and{" "}
                  <a href="/exhibit/exprc">a verified compiler</a>. All three come from{" "}
                  <a href={`https://github.com/${meta.upstreamRepo}/tree/main/rattle/examples`}>Rattle&apos;s own examples</a>.
                  From the community, try <a href="/exhibit/unbeatable">the game you cannot win</a>.
                </p>
              </div>
              <div>
                <h3>How does a proof reach the machine code?</h3>
                <p>
                  In two steps: a contract is proved about the compiler&apos;s own form of the program, MIR, and the backend is
                  proved to turn that into x86 code that behaves the same. <a href="/machine-code">Follow one function down</a> to
                  its instructions, or read <a href={meta.threatModelUrl}>the threat model</a> for what is trusted.
                </p>
              </div>
              <div>
                <h3>Is this site official?</h3>
                <p>
                  No. rattle.show is unofficial and not affiliated with Anthropic. It is made by{" "}
                  <a href={PUBLISHER_URL}>Raijuna</a>, an independent studio. The official source is{" "}
                  <a href={`https://github.com/${meta.upstreamRepo}`}>the {meta.upstreamRepo} repository</a>.
                </p>
              </div>
              <div>
                <h3>What else do visitors ask?</h3>
                <ul className="qa__more">
                  {READINGS.map((reading) => (
                    <li key={reading.slug}>
                      <a href={`/${reading.slug}`}>{reading.heading}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section id="also" className="al" tabIndex={-1} aria-labelledby="also-title">
          <div className="wrap">
            <div className="al__top">
              <h2 className="sec__h" id="also-title">
                Also in the ledger
              </h2>
              <p className="al__lede">
                The other {others.length.toLocaleString("en")} entries are not on show. Each has its datasheet at madewithrattle.com.
              </p>
            </div>
            {GROUPS.map((group) => {
              const all = others.filter((entry) => entry.group === group);

              if (!all.length) return null;
              const labelled = new Set(all.toSorted((a, b) => b.stars - a.stars).slice(0, LABELLED).map((entry) => entry.slug));
              const items = all.filter((entry) => labelled.has(entry.slug));
              const rest = all.filter((entry) => !labelled.has(entry.slug));

              return (
                <div key={group} className="al__g">
                  <h3 className="al__gh">
                    {GROUP_LABEL[group]}
                    <span className="al__gn">{all.length.toLocaleString("en")}</span>
                  </h3>
                  <ul className="al__l">
                    {items.map((entry) => (
                      <li key={entry.slug} className="al__i">
                        <a className="al__name" href={datasheetUrl(entry.slug)}>
                          {entry.name}
                        </a>
                        <p className="al__kind">
                          {KIND_LABEL[entry.kind]}, <Path text={where(entry)} />
                        </p>
                        <p className="al__sum">{entry.summary}</p>
                        {entry.status === "name-only" ? <p className="al__status">Name only: no code yet.</p> : null}
                        <div className="al__reach">
                          <Ladder entry={entry} mini />
                          <span className="al__rs">{reachSentence(entry)}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {rest.length > 0 ? (
                    <div className="al__rest">
                      <p>The {labelled.size} with the most stars are above. The rest are listed by kind at madewithrattle.com:</p>
                      {KINDS.map((kind) => {
                        const hidden = rest.filter((entry) => entry.kind === kind).length;

                        return hidden > 0 ? (
                          <div key={kind}>
                            <a href={`${MADE_URL}/kind/${kind}`}>{KIND_LABEL[kind]}</a> <span className="al__gn">{hidden}</span>
                          </div>
                        ) : null;
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section id="closing" className="closing" tabIndex={-1} aria-labelledby="closing-title">
          <div className="wrap closing__in">
            <h2 id="closing-title" className="closing__title">
              Made something with Rattle?
            </h2>
            <p className="closing__lede">
              Send the repository and its main contract. The best work joins the show; the ledger lists the rest, proved or
              not.
            </p>
            <a
              className="closing__email"
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("An exhibit for rattle.show")}`}
            >
              {CONTACT_EMAIL}
            </a>
            <p>
              <a className="closing__ledger" href={MADE_URL}>
                Every project, in the ledger at madewithrattle.com
              </a>
            </p>
            <p className="closing__not-for">
              Not for you if you want to write a proof yourself. Try the{" "}
              <a href="https://adam.math.hhu.de/g/leanprover-community/nng4">Natural Number Game</a>, which teaches Lean
              proofs in your browser.
            </p>
          </div>
          <Credits meta={meta} />
        </section>
      </main>
    </>
  );
}
