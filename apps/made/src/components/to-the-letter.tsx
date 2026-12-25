import type { AcceptedLoophole } from "@rattle/catalogue/types";

import { day } from "@/lib/day";

const STOPS = [12, 50, 88, 126];

/** A program that keeps the entry's quoted contract word for word, and what it does instead. */
export function ToTheLetter({ loophole }: { loophole: AcceptedLoophole }) {
  const { promise, result, leftOut, note, accepted } = loophole;

  return (
    <section aria-labelledby="to-the-letter">
      <h2 id="to-the-letter" className="entry__h">
        Kept to the letter
      </h2>
      <div className="letter">
        <div className="letter__words">
          <div>
            <p className="letter__k">The contract promises</p>
            <p className="letter__promise">{promise}</p>
          </div>
          <div>
            <p className="letter__k">Under a hostile program that keeps it</p>
            <p className="letter__result">{result}</p>
          </div>
          <p className="letter__left-out">{leftOut}</p>
        </div>
        <div className="letter__shaft">
          <p className="letter__kept">
            Promise
            <br />
            kept.
          </p>
          <svg className="letter__line" viewBox="0 0 24 138" aria-hidden="true" focusable="false">
            <line x1={12} y1={12} x2={12} y2={126} strokeWidth={4} />
            {STOPS.map((y) => (
              <circle key={y} cx={12} cy={y} r={8} stroke="none" />
            ))}
          </svg>
        </div>
      </div>
      <p>
        We wrote this program to test the words above, not the project. Rattle {accepted.rattle} checked its proof on{" "}
        {day(accepted.on)} and accepted it. {note}
      </p>
      <h3 className="letter__h">The hostile program</h3>
      <pre className="code">
        <code>{accepted.code}</code>
      </pre>
      <h3 className="letter__h">What it printed</h3>
      <pre className="term">
        <code>{accepted.output}</code>
      </pre>
    </section>
  );
}
