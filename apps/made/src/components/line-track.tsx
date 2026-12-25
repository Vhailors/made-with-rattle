import { REACH_LABEL, REACH_STEPS, type Entry, type ReachStep } from "@rattle/catalogue/types";

export type StopState = "proved" | "not" | "unchecked";

export const STATE_LABEL: Record<StopState, string> = {
  proved: "holds",
  not: "not claimed by the author",
  unchecked: "not checked yet",
};

export const stopState = (entry: Pick<Entry, "reach">, step: ReachStep): StopState => {
  const value = entry.reach[step];

  return value === true ? "proved" : value === false ? "not" : "unchecked";
};

export const reachWords = (entry: Pick<Entry, "reach" | "reachNote">) =>
  REACH_STEPS.map((step) => `${REACH_LABEL[step]} ${STATE_LABEL[stopState(entry, step)]}`).join(", ") +
  (entry.reachNote ? `. ${entry.reachNote.replace(/\.$/, "")}` : "");

type Segment = "hold" | "not" | "unk";

// The track is solid only between two steps that both hold; a step the author does
// not claim breaks it, and anything unchecked leaves it dotted.
function segment(a: StopState, b: StopState): Segment {
  if (a === "proved" && b === "proved") return "hold";

  if (a === "not" || b === "not") return "not";

  return "unk";
}

function Stop({ state, x, y }: { state: StopState; x: number; y: number }) {
  if (state === "proved") return <circle className="s-hold" cx={x} cy={y} r={8.5} />;

  if (state === "not") {
    const arm = 10.5 * 0.72;

    return (
      <>
        <circle className="s-not" cx={x} cy={y} r={7} />
        <line className="s-bar" x1={x - arm} y1={y + arm} x2={x + arm} y2={y - arm} />
      </>
    );
  }

  return <circle className="s-unk" cx={x} cy={y} r={4.5} />;
}

const TRACK_W = 320;

// The station rules run past the view box so they fill a row taller than the
// track; the row clips them.
const TRACK_H = 48;

/** One entry's line across the four stations, with stops at 1/8, 3/8, 5/8 and 7/8 of the width. */
export function TrackSvg({ entry }: { entry: Pick<Entry, "reach"> }) {
  const xs = REACH_STEPS.map((_, index) => (TRACK_W / 8) * (2 * index + 1));
  const y = TRACK_H / 2;
  const states = REACH_STEPS.map((step) => stopState(entry, step));

  return (
    <svg className="track" viewBox={`0 0 ${TRACK_W} ${TRACK_H}`} aria-hidden="true" focusable="false">
      {xs.map((x) => (
        <line key={`g${x}`} className="g" x1={x} y1={-200} x2={x} y2={TRACK_H + 200} />
      ))}
      {xs.slice(0, -1).map((x, index) => (
        <line
          key={`t${x}`}
          className={`t-${segment(states[index]!, states[index + 1]!)}`}
          x1={x}
          y1={y}
          x2={xs[index + 1]}
          y2={y}
        />
      ))}
      {states.map((state, index) => (
        <Stop key={REACH_STEPS[index]} state={state} x={xs[index]!} y={y} />
      ))}
    </svg>
  );
}

export function LegendGlyph({ state }: { state: StopState }) {
  const kind = state === "proved" ? "hold" : state === "not" ? "not" : "unk";

  return (
    <svg className="glyph" viewBox="0 0 40 24" width={40} height={24} aria-hidden="true" focusable="false">
      <line className={`t-${kind}`} x1={2} y1={12} x2={38} y2={12} />
      <Stop state={state} x={20} y={12} />
    </svg>
  );
}

/** The datasheet's vertical route: one row per step, with its state in words. */
export function RouteRows({ entry }: { entry: Pick<Entry, "reach"> }) {
  const states = REACH_STEPS.map((step) => stopState(entry, step));

  return (
    <ol className="route" aria-label="How far the proof reaches">
      {REACH_STEPS.map((step, index) => {
        const state = states[index]!;
        const up = index > 0 ? segment(states[index - 1]!, state) : null;
        const down = index < REACH_STEPS.length - 1 ? segment(state, states[index + 1]!) : null;

        return (
          <li key={step} className={`route__row is-${state}`}>
            <svg className="glyph" viewBox="0 0 28 44" width={28} height={44} aria-hidden="true" focusable="false">
              {up ? <line className={`t-${up}`} x1={14} y1={0} x2={14} y2={22} /> : null}
              {down ? <line className={`t-${down}`} x1={14} y1={22} x2={14} y2={44} /> : null}
              <Stop state={state} x={14} y={22} />
            </svg>
            <span className="route__name">{REACH_LABEL[step]}</span>
            <span className="route__state">
              {STATE_LABEL[state].charAt(0).toUpperCase() + STATE_LABEL[state].slice(1)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** The figure an entry leads with: its exhibit's number, else its first number. */
export function leadFigure(entry: Pick<Entry, "exhibit" | "numbers">) {
  const exhibit = entry.exhibit;

  if (exhibit) {
    const match = entry.numbers.find((n) => n.value === exhibit.number) ?? entry.numbers[0];

    return { value: exhibit.number, label: exhibit.numberLabel, source: match?.source ?? null };
  }

  const first = entry.numbers[0];

  return first ? { value: first.value, label: first.label, source: first.source } : null;
}
