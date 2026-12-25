import { REACH_LABEL, REACH_STEPS, type Entry } from "@rattle/catalogue";
import { MARACA_CREDIT, MARACA_URL } from "@rattle/catalogue/sites";
import { PUBLISHER_URL, SELLER_URL } from "@rattle/catalogue/structured-data";

import { TypedTerminal } from "@/components/typed-terminal";
import { STATE_LABEL, contractClauses, contractSignature, outputOf, runOf, smallPicture, stepState, terminalLines, where } from "@/lib/exhibit";

/** A path or repository name that may wrap only after a slash. */
export function Path({ text }: { text: string }) {
  const parts = text.split("/");

  return (
    <>
      {parts.map((part, index) => (
        <span key={index}>
          {part}
          {index < parts.length - 1 ? (
            <>
              /<wbr />
            </>
          ) : null}
        </span>
      ))}
    </>
  );
}

export function Ladder({ entry, mini = false }: { entry: Entry; mini?: boolean }) {
  return (
    <ol className={mini ? "lad lad--mini" : "lad"} aria-label="How far the proof reaches">
      {REACH_STEPS.map((step) => {
        const state = stepState(entry, step);

        return (
          <li key={step} className={`lad__s lad__s--${state}`}>
            {mini ? (
              <span className="lad__k">
                {REACH_LABEL[step]}: {STATE_LABEL[state]}
              </span>
            ) : (
              <>
                <span className="lad__k">{REACH_LABEL[step]}</span>
                <span className="lad__v">{STATE_LABEL[state]}</span>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function Credit({ entry }: { entry: Entry }) {
  return (
    <figcaption className="work__cap">
      <span className="work__path">
        <Path text={where(entry)} />,
      </span>{" "}
      <span className="work__credit">{entry.license}.</span>
    </figcaption>
  );
}

/**
 * The work itself: a picture, the transcript set as wall text, or the contract.
 * On its own page the work leads, so its picture is fetched first; on the home
 * page every work hangs below the opening and waits for the visitor.
 */
export function Work({ entry, codePicture, lead = false }: { entry: Entry; codePicture: boolean; lead?: boolean }) {
  const exhibit = entry.exhibit!;
  const lines = terminalLines(entry);

  if ((exhibit.media === "picture" || exhibit.media === "plot") && exhibit.picture) {
    const picture = entry.pictures.find((item) => item.file === exhibit.picture && item.src);

    if (picture?.src) {
      const kind = exhibit.media === "plot" ? "plot" : codePicture ? "code" : "picture";
      const small = smallPicture(picture.src);

      return (
        <figure className={`work work--${kind}`}>
          <div className="work__frame">
            <img
              className="work__img"
              src={picture.src}
              srcSet={small && picture.width ? `${small} 960w, ${picture.src} ${picture.width}w` : undefined}
              sizes={small ? "(max-width: 700px) 100vw, 1400px" : undefined}
              alt={picture.caption}
              width={picture.width ?? undefined}
              height={picture.height ?? undefined}
              loading={lead ? "eager" : "lazy"}
              fetchPriority={lead ? "high" : undefined}
            />
          </div>
          <figcaption className="work__cap">
            <span>{picture.caption}</span> <span className="work__credit">From {picture.credit}.</span>
          </figcaption>
        </figure>
      );
    }
  }

  if (exhibit.media === "terminal" && lines.length) {
    const runs = lines.map((line) => runOf(line.note));

    if (runs.every(Boolean)) {
      return (
        <figure className="work work--runs">
          <table className="runs">
            <caption className="vh">The {lines.length} programs, the time each run takes and the command that starts it</caption>
            <thead>
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Program</th>
                <th scope="col">Command</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => (
                <tr key={line.command}>
                  <td className="runs__t">{runs[index]!.time}</td>
                  <th scope="row" className="runs__w">
                    {runs[index]!.what}
                  </th>
                  <td className="runs__c">{line.command}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Credit entry={entry} />
        </figure>
      );
    }

    if (lines.every((line) => line.note && !outputOf(line.note))) {
      return (
        <figure className="work work--cmds">
          <ul className="cmds">
            {lines.map((line) => (
              <li key={line.command}>
                <code className="cmds__c">{line.command}</code>
                <span className="cmds__n">{line.note[0]!.toUpperCase() + line.note.slice(1)}</span>
              </li>
            ))}
          </ul>
          <Credit entry={entry} />
        </figure>
      );
    }

    const output = lines.map((line) => outputOf(line.note)).findLast(Boolean) ?? null;

    return (
      <figure className="work work--term">
        <TypedTerminal lines={lines.map((line) => (outputOf(line.note) ? { ...line, note: "" } : line))} />
        {output ? (
          <p className="term__out" aria-label={`The program prints ${output}`}>
            {output}
          </p>
        ) : null}
        <Credit entry={entry} />
      </figure>
    );
  }

  if (exhibit.media === "contract" && entry.contract) {
    const lineSpan = /#L(\d+)-L(\d+)$/.exec(entry.contract.url);

    return (
      <figure className="work work--contract">
        <code className="clause__sig">{contractSignature(entry)}</code>
        {contractClauses(entry).map((clause) => {
          const [, word = "", rest = clause] = /^(requires|ensures)(.*)$/s.exec(clause) ?? [];

          return (
            <p key={clause} className="clause">
              <b>{word}</b>
              {rest}
            </p>
          );
        })}
        <figcaption className="work__cap">
          <a className="work__path" href={entry.contract.url}>
            {entry.contract.file}
            {lineSpan ? `, lines ${lineSpan[1]} to ${lineSpan[2]}` : ""}
          </a>
          , <span className="work__credit">{entry.license}.</span>
        </figcaption>
      </figure>
    );
  }

  return null;
}

/** The credits and the warning at the foot of every page. */
export function Credits({ meta }: { meta: { upstreamRepo: string; threatModelUrl: string } }) {
  return (
    <footer className="wrap credits">
      <p>
        <a href={MARACA_URL}>{MARACA_CREDIT}</a>. Opening render made with Baku. Halftone floor after ThreeUI&apos;s
        Amber Halftone (MIT). Exhibit pictures from {meta.upstreamRepo}, Apache-2.0, and from each community
        repository.
      </p>
      <p>
        Unofficial, not affiliated with Anthropic. Rattle is a research preview: not maintained, not accepting
        contributions and not security audited. Read its <a href={meta.threatModelUrl}>threat model</a> before
        trusting a proof.
      </p>
      <p>
        Made by <a href={PUBLISHER_URL}>Raijuna</a>. <a href={SELLER_URL}>Seller details</a>. <a href="/privacy">Privacy</a>
      </p>
    </footer>
  );
}
