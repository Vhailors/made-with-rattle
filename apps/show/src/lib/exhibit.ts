import { PROVED_LABEL, REACH_LABEL, REACH_STEPS, type Entry, type ReachStep } from "@rattle/catalogue";

export type StepState = "proved" | "not" | "unchecked";

export const STATE_LABEL: Record<StepState, string> = {
  proved: "holds",
  not: "not claimed by the author",
  unchecked: "not checked yet",
};

export const stepState = (entry: Entry, step: ReachStep): StepState => {
  const value = entry.reach[step];

  return value === true ? "proved" : value === false ? "not" : "unchecked";
};

/** How far the proof reaches, in words built from the four step states. */
export function reachSentence(entry: Entry): string {
  const parts: string[] = [];

  for (const [state, words] of [
    ["proved", "Holds"],
    ["not", "Not claimed by the author"],
    ["unchecked", "Not checked yet"],
  ] as const) {
    const steps = REACH_STEPS.filter((step) => stepState(entry, step) === state).map((step) => REACH_LABEL[step]);

    if (steps.length) parts.push(`${words}: ${steps.length === REACH_STEPS.length ? "every step" : steps.join(", ")}.`);
  }

  return parts.join(" ");
}

export function provedWords(entry: Entry): string {
  const words = entry.proved.map((item) => PROVED_LABEL[item].toLowerCase()).join(", ");

  return words ? words[0]!.toUpperCase() + words.slice(1) : "";
}

export const where = (entry: Entry) => entry.repo + (entry.path ? `/${entry.path}` : "");

export const githubUrl = (entry: Entry) =>
  `https://github.com/${entry.repo}${entry.path ? `/tree/${entry.branch}/${entry.path}` : ""}`;

/** The figure an entry leads with: its exhibit's number, else its first number. */
export function leadFigure(entry: Entry): { value: string; label: string; source: string | null } | null {
  const exhibit = entry.exhibit;

  if (exhibit) {
    const match = entry.numbers.find((item) => item.value === exhibit.number) ?? entry.numbers[0];

    return { value: exhibit.number, label: exhibit.numberLabel, source: match?.source ?? null };
  }

  const first = entry.numbers[0];

  return first ? { value: first.value, label: first.label, source: first.source } : null;
}

export type TerminalLine = { command: string; note: string };

/** The README transcript split into commands and their trailing `  #` comments. */
export function terminalLines(entry: Entry): TerminalLine[] {
  if (!entry.terminal) return [];

  return entry.terminal.split("\n").map((line) => {
    const at = line.indexOf("  #");

    return at < 0 ? { command: line, note: "" } : { command: line.slice(0, at).trimEnd(), note: line.slice(at + 3).trim() };
  });
}

/** A comment that only names what the program prints ("prints -21", "42") is its output. */
export const outputOf = (note: string) => /^(?:prints\s+)?(-?\d+)$/.exec(note.trim())?.[1] ?? null;

/** A run time at the start of a comment ("3 min  TLS web server") makes the transcript a timetable. */
export const runOf = (note: string) => {
  const match = /^(\d+ min)\s+(.*)$/.exec(note.trim());

  return match ? { time: match[1]!, what: match[2]! } : null;
};

export function contractClauses(entry: Entry): string[] {
  if (!entry.contract) return [];

  return entry.contract.code
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^(requires|ensures)/.test(line));
}

export function contractSignature(entry: Entry): string {
  return (
    entry.contract?.code
      .split("\n")
      .map((line) => line.trim())
      .find((line) => line.startsWith("pub fn") || line.startsWith("fn")) ?? ""
  );
}

/** The one exhibit that is a failure and not a catalogue entry; it hangs after the last entry. */
export const CLOCK = { slug: "clock-2038", title: "The 2038 clock", headline: "The old clock bites its own tail" } as const;

export const machinesChecked = (count: number) => (count === 1 ? "machine checked" : "machines checked");

export const two = (value: number) => String(value).padStart(2, "0");

/**
 * Where each exhibit hangs on its wall, chosen by eye for the work it shows:
 * W the work across the wall, C the work on the centre line, L the work left,
 * R the work right, each with its label and record beside or under it. An
 * exhibit the catalogue adds later alternates L and R until it gets a place.
 */
const HANG = [
  { slug: "ray-tracer", hang: "W" },
  { slug: "zlib", hang: "R" },
  { slug: "exprc", hang: "C" },
  { slug: "linux-on-model", hang: "L" },
  { slug: "programs-on-model", hang: "R" },
  { slug: "mathlib", hang: "L" },
  { slug: "rounding", hang: "R" },
  { slug: "apple-arm64", hang: "C" },
] as const;

/** In L and R hangs the record goes under the shorter side: the label's or the work's. */
const RECORD_UNDER_WORK = new Set(["linux-on-model", "rounding"]);

/** Pictures of code hang in a dark frame instead of a light mat. */
const CODE_PICTURES = new Set(["mathlib"]);

export function hangOf(entry: Entry) {
  const hang = HANG.find((item) => item.slug === entry.slug)?.hang ?? ((entry.exhibit?.order ?? 0) % 2 ? "L" : "R");
  const record = hang === "W" || hang === "C" ? "strip" : RECORD_UNDER_WORK.has(entry.slug) ? "work" : "lab";

  return { hang, record, codePicture: CODE_PICTURES.has(entry.slug) };
}

/** Photographs with a copy 960 pixels wide beside them, named with -960, for phones. */
const WITH_SMALL_COPY = new Set(["/media/projects/ray-tracer/room.jpg"]);

export const smallPicture = (src: string) => (WITH_SMALL_COPY.has(src) ? src.replace(/\.jpg$/, "-960.jpg") : null);
