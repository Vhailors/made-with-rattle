"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { nearestPath, type Nearest } from "@/lib/nearest-path";

type Example = { slug: string; name: string; sourceName: string; sourceFunction: string };

const EXAMPLES_SHOWN = [
  { label: "Try a rate limiter", text: "Counts requests from one address and refuses when there are more than 100 in a row." },
  { label: "Try a header reader", text: "Skip the blank space, then read a header name from the text up to the colon." },
  { label: "Try a job queue", text: "A queue of jobs with a maximum size. When it is full, drop the oldest and push the new one." },
];

function Answer({ nearest, examples }: { nearest: Nearest; examples: readonly Example[] }) {
  const counter = examples[0];

  if (nearest.kind === "none") {
    return (
      <>
        <h2 className="nearest__h">None of the three is close.</h2>
        <p>
          This first version knows a counter, a parser and a bounded buffer. If your function has a loop, describe that
          loop in a sentence and try again. {counter ? <>Or start with <Link href={`/first-proof/${counter.slug}`}>the counter</Link>, the shortest of the three.</> : null}
        </p>
      </>
    );
  }

  const example = examples.find((item) => item.slug === nearest.best.slug);
  const other = examples.find((item) => item.slug === nearest.alsoClose);

  if (!example) return null;

  return (
    <>
      <h2 className="nearest__h">
        Nearest: {example.name.toLowerCase()}, from {example.sourceName}.
      </h2>
      <table className="shares">
        <caption>What {example.sourceFunction} shares with yours</caption>
        <thead>
          <tr>
            <th scope="col">Your words</th>
            <th scope="col">The proved example</th>
          </tr>
        </thead>
        <tbody>
          {nearest.best.shared.map((share) => (
            <tr key={share.theirs}>
              <td>
                {share.yours.map((word) => (
                  <code key={word}>{word}</code>
                ))}
              </td>
              <td>{share.theirs}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="acts">
        <Link className="btn btn--primary" href={`/first-proof/${example.slug}`}>
          Start the 14 days
        </Link>
        {other ? (
          <Link className="btn" href={`/first-proof/${other.slug}`}>
            Also close: {other.name.toLowerCase()}
          </Link>
        ) : null}
      </div>
    </>
  );
}

export function NearestExample({ examples }: { examples: readonly Example[] }) {
  const [text, setText] = useState("");
  const [nearest, setNearest] = useState<Nearest | null>(null);
  const [empty, setEmpty] = useState(false);

  const find = (words: string) => {
    const blank = words.trim() === "";

    setEmpty(blank);
    setNearest(blank ? null : nearestPath(words));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    find(text);
  };

  return (
    <div className="nearest">
      <form className="paste" onSubmit={submit}>
        <label className="paste__k" htmlFor="your-function">
          Paste a function, or describe it in a sentence
        </label>
        <textarea
          id="your-function"
          className="paste__text"
          rows={8}
          value={text}
          spellCheck={false}
          aria-describedby="paste-note"
          onChange={(event) => setText(event.target.value)}
        />
        <div className="paste__foot">
          <button type="submit" className="btn btn--primary">
            Find the nearest example
          </button>
          <p id="paste-note">Your text stays in this tab. The page compares words; it does not read the code.</p>
        </div>
      </form>
      <div className="nearest__out" role="status">
        {empty ? <p>Paste a function first, or say in a sentence what it does.</p> : null}
        {nearest ? <Answer nearest={nearest} examples={examples} /> : null}
        {!empty && !nearest ? (
          <>
            <h2 className="nearest__h">No function at hand?</h2>
            <ul className="tries">
              {EXAMPLES_SHOWN.map((example) => (
                <li key={example.label}>
                  <button
                    type="button"
                    className="btn btn--small"
                    onClick={() => {
                      setText(example.text);
                      find(example.text);
                    }}
                  >
                    {example.label}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}
