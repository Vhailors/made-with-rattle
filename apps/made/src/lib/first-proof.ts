// The three paths of "Your first proof in 14 days". Each one is cut from a listed
// project's proved source, pinned to one commit so a quoted line stays the line it was.
// Nothing here is run by this site: the visitor's own machine does the checking.

const TOOLCHAIN_REPO = "rattle-tools/rattle-toolchain";

const TOOLCHAIN_COMMIT = "3959f95ba96ef0b79adccc9c6f93f2eb73bbb526";

const TOOLCHAIN_IMAGE = "ghcr.io/rattle-tools/rattle:0.2.0-full";

const RATTLE_REPO = "anthropics/rattle";

const RATTLE_COMMIT = "3237c1496bb7566637d2bacf51c67d8c984d4e56";

const EXAMPLE = "../rattle-toolchain/examples/formal-verification";

export type Source = {
  /** The project's slug in the catalogue. */
  entry: string;
  name: string;
  author: string;
  repo: string;
  commit: string;
  license: string;
};

export type Quote = {
  url: string;
  file: string;
  lines: readonly [number, number];
  code: string;
};

export type KeyStep = { title: string; text: string; quote: Quote };

/** `terminal` is the visitor's own shell; `toolchain` is the one Day 2 opens. */
type Shell = "terminal" | "toolchain";

export type Day = {
  title: string;
  text: string;
  open: { file: string; url?: string };
  run: string;
  shell: Shell;
  done: string;
  hint?: string;
  /** Shows the visitor's Day 1 sentence again beside this day's work. */
  recall?: boolean;
};

export type ProofPath = {
  slug: string;
  name: string;
  /** What the function does, as a visitor would say it. */
  does: string;
  summary: string;
  source: Source;
  sourceFunction: string;
  steps: readonly KeyStep[];
  skip: { needed: number; of: number; what: string; rest: string };
  starter: { name: string; credit: string; quote: Quote };
  promise: { weak: string; why: string; strong: string };
  days: readonly Day[];
};

const blob = (repo: string, commit: string, file: string) => `https://github.com/${repo}/blob/${commit}/${file}`;

function quote(from: Pick<Source, "repo" | "commit">, file: string, lines: readonly [number, number], code: string): Quote {
  return { url: `${blob(from.repo, from.commit, file)}#L${lines[0]}-L${lines[1]}`, file, lines, code };
}

export const licenseUrl = (source: Source) => blob(source.repo, source.commit, "LICENSE");

type PathDays = {
  crate: string;
  source: Source;
  folder: string;
  contract: Quote;
  spec: Quote;
  invariant: Quote;
  starter: string;
  slowVersion: Pick<Day, "text" | "done">;
  contractText: string;
  empty: Pick<Day, "text" | "done" | "open">;
  unchanged: Pick<Day, "text" | "done">;
  lastPart: Pick<Day, "title" | "text" | "done">;
  cheat: string;
  unclaimed: string;
};

function fourteenDays(path: PathDays): readonly Day[] {
  const { crate, source, folder, contract, spec, invariant, starter } = path;
  const code = `${crate}/src/main.rt`;
  const invariants = `${crate}/proofs/Invariants.antt`;
  const check = `bazel run //${crate}:${crate}.dev`;

  return [
    {
      title: "Write down what must be true",
      text: "No Rattle today, and nothing to install. In one sentence, say what the answer has to be for every input. Then try the sentence by hand on three inputs, the empty one first.",
      open: { file: "first-proof/PROMISE.md" },
      run: 'mkdir -p first-proof && cd first-proof\n"${EDITOR:-nano}" PROMISE.md',
      shell: "terminal",
      done: "A function that does nothing, or always gives the same answer, would break your sentence.",
    },
    {
      title: "Get the checker",
      text: "See that your machine has AVX2, then open the toolchain's shell in your folder. This image is an unofficial build and a 2.4 GB download. Building the official compiler yourself takes four to six hours.",
      open: { file: "docs/images.md", url: blob(TOOLCHAIN_REPO, TOOLCHAIN_COMMIT, "docs/images.md") },
      run: `grep -m1 -wo avx2 /proc/cpuinfo\ndocker run --rm -it -v "$PWD":/src ${TOOLCHAIN_IMAGE} bash`,
      shell: "terminal",
      done: "The first command prints avx2, and the second leaves you in a shell at /src.",
      hint: 'If it says it cannot write to your folder, add --user "$(id -u):$(id -g)" -e HOME=/tmp/rattle-home after --rm.',
    },
    {
      title: "Watch it refuse",
      text: "Two small functions add two bytes. One says that the sum has to fit; the other forgets to. See what a refusal looks like before you meet your own.",
      open: {
        file: "rejected/src/lib.rt",
        url: blob(TOOLCHAIN_REPO, TOOLCHAIN_COMMIT, "examples/formal-verification/rejected/src/lib.rt"),
      },
      run: [
        `git clone https://github.com/${TOOLCHAIN_REPO} ../rattle-toolchain`,
        `git -C ../rattle-toolchain checkout --quiet ${TOOLCHAIN_COMMIT}`,
        `docker run --rm -v "$(realpath ${EXAMPLE})":/src ${TOOLCHAIN_IMAGE} sh -c 'bazel build //verified; bazel build //rejected'`,
      ].join("\n"),
      shell: "terminal",
      done: "//verified builds. //rejected fails, and its output shows 255\u00a0+\u00a01.",
    },
    {
      title: "Put your function in a crate",
      text: `Start from the crate that built yesterday. Replace its add with your function, and give the file a main that calls it once. Make no promise yet. If you have no function of your own, use ${starter} from this page, without its requires and ensures lines.`,
      open: { file: code },
      run: [
        `cp ${EXAMPLE}/MODULE.bazel .`,
        `cp -r ${EXAMPLE}/verified ${crate}`,
        `mv ${crate}/src/lib.rt ${code}`,
        `printf '%s\\n' 'load("@rattle//bazel:rules.bzl", "rattle_binary")' '' 'rattle_binary(name = "${crate}", deps = ["@rattle//library/std"])' > ${crate}/BUILD.bazel`,
      ].join("\n"),
      shell: "terminal",
      done: `In the toolchain's shell, bazel build //${crate} reads your function. It may already refuse a sum or an index that could go wrong. Leave that for later.`,
    },
    {
      title: "Read the proved example once",
      text: "requires is what the caller owes. ensures is what the caller gets back. Say each line out loud in plain words, and don't read the body yet.",
      open: { file: contract.file, url: contract.url },
      run: [
        `git clone https://github.com/${source.repo} ../${folder}`,
        `git -C ../${folder} checkout --quiet ${source.commit}`,
        `sed -n '${contract.lines[0]},${contract.lines[1]}p' ../${folder}/${contract.file}`,
      ].join("\n"),
      shell: "terminal",
      done: "You can say what the example promises without looking at its body.",
    },
    {
      ...path.slowVersion,
      title: "Write the slow, obvious version",
      open: { file: `${crate}/specs/Lib.antt` },
      run: check,
      shell: "toolchain",
      hint: `This file imports nothing by itself, not even numbers. Copy the import lines from the top of ${spec.file} in the example, and drop the ones you don't use.`,
    },
    {
      title: "Turn your sentence into a contract",
      text: path.contractText,
      open: { file: code },
      run: check,
      shell: "toolchain",
      done: "Each part of your sentence has its place in the contract. Open goals in the output are normal today.",
      recall: true,
    },
    { ...path.empty, title: "Handle the empty case", run: `${check} -- --only ${starter}`, shell: "toolchain", hint: "With a function of your own, put its name after --only." },
    {
      ...path.unchanged,
      title: "Name what never changes",
      open: { file: invariants },
      run: check,
      shell: "toolchain",
      hint: `Copy the first lines and the shape from ${invariant.file} in the example. The names the checker expects are printed in its output.`,
    },
    { ...path.lastPart, open: { file: invariants }, run: check, shell: "toolchain" },
    {
      title: "Close what is left",
      text: "Each open goal is printed with the facts it may use. Ask of every one: does it follow from those facts? If not, say more on Day 9's line. Never make the promise smaller to get rid of a goal.",
      open: { file: `${crate}/proofs/Lib.antt` },
      run: check,
      shell: "toolchain",
      done: "The output names no open goal.",
    },
    {
      title: "Try to cheat your own promise",
      text: `Break the function on purpose: ${path.cheat}. A promise worth proving refuses that.`,
      open: { file: code },
      run: `bazel build //${crate}`,
      shell: "toolchain",
      done: "The build refuses the broken version, and you have put the right one back. If it accepted it, your promise is too weak: go back to your sentence.",
      recall: true,
    },
    {
      title: "Compare it with Day 1",
      text: `Read the contract and the slow version as if someone else wrote them, beside your sentence. Then write under the sentence what you do not claim. ${path.unclaimed}`,
      open: { file: "PROMISE.md" },
      run: `cat PROMISE.md ${code} ${crate}/specs/Lib.antt`,
      shell: "terminal",
      done: "Someone who reads only PROMISE.md knows what was proved and what was not.",
      recall: true,
    },
    {
      title: "Run the checker and send your entry",
      text: "The quick check of the past days gives no verdict; a normal build does. When it passes, put the folder on GitHub and send it in. Every entry is checked by hand before it is listed.",
      open: { file: code },
      run: `bazel build //${crate} && echo proved`,
      shell: "toolchain",
      done: "The last line says proved.",
      recall: true,
    },
  ];
}

const chaosQuartz: Source = {
  entry: "chaos-quartz",
  name: "Chaos Quartz",
  author: "JupitersGhost",
  repo: "JupitersGhost/Chaos-Quartz",
  commit: "4a1d7dcd41992335f1c24431272d9c37cc9c46f6",
  license: "Apache-2.0",
};

const jsonRatchets: Source = {
  entry: "rattle-json-ratchets",
  name: "Verified JSON Parser",
  author: "MuncleUscles",
  repo: "MuncleUscles/rattle-json-ratchets",
  commit: "c6312647888fed4c6c266ac428847a60d19473e7",
  license: "Apache-2.0",
};

const keratine: Source = {
  entry: "keratine",
  name: "Keratine",
  author: "Sanghyuk Jung",
  repo: "benelog/keratine",
  commit: "5d84eab947e4fee822792d3d63e0abb3be192a91",
  license: "MIT",
};

const counterContract = quote(
  chaosQuartz,
  "rattle/validator/src/rct.rt",
  [12, 18],
  `#[total]
pub fn rct_block(samples: &[u8], cut: u32, last: u32, run: u32, fails: u64) -> (u32, u32, u64)
    requires { 2 ≤ cut }
    requires { run < cut }
    requires { last ≤ specs.NONE }
    requires { fails + length samples.now ≤ 18446744073709551615 }
    ensures { result ≡ specs.rct_fold cut (last , run , fails) samples.now }`,
);

const counterSpec = quote(
  chaosQuartz,
  "rattle/validator/specs/Lib.antt",
  [33, 35],
  `abbrev pub rct_fold : ℕ → ℕ × ℕ × ℕ → List ℕ → ℕ × ℕ × ℕ
rct_fold cut s [] = s
rct_fold cut s (x ∷ rest) = rct_fold cut (rct_step cut s x) rest`,
);

const counterInvariant = quote(
  chaosQuartz,
  "rattle/validator/proofs/Invariants.antt",
  [21, 23],
  `  loop-x = λ now.
    (rct_fold now.cut (now.l , now.r , now.f) now.x-iterator
       ≡ rct_fold now.cut (now.args.last , now.args.run , now.args.fails) now.args.samples.now)`,
);

const counter: ProofPath = {
  slug: "counter",
  name: "A counter",
  does: "Walks through a list and counts something.",
  summary: "Cut from a health test that counts how often a sensor gets stuck on one value.",
  source: chaosQuartz,
  sourceFunction: "rct_block",
  steps: [
    {
      title: "Say what must be true",
      text: "The first lines say what the caller owes. The last one is the promise: the answer equals what a slow, obvious version gives for the same samples.",
      quote: counterContract,
    },
    {
      title: "Write the slow, obvious version",
      text: "Two cases. Nothing left: the answer is what you have. Something left: take one step, then carry on with the rest.",
      quote: counterSpec,
    },
    {
      title: "Name what never changes",
      text: "At every turn of the loop, finishing the count from here gives the same answer as counting the whole list from the start. When nothing is left, that is the promise.",
      quote: counterInvariant,
    },
    {
      title: "Keep the number in range",
      text: "Failures so far plus samples left never grow past where they began. So adding 1 can't run over the largest number the machine holds.",
      quote: quote(
        chaosQuartz,
        "rattle/validator/proofs/Invariants.antt",
        [25, 25],
        "    × (now.f + length now.x-iterator ≤ now.args.fails + length now.args.samples.now);",
      ),
    },
  ],
  skip: {
    needed: 3,
    of: 12,
    what: "definitions in its spec file",
    rest: "The other nine belong to a second test and to properties stated in plainer words. One function, rct_flags, still has its promise marked TODO in the source, so don't copy that one.",
  },
  starter: {
    name: "count_above",
    credit: "The smallest counter there is, from Rattle's own reference by Anthropic, Apache-2.0. The reference also shows its proof, so you can compare on Day 11.",
    quote: quote(
      { repo: RATTLE_REPO, commit: RATTLE_COMMIT },
      "rattle/docs/REFERENCE.md",
      [349, 360],
      `#[total]
fn count_above(readings: &[u32], limit: u32) -> usize
    ensures { result ≡ specs.above limit readings.now }
{
    let mut count = 0;
    for &x in readings {
        if x > limit {
            count += 1;
        }
    }
    count
}`,
    ),
  },
  promise: {
    weak: "The answer is never more than the length of the list.",
    why: "A function that always answers 0 keeps it.",
    strong: "The answer is the number of readings above the limit, for every list, the empty one too.",
  },
  days: fourteenDays({
    crate: "my_counter",
    source: chaosQuartz,
    folder: "chaos-quartz",
    contract: counterContract,
    spec: counterSpec,
    invariant: counterInvariant,
    starter: "count_above",
    slowVersion: {
      text: "Two lines are enough. For an empty list the answer is 0. Otherwise look at the first item, add 1 or 0, and carry on with the rest.",
      done: "With a pencil and these two lines, you get the right count for a list of three.",
    },
    contractText:
      "Put #[total] above the function, and under its name one ensures line: the result equals your slow version of the same list. Keep your sentence beside you.",
    empty: {
      text: "With nothing in the list the loop never runs. So the number you start from has to be the answer for an empty list.",
      open: { file: "my_counter/src/main.rt" },
      done: "Your starting number and the first line of your slow version agree.",
    },
    unchanged: {
      text: "Write the one line that holds at every turn: the count so far, plus what the slow version gives for the rest, is the slow version of the whole list. The loop is named after its variable, as in loop-x.",
      done: "The line is true before the first item, after each one, and when none is left.",
    },
    lastPart: {
      title: "Keep the number in range",
      text: "Adding 1 needs a reason to be safe, because a number in a program has a largest value. Add a second part to yesterday's line: the count so far plus the items left is never more than the length of the list.",
      done: "No open goal is about the sum any more.",
    },
    cheat: "make it always answer 0",
    unclaimed: "A proof says nothing about how long it runs or how much memory it takes.",
  }),
};

const JSON_LIB = "baselines/rfc8259-json-x86/src/lib.rt";

const JSON_INVARIANTS = "baselines/rfc8259-json-x86/proofs/Invariants.antt";

const parserContract = quote(
  jsonRatchets,
  JSON_LIB,
  [75, 76],
  `fn skip_ws(mut s: &[u8]) -> &[u8]
    ensures { result.now ≡ specs.skip_ws s.now }`,
);

const parserSpec = quote(
  jsonRatchets,
  "spec/Rfc8259.antt",
  [72, 74],
  `abbrev pub skip_ws : List ℕ → List ℕ
skip_ws [] = []
skip_ws (b ∷ rest) = cond (is_ws b) (skip_ws rest) (b ∷ rest)`,
);

const parserInvariant = quote(
  jsonRatchets,
  JSON_INVARIANTS,
  [18, 18],
  "  ws = λ now. specs.skip_ws now.s.now ≡ specs.skip_ws now.args.s.now;",
);

const parser: ProofPath = {
  slug: "parser",
  name: "A parser",
  does: "Reads text from the front, one piece at a time.",
  summary: "Cut from a JSON parser: the small function that skips the spaces before a value.",
  source: jsonRatchets,
  sourceFunction: "skip_ws",
  steps: [
    {
      title: "Say what must be true",
      text: "One line. What the function gives back equals what the slow, obvious version gives for the same bytes.",
      quote: parserContract,
    },
    {
      title: "Write the slow version, empty case first",
      text: "An empty text gives an empty text. If the first byte is a space, skip it and carry on; if not, give back everything from here.",
      quote: parserSpec,
    },
    {
      title: "Name what never changes",
      text: "At every turn of the loop, skipping the spaces of what is left gives the same as skipping the spaces of the whole text.",
      quote: parserInvariant,
    },
    {
      title: "Show that the loop ends",
      text: "Name a number that gets smaller at every turn. Here it is the count of bytes left, so the loop can't run for ever.",
      quote: quote(jsonRatchets, JSON_INVARIANTS, [19, 19], "  ws-measure = λ now. length now.s;"),
    },
  ],
  skip: {
    needed: 2,
    of: 42,
    what: "functions in its source file",
    rest: "The other forty read strings, numbers and nested values, and many lean on lemmas written by hand. Keep them for a later proof.",
  },
  starter: {
    name: "skip_ws",
    credit: "The proved function itself, from the same file. It calls one helper, is_ws_byte, just above it.",
    quote: quote(
      jsonRatchets,
      JSON_LIB,
      [74, 85],
      `#[inline(never)]
fn skip_ws(mut s: &[u8]) -> &[u8]
    ensures { result.now ≡ specs.skip_ws s.now }
{
    'ws: while let [b, rest @ ..] = s {
        if !is_ws_byte(*b) {
            return s;
        }
        s = rest;
    }
    s
}`,
    ),
  },
  promise: {
    weak: "The result does not start with a space.",
    why: "A function that gives back nothing at all keeps it.",
    strong: "The result is the text from its first byte that is not a space to its end. A text of only spaces gives an empty one.",
  },
  days: fourteenDays({
    crate: "my_parser",
    source: jsonRatchets,
    folder: "rattle-json-ratchets",
    contract: parserContract,
    spec: parserSpec,
    invariant: parserInvariant,
    starter: "skip_ws",
    slowVersion: {
      text: "Say which bytes count as a space. Then two lines: an empty text gives an empty text; otherwise skip the first byte if it is a space and carry on, or stop and give back everything from here.",
      done: "With a pencil and these lines, you get the right rest for a text of three bytes.",
    },
    contractText:
      "Put #[total] above the function, and under its name one ensures line: the result equals your slow version of the same text. Give the helper that tests one byte its own ensures line too.",
    empty: {
      text: "Find the turn where no byte is left. The loop stops by itself there, and the function gives back the empty rest.",
      open: { file: "my_parser/src/main.rt" },
      done: "There are two ways out of the loop, no byte left and a byte that is no space. Both give what the slow version gives.",
    },
    unchanged: {
      text: "Write the one line that holds at every turn: the slow version of what is left is the slow version of the whole text. The loop's label, 'ws in the example, gives the line its name.",
      done: "The line is true before the first byte, after each skipped one, and when none is left.",
    },
    lastPart: {
      title: "Show that the loop ends",
      text: "Name a number that gets smaller at every turn: here, how many bytes are left. Write it on the line under yesterday's, with -measure after the loop's name.",
      done: "No open goal is about the loop's measure any more.",
    },
    cheat: "make it give back an empty text every time",
    unclaimed: "A proof says nothing about how long it runs, and nothing about whether your list of space bytes is the right one.",
  }),
};

const TABLE = "kera-hpack/src/table.rt";

const bufferContract = quote(
  keratine,
  TABLE,
  [205, 208],
  `#[total]
fn evict(entries: &mut VecDeque<(Vec<u8>, Vec<u8>)>, size: &mut usize, target: usize)
    requires { size.old ≡ spec.sizes entries.old }
    ensures { (size.new ≡ spec.sizes entries.new) × (size.new ≤ target) × (size.new ≤ size.old) }`,
);

const bufferSpec = quote(
  keratine,
  "kera-hpack/specs/Hpack.antt",
  [85, 87],
  `abbrev pub sizes : List (List ℕ × List ℕ) → ℕ
sizes [] = 0
sizes (entry ∷ rest) = entry_size entry + sizes rest`,
);

const bufferInvariant = quote(
  keratine,
  "kera-hpack/proofs/Invariants.antt",
  [50, 51],
  `  loop-size = λ now. (now.size.old ≡ sizes now.entries.old) × (now.size.old ≤ now.args.size.old);
  loop-size-measure = λ now. length now.entries;`,
);

const buffer: ProofPath = {
  slug: "bounded-buffer",
  name: "A bounded buffer",
  does: "Holds items up to a fixed size, and lets the oldest go to make room.",
  summary: "Cut from an HTTP/2 header table that may never grow past the size it was given.",
  source: keratine,
  sourceFunction: "evict",
  steps: [
    {
      title: "Say what must be true",
      text: "Before: the size kept in a number is the real one. After: it still is, it fits the target, and it did not grow. It does not say which entries stay, so decide that for yours on Day 1.",
      quote: bufferContract,
    },
    {
      title: "Write the slow, obvious version",
      text: "The real size is found by adding up every entry: nothing gives 0, otherwise the first entry's size plus that of the rest.",
      quote: bufferSpec,
    },
    {
      title: "Handle the empty case",
      text: "The loop takes the oldest entry until the rest fits. If there is no entry to take, it stops. The comment says why that line is never reached.",
      quote: quote(
        keratine,
        TABLE,
        [210, 216],
        `    while *size > target {
        match entries.pop_front() {
            Some((name, value)) => *size -= 32 + name.len() + value.len(),
            // Not reached: a size above \`target\` is above 0, so the table has an entry.
            None => return,
        }
    }`,
      ),
    },
    {
      title: "Name what never changes, and why it ends",
      text: "The first line holds at every turn: the number is still the real size, and never more than at the start. The second names what gets smaller, the count of entries.",
      quote: bufferInvariant,
    },
  ],
  skip: {
    needed: 1,
    of: 10,
    what: "functions in its source file",
    rest: "The one that adds an entry, insert, needs a proof written by hand. Keep it for your second proof.",
  },
  starter: {
    name: "evict",
    credit: "The proved function itself, from the same file. For a first try, let every item count as one: then the size is the number of items, and you need no size of your own.",
    quote: quote(
      keratine,
      TABLE,
      [205, 217],
      `#[total]
fn evict(entries: &mut VecDeque<(Vec<u8>, Vec<u8>)>, size: &mut usize, target: usize)
    requires { size.old ≡ spec.sizes entries.old }
    ensures { (size.new ≡ spec.sizes entries.new) × (size.new ≤ target) × (size.new ≤ size.old) }
{
    while *size > target {
        match entries.pop_front() {
            Some((name, value)) => *size -= 32 + name.len() + value.len(),
            // Not reached: a size above \`target\` is above 0, so the table has an entry.
            None => return,
        }
    }
}`,
    ),
  },
  promise: {
    weak: "The buffer never holds more than its capacity.",
    why: "A function that empties the buffer every time keeps it.",
    strong: "Afterwards the buffer fits its capacity. If it fitted before, nothing in it has changed.",
  },
  days: fourteenDays({
    crate: "my_buffer",
    source: keratine,
    folder: "keratine",
    contract: bufferContract,
    spec: bufferSpec,
    invariant: bufferInvariant,
    starter: "evict",
    slowVersion: {
      text: "Say what the size of a buffer is: 0 for an empty one, otherwise the first item's size plus the size of the rest. If every item counts as one, that is the length of the list, and this file can stay as it is.",
      done: "With a pencil and these lines, you get the right size for a buffer of three items.",
    },
    contractText:
      "Put #[total] above the function. Write one ensures line that says the buffer fits, and a second one for the rest of your sentence: a buffer that fitted before has not changed. In a contract, .old is before and .new is after.",
    empty: {
      text: "The loop asks for the oldest item, and an empty buffer has none. Say what your function does then. The example returns, and notes why it never gets there.",
      open: { file: "my_buffer/src/main.rt" },
      done: "Your function has an answer for an empty buffer, and for a capacity of 0.",
    },
    unchanged: {
      text: "Write the one line that holds at every turn: the size you keep in a number is still the size you would get by counting every item. Add the second half of your promise to it. The loop is named after the first variable in its condition.",
      done: "The line is true before the first item leaves, after each one, and when the rest fits.",
    },
    lastPart: {
      title: "Show that the loop ends",
      text: "Name a number that gets smaller at every turn: here, how many items are left. Write it on the line under yesterday's, with -measure after the loop's name.",
      done: "No open goal is about the loop's measure any more.",
    },
    cheat: "make it empty the buffer every time",
    unclaimed: "If your contract does not say which items leave when the buffer is too full, write that down.",
  }),
};

/** The day every quote was last read against its commit. */
export const PATHS_CHECKED = "2026-12-22";

export const PATHS: readonly ProofPath[] = [counter, parser, buffer];

export const pathBySlug = (slug: string) => PATHS.find((path) => path.slug === slug);

export const pathByEntry = (entry: string) => PATHS.find((path) => path.source.entry === entry);
