"use client";

import { useEffect, useRef } from "react";

import { CopyButton } from "@/components/copy-button";
import { entryMail } from "@/lib/entry-mail";
import type { Day, ProofPath } from "@/lib/first-proof";
import { keep, readKept, useKept } from "@/lib/kept";

type Props = { slug: string; name: string; sourceName: string; days: readonly Day[]; promise: ProofPath["promise"] };

const SHELL_LABEL: Record<Day["shell"], string> = { terminal: "Run in your terminal", toolchain: "Run in the toolchain's shell from Day 2" };

const DAY_MS = 86_400_000;

// Fewer words than this is a title, not something that can be true or false.
const PROMISE_WORDS = 5;

const isPromise = (text: string) => text.trim().split(/\s+/).filter(Boolean).length >= PROMISE_WORDS;

const daysDone = (kept: string) => new Set(kept.split(",").filter(Boolean).map(Number));

const shortDate = (time: number) => new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function FourteenDays({ slug, name, sourceName, days, promise }: Props) {
  const keys = { promise: `first-proof:${slug}:promise`, done: `first-proof:${slug}:done`, started: `first-proof:${slug}:started` };
  const sentence = useKept(keys.promise);
  const done = daysDone(useKept(keys.done));
  const started = Number(useKept(keys.started));
  const ready = isPromise(sentence);
  const next = days.findIndex((_, index) => !done.has(index + 1));
  const list = useRef<HTMLOListElement>(null);

  // A returning visitor lands on their next day. Only on arrival: a day that closed itself
  // when it was ticked would take the button, and the keyboard focus on it, away.
  useEffect(() => {
    const kept = daysDone(readKept(keys.done));
    const first = days.findIndex((_, index) => !kept.has(index + 1));

    if (first > 0) {
      list.current?.querySelectorAll("details").forEach((day, index) => {
        day.open = index === first;
      });
    }
  }, [days, keys.done]);

  const toggle = (day: number) => {
    const after = new Set(done);

    if (!after.delete(day)) after.add(day);

    if (!started) keep(keys.started, String(Date.now()));

    keep(keys.done, [...after].sort((a, b) => a - b).join(","));
  };

  return (
    <div className="entry__grid days-grid">
      <ol className="days" ref={list}>
        {days.map((day, index) => {
          const number = index + 1;
          const isDone = done.has(number);

          return (
            <li key={day.title} className={isDone ? "day is-done" : "day"}>
              <details open={index === 0}>
                <summary>
                  <span className="day__n" aria-hidden="true">
                    {number}
                  </span>
                  <span className="day__t">
                    <span className="sr-only">Day {number}: </span>
                    {day.title}
                  </span>
                  {isDone ? <span className="day__s">Done</span> : null}
                </summary>
                <div className="day__body">
                  <p>{day.text}</p>
                  {index === 0 ? (
                    <>
                      <dl className="weak">
                        <div>
                          <dt>Too weak</dt>
                          <dd>
                            “{promise.weak}” {promise.why}
                          </dd>
                        </div>
                        <div>
                          <dt>Says enough</dt>
                          <dd>“{promise.strong}”</dd>
                        </div>
                      </dl>
                      <label className="day__k" htmlFor="promise">
                        Your sentence
                      </label>
                      <textarea
                        id="promise"
                        className="promise"
                        rows={3}
                        value={sentence}
                        onChange={(event) => keep(keys.promise, event.target.value)}
                      />
                    </>
                  ) : null}
                  {day.recall && ready ? (
                    <figure className="quote recall">
                      <blockquote>{sentence}</blockquote>
                      <figcaption>Your sentence from Day 1</figcaption>
                    </figure>
                  ) : null}
                  <p className="day__k">Open</p>
                  <p className="day__file">{day.open.url ? <a href={day.open.url}>{day.open.file}</a> : <code>{day.open.file}</code>}</p>
                  <p className="day__k">{SHELL_LABEL[day.shell]}</p>
                  <div className="run">
                    <pre>
                      <code>{day.run}</code>
                    </pre>
                    <CopyButton text={day.run} />
                  </div>
                  {day.hint ? <p className="day__hint">{day.hint}</p> : null}
                  <p className="day__k">Done when</p>
                  <p>{day.done}</p>
                  <div className="acts">
                    {number === days.length ? (
                      <a className="btn btn--primary" href={entryMail({ name, sourceName }, sentence)}>
                        Send your entry
                      </a>
                    ) : null}
                    <button type="button" className="btn" disabled={!ready} aria-pressed={isDone} onClick={() => toggle(number)}>
                      {isDone ? `Day ${number} is done. Undo` : `Mark day ${number} done`}
                    </button>
                  </div>
                  {ready ? null : (
                    <p className="day__hint">
                      {index === 0 ? "Write your sentence first. It is the whole of Day 1." : "Your Day 1 sentence comes first. Without it, you may prove the wrong thing."}
                    </p>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ol>

      <aside className="datasheet" aria-labelledby="progress-h">
        <h2 id="progress-h" className="datasheet__h">
          Your 14 days
        </h2>
        <div className="datasheet__body">
          <p className="days__fig" data-testid="days-done">
            <span>{done.size}</span> of {days.length} days done
          </p>
          <p className="day__k">Next</p>
          <p>{next < 0 ? "Nothing. All 14 are done." : `Day ${next + 1}: ${days[next]?.title}`}</p>
          <p className="day__k">Your sentence</p>
          <p className={ready ? undefined : "is-none"}>{ready ? sentence : "Not written yet."}</p>
          {started ? (
            <>
              <p className="day__k">Dates</p>
              <p>
                Started {shortDate(started)}. A day at a time, Day 14 is {shortDate(started + (days.length - 1) * DAY_MS)}. A missed
                day costs nothing.
              </p>
            </>
          ) : null}
          <p className="day__hint">Kept in this browser only.</p>
        </div>
      </aside>
    </div>
  );
}
