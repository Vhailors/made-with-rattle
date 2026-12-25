// Finds the nearest of the three starting functions by the words in a visitor's text.
// It runs in the browser and calls nothing: no model, no server, no cost.

type Signal = {
  /** Looked for in the text after `plainWords` has split its names into words. */
  words: RegExp;
  weight: number;
  /** What the example does that these words also point at. */
  shares: string;
};

const SIGNALS = {
  counter: [
    { words: /\b(?:count(?:er|s|ed|ing)?|tally|total|how many|number of|occurrences?|frequency|histogram)\b/gi, weight: 2, shares: "It counts: one number that only goes up." },
    { words: /\+\+|\+=\s*1\b|\+ 1\b|\bincrement(?:s|ing)?\b/gi, weight: 1, shares: "It adds one at a time, so it has to stay below the largest number." },
    { words: /\b(?:in a row|consecutive|repeat(?:s|ed)?|streak|threshold|above|below|exceeds?|at least|more than|failures?|errors)\b/gi, weight: 1, shares: "It compares each reading with a cutoff." },
    { words: /\b(?:for|foreach|each|every|loop|list|array|slice|samples|readings)\b/gi, weight: 0.5, shares: "It walks through a list once, from front to back." },
  ],
  parser: [
    { words: /\b(?:pars(?:e|es|er|ing)|token(?:s|ize|izer|ise)?|lex(?:er)?|scan(?:s|ner)?|decod(?:e|er|es|ing)|deserialize)\b/gi, weight: 2, shares: "It reads its input from the front, one piece at a time." },
    { words: /\b(?:white ?space|spaces?|trim(?:s|med)?|[lr]?strip|new ?lines?|indent(?:ation)?|blank|skip(?:s|ping)?)\b/gi, weight: 1.5, shares: "It skips the bytes that mean nothing." },
    { words: /\b(?:json|csv|xml|yaml|toml|html|urls?|headers?|format|grammar|syntax|markdown)\b/gi, weight: 1.5, shares: "It follows a written format, RFC 8259." },
    { words: /\b(?:string|str|text|chars?|characters?|bytes?|input|substring|regex|digits?|quotes?|commas?|brackets?|delimiter|split)\b/gi, weight: 0.5, shares: "It works on a run of bytes and gives back what is left." },
  ],
  "bounded-buffer": [
    { words: /\b(?:buffers?|queues?|deque|ring|cache|pool|fifo|lru|stack|backlog)\b/gi, weight: 2, shares: "It holds items for a while, oldest first." },
    { words: /\b(?:capacity|max(?:imum)? ?(?:size|len|length|items|entries)|limit(?:s|ed)?|bounded|full|at most|fits?|room)\b/gi, weight: 1.5, shares: "It has a size that it may never pass." },
    { words: /\b(?:pop|shift|evicts?|dequeue|oldest|discards?|drops?|removes?)\b/gi, weight: 1, shares: "It lets the oldest item go to make room." },
    { words: /\b(?:push(?:es)?|enqueue|insert|append|offer|adds?)\b/gi, weight: 0.5, shares: "It takes new items in at one end." },
  ],
} satisfies Record<string, readonly Signal[]>;

export type Shared = { yours: readonly string[]; theirs: string };

export type Match = { slug: string; score: number; shared: readonly Shared[] };

export type Nearest = { kind: "none" } | { kind: "found"; best: Match; alsoClose: string | undefined };

// One strong word, or two weaker ones, has to point at an example before it is offered.
const ENOUGH = 1.5;

const WORDS_SHOWN = 4;

/** Splits rowCount and row_count into words, so a name counts as what it says. */
const plainWords = (text: string) => text.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/_/g, " ");

function score(slug: string, signals: readonly Signal[], words: string): Match {
  const shared: Shared[] = [];
  let total = 0;

  for (const signal of signals) {
    const found = new Set(Array.from(words.matchAll(signal.words), (hit) => hit[0].toLowerCase()));

    if (found.size > 0) {
      total += signal.weight;
      shared.push({ yours: [...found].slice(0, WORDS_SHOWN), theirs: signal.shares });
    }
  }

  return { slug, score: total, shared };
}

export function nearestPath(text: string): Nearest {
  const words = plainWords(text);
  const matches = Object.entries(SIGNALS).map(([slug, signals]) => score(slug, signals, words));

  matches.sort((a, b) => b.score - a.score);
  const [best, second] = matches;

  if (!best || best.score < ENOUGH) return { kind: "none" };

  return { kind: "found", best, alsoClose: second && second.score >= ENOUGH && best.score - second.score <= 1 ? second.slug : undefined };
}
