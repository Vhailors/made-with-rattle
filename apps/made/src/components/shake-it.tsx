"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { allowMotion, watchShake } from "@/lib/shake-motion";
import { STEP_SECONDS, openAudio, sound } from "@/lib/shake-sound";

import { STATE_LABEL, type StopState } from "./line-track";

type Step = { label: string; state: StopState };

type Motion = "unasked" | "ready" | "refused" | "none";

const SOUND_NAME: Record<StopState, string> = { proved: "Silence", not: "Rattle", unchecked: "Thud" };

const STATES: StopState[] = ["proved", "not", "unchecked"];

const NEXT: Record<Motion, string> = {
  unasked: "Press to hear the four steps in order. On a phone, shake it to hear them again.",
  ready: "Shake your phone to hear it again.",
  refused: "Motion access is off, so press the button to hear it again.",
  none: "Press to hear it again.",
};

function heard(steps: Step[]) {
  if (steps.every((step) => step.state === "proved")) return "Silence. All four steps hold.";

  return STATES.flatMap((state) => {
    const labels = steps.flatMap((step) => (step.state === state ? [step.label] : []));

    return labels.length > 0 ? [`${SOUND_NAME[state]}: ${labels.join(", ")}.`] : [];
  }).join(" ");
}

// Where each step's seed or weight rests on the curved floor of the gourd.
const RESTS = [
  { x: 58, y: 116 },
  { x: 86, y: 129 },
  { x: 114, y: 129 },
  { x: 142, y: 116 },
];

function Gourd({ steps, playing }: { steps: Step[]; playing: number | null }) {
  return (
    <svg className="shake__gourd" viewBox="0 0 200 270" aria-hidden="true" focusable="false">
      <path className="shake__wood" d="M86 176h28l-4 34 8 38q0 14-18 14t-18-14l8-38z" />
      <circle className="shake__wood" cx={100} cy={92} r={86} />
      <path className="shake__band" d="M26 58h148M26 126h148" />
      <ellipse className="shake__inside" cx={100} cy={92} rx={64} ry={56} />
      {steps.map((step, index) => {
        const { x, y } = RESTS[index]!;
        const on = playing === index ? " is-on" : "";

        if (step.state === "proved") return null;

        return (
          <g key={step.label} transform={`translate(${x} ${y})`}>
            {step.state === "not" ? (
              <ellipse className={`shake__seed${on}`} rx={9} ry={13} />
            ) : (
              <rect className={`shake__weight${on}`} x={-10} y={-8} width={20} height={16} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Plays a datasheet's four proof steps in order: silence, rattle or thud. The rows it wraps light up in step. */
export function ShakeIt({ steps, children }: { steps: Step[]; children: ReactNode }) {
  const [playing, setPlaying] = useState<number | null>(null);
  const [played, setPlayed] = useState(false);
  const [motion, setMotion] = useState<Motion>("unasked");
  const audio = useRef<AudioContext | null>(null);
  const timers = useRef<number[]>([]);
  const busy = useRef(false);
  const stopWatching = useRef<(() => void) | null>(null);

  useEffect(
    () => () => {
      stopWatching.current?.();
      timers.current.forEach((timer) => window.clearTimeout(timer));
      void audio.current?.close();
    },
    [],
  );

  async function wake() {
    audio.current ??= openAudio();
    // A call or a locked screen suspends the context, so every play wakes it again.
    await audio.current.resume();

    return audio.current;
  }

  async function play() {
    if (busy.current) return;
    busy.current = true;
    // After an interruption the browser can refuse to wake without a tap; the next press then plays.
    const context = await wake().catch(() => null);

    if (!context) {
      busy.current = false;

      return;
    }

    const start = context.currentTime + 0.05;

    steps.forEach((step, index) => sound(context, step.state, start + index * STEP_SECONDS));
    timers.current = steps.map((_, index) =>
      window.setTimeout(() => setPlaying(index), 50 + index * STEP_SECONDS * 1000),
    );
    timers.current.push(
      window.setTimeout(() => {
        setPlaying(null);
        setPlayed(true);
        busy.current = false;
      }, 50 + steps.length * STEP_SECONDS * 1000),
    );
  }

  async function press() {
    if (!stopWatching.current) {
      // Both need this tap itself, so the sound wakes before the wait for motion access.
      void wake();
      stopWatching.current = () => {};

      if (await allowMotion()) {
        setMotion("none");
        stopWatching.current = watchShake(
          () => setMotion("ready"),
          () => void play(),
        );
      } else {
        setMotion("refused");
      }
    }

    await play();
  }

  async function example(state: StopState) {
    if (busy.current) return;
    const context = await wake();

    sound(context, state, context.currentTime + 0.05);
  }

  return (
    <div className="shake" data-step={playing ?? undefined} data-testid="shake">
      {children}
      <div className="shake__panel">
        <Gourd steps={steps} playing={playing} />
        <div className="shake__controls">
          <button type="button" className="btn btn--primary btn--small" onClick={() => void press()}>
            Shake it
          </button>
          <p className="shake__say" role="status">
            {played ? <strong>{heard(steps)} </strong> : null}
            {NEXT[motion]}
          </p>
        </div>
      </div>
      <ul className="shake__key" aria-label="What each sound means">
        {STATES.map((state) => (
          <li key={state}>
            <strong>{SOUND_NAME[state]}</strong>
            <span>{STATE_LABEL[state]}</span>
            {state === "proved" ? null : (
              <button type="button" onClick={() => void example(state)} aria-label={`Play the ${SOUND_NAME[state].toLowerCase()}`}>
                Play
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
