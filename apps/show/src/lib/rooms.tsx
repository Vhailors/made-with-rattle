import type { ReactNode } from "react";

import { MADE_URL } from "@rattle/catalogue/sites";

/** A file of the Rattle repository at the commit these pages were read against. */
export const upstreamFile = (path: string) =>
  `https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/${path}`;

/** The day the pages below were last read against their sources. A page read again since then has its own day in `checked`. */
export const ROOMS_CHECKED = "2026-12-26";

export const MACHINE_CODE_CHANGED = "2026-12-28";

export type Question = { heading: string; body: ReactNode };

/**
 * An exhibit's own page. The datasheet on madewithrattle.com holds its record;
 * this page answers what a visitor asks standing in front of it.
 */
export type Room = {
  title: string;
  description: string;
  heading: string;
  lede: string;
  checked?: string;
  questions: readonly Question[];
};

const RAY = upstreamFile("rattle/examples/ray_tracer/README.md");

const README = upstreamFile("README.md");

const ZLIB = upstreamFile("rattle/examples/zlib/README.md");

const EXPRC = upstreamFile("rattle/examples/exprc/README.md");

const LINUX = upstreamFile("x86-model/x86-examples/linux/README.md");

const PROGRAMS = upstreamFile("x86-model/x86-examples/README.md");

const CLAIM = upstreamFile("x86-model/x86/docs/CLAIM.md");

const MATHLIB = upstreamFile("antt/mathlib/README.md");

const ROUNDING = upstreamFile("rattle/examples/rounding/README.md");

export const APPLE = "https://github.com/eugenebokhan/rattle/blob/ddc716f99270bf677b37b4ac7c32371ebed834c1/rattle/README.md";

const APPLE_PROOFS =
  "https://github.com/eugenebokhan/rattle/blob/ddc716f99270bf677b37b4ac7c32371ebed834c1/rattle/compiler/backend/refinement/darwin/README.md#what-is-proved";

const GAME = "https://github.com/UnknownHacker1/unbeatable/blob/1acfb6a119d6d1ade4980902b72d0046cf42d254/README.md";

export const BUGS = "https://github.com/artempartos/rattle-famous-bugs/blob/a4cf1eb2495e33b6b05e343c2581d0a07d58e7b2/README.md";

const UTF8 = "https://github.com/maxjski/rattle-utf8/blob/f103a5fe9162568416b4e1b713c7a0b13695eab0/README.md";

const RATVISOR = "https://github.com/conol-tony/ratvisor/blob/ac32a03b4f839f7fe7488ddf8bc9c71ee4b152a0/README.md";

const ROOMS = {
  "ray-tracer": {
    title: "A verified ray tracer, proved from physics to pixels",
    description:
      "How Rattle's ray tracer is proved against the rendering equation, what the proof allows, and how its speed compares with Intel's Embree.",
    heading: "A ray tracer proved from the physics down to the pixels",
    lede: "This picture came from a program with a proof: it is a picture that a short specification allows, and that specification converges to the equation that describes light.",
    questions: [
      {
        heading: "What does the ray tracer's proof say?",
        body: (
          <>
            <p>
              The proof links three things: the physics, a small specification and the fast program. The specification is an
              idealized ray tracer over exact real numbers, in about 170 lines. <a href={RAY}>Its README</a> states two theorems.
            </p>
            <ol>
              <li>The specification converges to the rendering equation, the standard model of light transport, published in 1986.</li>
              <li>The fast renderer returns a picture that the specification allows, although it computes with rounded numbers.</li>
            </ol>
          </>
        ),
      },
      {
        heading: "How can rounded numbers be proved right?",
        body: (
          <p>
            The specification describes a set of allowed pictures, not one picture. A ray that only just misses a shape may count
            as a hit or a miss, within a tolerance. So a careful program is correct whichever way it rounds there. The contract
            on this exhibit&apos;s <code>render</code> sets that tolerance at 3 in 100,000. <a href={RAY}>The README</a> shows the
            definitions.
          </p>
        ),
      },
      {
        heading: "Is it as fast as an ordinary renderer?",
        body: (
          <p>
            Nearly, in a preliminary test by its authors. Next to a renderer built on Intel&apos;s Embree, it takes 0.9 to 1.0
            times as long on scenes with millions of shapes, and 1.2 to 1.6 times as long on small ones. Those times ran on
            12 virtual processors of one shared server, and <a href={RAY}>the README</a> says the benchmark itself is not in the repository.
          </p>
        ),
      },
      {
        heading: "Can I render this room myself?",
        body: (
          <p>
            Yes, with a built Rattle on x86-64 Linux: two commands build the demo and write the picture. It took its authors
            about two minutes on 12 cores. The demo program around the renderer has no contract of its own; a second program,{" "}
            <code>claim</code>, carries the contract down to the picture it writes. Both are in <a href={RAY}>the README</a>.
          </p>
        ),
      },
    ],
  },
  zlib: {
    title: "Verified zlib in Rattle: proof, speed and limits",
    description:
      "What is proved about Rattle's zlib, why it can be faster than libdeflate, which parts are missing, and how to build all three versions.",
    heading: "A zlib that is proved correct, and fast",
    lede: "Compress a file, decompress it, and you get the same bytes back. Here that sentence is a theorem about the program.",
    questions: [
      {
        heading: "What is proved about this zlib?",
        body: (
          <p>
            That it agrees with a plain, slow decoder of about 500 lines, written from the format&apos;s standards. What{" "}
            <code>compress</code> writes, that decoder turns back into the input. What <code>decompress</code> returns is what
            the decoder returns, or an error. Both always finish and never panic, though they can run out of memory.{" "}
            <a href={ZLIB}>The README</a> has the contracts.
          </p>
        ),
      },
      {
        heading: "How can proved code be faster than libdeflate?",
        body: (
          <p>
            Because a proof lets the author change the algorithm freely. Three versions meet one theorem: a direct one, a faster
            one, and one with AVX-512 assembly, which is proved as well. Its authors measured{" "}
            <a href={README}>about 1.5 times libdeflate&apos;s speed</a> when decompressing whole files, on one AMD Zen 5 processor.{" "}
            <a href={ZLIB}>They call the result preliminary</a>.
          </p>
        ),
      },
      {
        heading: "Can it replace zlib in my program?",
        body: (
          <p>
            Not today. It lacks streaming and preset dictionaries, was tuned on one processor, and Rattle itself is a research
            preview. <a href={ZLIB}>Its authors say</a> that the goal was to show what verification can do, not to release a
            better zlib.
          </p>
        ),
      },
      {
        heading: "What do I have to trust?",
        body: (
          <p>
            The reference decoder, and that it matches the zlib files people really use. Nobody can prove the second part, so it
            is tested against the real zlib. You also trust what every Rattle proof trusts, from source to processor. The path is
            drawn in <a href="/machine-code">From a contract to the machine code</a>, and the files to read are listed in{" "}
            <a href={ZLIB}>the README</a>.
          </p>
        ),
      },
    ],
  },
  exprc: {
    title: "exprc: a verified compiler you can read in an evening",
    description:
      "exprc compiles arithmetic to Linux executables, and its one-line contract says each file prints what an interpreter returns. How the proof works.",
    heading: "A compiler whose output is proved to print the right answer",
    lede: "Give it an expression and it writes a Linux program. The theorem is about that program's bytes, not only about the compiler's source.",
    questions: [
      {
        heading: "What does exprc compile?",
        body: (
          <p>
            Arithmetic and bitwise expressions over 64-bit integers, written with the operator last. The input{" "}
            <code>1 2 add 7 mul neg</code> means minus the product of 7 and the sum of 1 and 2, so the compiled program prints
            -21. The language is small on purpose. <a href={EXPRC}>The README</a> uses it to show each part of a full proof.
          </p>
        ),
      },
      {
        heading: "How do you state that a compiler is correct?",
        body: (
          <p>
            With an interpreter. Interpreting an expression says what it means, in a few lines of ordinary code. The contract of{" "}
            <code>compile</code> then says that the file it emits prints exactly what the interpreter returns. However Linux loads
            that file, it writes the text, does nothing else that can be seen, and exits with status zero, if writes succeed.{" "}
            <a href={EXPRC}>Source</a>.
          </p>
        ),
      },
      {
        heading: "Which files would I read to believe it?",
        body: (
          <>
            <p>Three. Everything else is proof, which AnTT checks for you:</p>
            <ul>
              <li>
                <code>src/lib.rt</code> holds the contract of <code>compile</code>.
              </li>
              <li>
                <code>src/expr.rt</code> holds the language and its interpreter.
              </li>
              <li>
                <code>specs/Process.antt</code> says what it means for a file to print a text.
              </li>
            </ul>
            <p>
              The command-line part that reads your input is proved memory safe only. <a href={EXPRC}>The README</a> says so under
              its trusted parts.
            </p>
          </>
        ),
      },
      {
        heading: "Is this the compiler that builds Rattle?",
        body: (
          <p>
            No. exprc is an example. Rattle&apos;s own compiler is far larger, and its backend has a similar theorem. Its record is{" "}
            <a href={`${MADE_URL}/p/compiler`}>on its datasheet</a>. A twin of exprc written in Lean ships with{" "}
            <a href={upstreamFile("x86-model/x86-demo/README.md")}>the x86 model</a>.
          </p>
        ),
      },
    ],
  },
  "linux-on-model": {
    title: "Linux booting on a formal model of x86",
    description:
      "Rattle's x86 model boots Linux 7.0 on four modelled processors. What the run shows, what it does not, and how to start it yourself.",
    heading: "Linux 7.0, booted on a mathematical model of a processor",
    lede: "No chip runs this kernel. Each instruction is worked out from a formal definition of x86, the same one that gives Rattle's proofs their meaning.",
    questions: [
      {
        heading: "What does it mean to boot Linux on a model?",
        body: (
          <p>
            The model is a definition of what each x86 instruction does, written in Lean so that it can also run. A program feeds
            it the kernel from the reset address, one instruction after another. Real mode, paging, interrupts and the start of
            the other three processors all go through the definition. <a href={LINUX}>The example&apos;s README</a> has the
            details.
          </p>
        ),
      },
      {
        heading: "How long does it take?",
        body: (
          <>
            <p>About five minutes to a prompt, on a server. The times are from {" "}
              <a href={LINUX}>the README</a>:
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Run</th>
                  <th scope="col">Instructions</th>
                  <th scope="col">Time</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>To the shell prompt</td>
                  <td>28 million</td>
                  <td>5 minutes</td>
                </tr>
                <tr>
                  <td>The whole scripted session</td>
                  <td>52 million</td>
                  <td>9 minutes</td>
                </tr>
                <tr>
                  <td>Ubuntu&apos;s own kernel</td>
                  <td>2.3 billion</td>
                  <td>Over 4 hours</td>
                </tr>
              </tbody>
            </table>
          </>
        ),
      },
      {
        heading: "Does this prove that Linux is correct?",
        body: (
          <p>
            No. It shows that the model is complete enough to run a real kernel. It proves nothing about Linux, and it is a weak
            test of the model: its authors <a href={PROGRAMS}>broke rules on purpose</a>, and many runs still passed. One boot passed
            with a model that let the kernel <a href={LINUX}>write to read-only pages</a>.
          </p>
        ),
      },
      {
        heading: "Why does Rattle need a model of x86?",
        body: (
          <p>
            Because a proof about machine code needs a definition of what machine code does. Rattle&apos;s theorems end at this
            model. That real processors match it is tested, not proved, and <a href={CLAIM}>its claim</a> spells out the limits.{" "}
            <a href="/machine-code#model">The machine-code page</a> shows where the model sits.
          </p>
        ),
      },
    ],
  },
  "programs-on-model": {
    title: "Doom, GCC and Java on a formal x86 model",
    description:
      "Eight real programs run instruction by instruction on Rattle's formal x86 model. Steps, times and what each run does and does not show.",
    heading: "Doom, GCC, Python and Java, run on a definition of x86",
    lede: "Apart from Lean and the Linux kernel, these are Ubuntu's own files, unmodified. A formal definition works out each instruction they execute.",
    questions: [
      {
        heading: "Which programs run on the model?",
        body: (
          <>
            <p>
              Eight examples, each started by one <code>run.sh</code>. The counts come from <a href={PROGRAMS}>their README</a>,
              timed on an Intel Sapphire Rapids server:
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Example</th>
                  <th scope="col">Steps</th>
                  <th scope="col">Minutes</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["nginx answers over TLS 1.3", "43 million", "3"],
                  ["Linux inside a virtual machine", "48 million", "15"],
                  ["Linux boots to a shell", "52 million", "9"],
                  ["Java with its two JIT compilers", "150 million", "11"],
                  ["GCC builds a ray tracer, which runs", "230 million", "14"],
                  ["Doom draws 70 frames", "250 million", "15"],
                  ["Python with SQLite and NumPy", "340 million", "17"],
                  ["Lean checks a proof about the model", "720 million", "50"],
                ].map(([name, steps, minutes]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{steps}</td>
                    <td>{minutes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ),
      },
      {
        heading: "Can you play Doom on it?",
        body: (
          <p>
            You can watch it. The run replays the first two seconds of a recorded Freedoom game: 70 frames of 320 by 200, at
            about 11 seconds a frame. There is no sound and no window. The terminal shows each frame, and a web page plays them
            afterwards. <a href={upstreamFile("x86-model/x86-examples/doom/README.md")}>Doom&apos;s README</a> has the command.
          </p>
        ),
      },
      {
        heading: "What does a run prove?",
        body: (
          <p>
            That the model can run the program, and no more. It does not show that the program is correct, or that every run ends
            well. The runs also miss whole areas: no example tests the order in which processors see each other&apos;s writes.{" "}
            <a href={PROGRAMS}>The README</a> says which rules could be broken without any example noticing.
          </p>
        ),
      },
      {
        heading: "What do I need to run one?",
        body: (
          <p>
            x86-64 Linux 6.7 or later, Lean, gcc and a processor from the Haswell or Zen generation onwards. The first run also
            builds the runner. It is not a sandbox: it passes many of a program&apos;s system calls to your computer, so{" "}
            <a href={upstreamFile("x86-model/README.md")}>its authors advise</a> a virtual machine for programs you do not trust.
          </p>
        ),
      },
    ],
  },
  mathlib: {
    title: "Mathlib in AnTT: 230,000 theorems, checked again",
    description:
      "Nearly all of Lean's Mathlib was translated to AnTT, the proof checker under Rattle. Why, how long the check takes, and what is not proved.",
    heading: "A library of mathematics, checked by a second proof checker",
    lede: "Mathlib is Lean's library of mathematics. Here nearly all of it is checked again by AnTT, the proof checker that Rattle relies on.",
    questions: [
      {
        heading: "Why put Mathlib in a repository about programs?",
        body: (
          <p>
            As a test of the checker. Every Rattle contract is checked by AnTT, a new tool whose kernel no person has read line by line. Checking all
            but 88 of 230,940 theorems shows that it copes with large, real mathematics. None of the mathematics is new, as{" "}
            <a href={MATHLIB}>the README</a> says.
          </p>
        ),
      },
      {
        heading: "How long does the check take?",
        body: (
          <p>
            About six minutes on 16 cores from a cold start, a figure <a href={upstreamFile("antt/README.md")}>AnTT&apos;s README</a>{" "}
            calls preliminary. You do not need Lean for it, because the translated files are in the repository.
          </p>
        ),
      },
      {
        heading: "Is each theorem the same as in Lean?",
        body: (
          <p>
            That is not proved. AnTT shows that each translated statement follows from its rules and a few axioms, such as excluded middle. Whether the
            statement still means what Lean&apos;s does is a separate question, and some are known to differ.{" "}
            <a href={upstreamFile("antt/mathlib/TRUST.md")}>TRUST.md</a> lists the differences. Read a statement before you rely
            on it.
          </p>
        ),
      },
      {
        heading: "Can a Rattle program use these theorems?",
        body: (
          <p>
            They live in the same proof language that Rattle contracts use, but the translation depends on axioms. A Rattle crate
            has to opt into axioms, and a verified program prints each one it uses.{" "}
            <a href={upstreamFile("rattle/docs/THREAT_MODEL.md")}>The threat model</a> says that Rattle&apos;s own logic, library
            and compiler use none.
          </p>
        ),
      },
    ],
  },
  rounding: {
    title: "Correctly rounded f32 functions, proved in Rattle",
    description:
      "Seventeen Rattle functions such as exp and log are proved to return the nearest f32 for every argument. What that means and how AnTT checks it.",
    heading: "Seventeen functions that always round the right way",
    lede: "Ask most maths libraries for a logarithm and the last digit may be off. These functions are proved to give the closest answer every time.",
    questions: [
      {
        heading: "What does correctly rounded mean?",
        body: (
          <p>
            It means the result is the closest number that the format can hold. The true value of a logarithm has endless digits,
            while an <code>f32</code> keeps about seven. A correctly rounded function always picks the nearest one. Here that is
            proved for every argument, so there is no list of exceptions. <a href={ROUNDING}>Source</a>.
          </p>
        ),
      },
      {
        heading: "Which functions are covered?",
        body: (
          <>
            <p>Seventeen for every argument, and three more within a range:</p>
            <ul>
              <li>exponentials and logarithms</li>
              <li>hyperbolic functions and their inverses</li>
              <li>the arcs, such as arctangent, and the cube root</li>
              <li>sin, cos and tan, for angles up to 6.5 in size</li>
            </ul>
            <p>
              Larger angles would need about one step of proof for each number, says <a href={ROUNDING}>the README</a>.
            </p>
          </>
        ),
      },
      {
        heading: "How can a proof cover four billion inputs?",
        body: (
          <p>
            By searching only where it can go wrong. Rounding fails only if the true value lies almost halfway between two
            floats. AnTT looks for such points near each curve while it checks the proof, in two or three minutes. It found that
            the standard method misses at 31 arguments, and the code mends those. <a href={ROUNDING}>The README</a> explains the
            search.
          </p>
        ),
      },
    ],
  },
  "apple-arm64": {
    title: "Rattle on Mac and iPhone: the Apple arm64 fork",
    description:
      "A community fork compiles Rattle programs for macOS and iOS. What it can build, what AnTT checks on the arm64 code, and what is still open.",
    heading: "Rattle programs for a Mac and an iPhone, from a community fork",
    lede: "Rattle itself targets x86-64 Linux. This fork is a first step towards Apple's processors, offered upstream as a pull request.",
    questions: [
      {
        heading: "Can Rattle compile for a Mac?",
        body: (
          <p>
            Not officially. This fork builds two kinds of thing for Apple&apos;s arm64: programs, and functions you can call from C
            or Swift. Its targets are macOS, iOS and the iOS Simulator. Its small core library covers a few system calls, such as
            writing text. The full standard library still targets Linux. <a href={APPLE}>Source</a>.
          </p>
        ),
      },
      {
        heading: "What is proved about the arm64 code?",
        body: (
          <p>
            AnTT checks that the arm64 instructions of a program or function give only results that its MIR, the compiler&apos;s own
            form of the program, allows. The checks trust the front end that writes the MIR, and leave out signing. The effects of a
            few fixed instructions, such as those at the start and end of a program, are assumed. A newer route
            uses Rattle&apos;s own linker, and <a href={APPLE_PROOFS}>its proofs</a> also cover the file layout. The README says the
            full runtime and process proofs are still open. All this is separate from the theorem that covers x86.
          </p>
        ),
      },
      {
        heading: "How do I try it?",
        body: (
          <>
            <p>
              On an Apple silicon Mac with Xcode and rustup, clone the fork&apos;s <code>apple-arm64</code> branch and go to its{" "}
              <code>rattle</code> folder. These commands from its README then build a program that prints a line, and check its
              code:
            </p>
            <pre>
              <code>{`(cd ../antt && cargo build --locked --release -p antt)
mkdir -p build
cat > build/hello.rt <<'PROGRAM'
fn main() -> u8 {
    let bytes = b"Hello from Rattle!\\n";
    let n = unsafe { core::darwin::write(1, &raw const bytes[0], 19) };
    if n == 19 { 0 } else if n < 0 { 2 } else { 1 }
}
PROGRAM
bootstrap/apple/build.sh macos build/hello.rt build/hello
build/hello`}</code>
            </pre>
            <p>
              The change is offered to Rattle as <a href="https://github.com/anthropics/rattle/pull/3">pull request 3</a>. The
              official repository does not accept contributions, so it may stay a fork.
            </p>
          </>
        ),
      },
    ],
  },
  unbeatable: {
    title: "Unbeatable: four in a row, proved to win every game",
    description:
      "A four-in-a-row program written in Rattle with a proof that no moves beat it or draw. How it plays, what is proved, and where to play it.",
    heading: "You can play this game. You cannot win it.",
    lede: "The program moves first and wins every game of four in a row. The proof covers any list of moves you could type, legal or not.",
    questions: [
      {
        heading: "What exactly is proved?",
        body: (
          <p>
            Three things about any list of moves: you have not won, it is not a draw, and the game is over by your 21st move. The
            contract of <code>main</code> ties that to the program, in two clauses beyond the one shown above, so it holds for the
            x86 file and not only for the source.{" "}
            <a href={GAME}>The rules</a> take about 100 lines. Read those, the
            contract of <code>main</code> and its five messages, and you know what is proved. The author built it with an
            unofficial prebuilt Rattle compiler, and says so.
          </p>
        ),
      },
      {
        heading: "How does the program always win?",
        body: (
          <>
            <p>
              The first player can force a win in this game, as James D. Allen and Victor Allis showed in 1988. The program does
              the first of these that it can:
            </p>
            <ol>
              <li>Win at once.</li>
              <li>Answer each of your moves above it or in a paired column, if that is enough for the rest of the game.</li>
              <li>Win with up to three threats in a row, each of which you must block.</li>
              <li>Look the position up in a table of 135,585 entries.</li>
            </ol>
            <p>
              The proof checker goes through every entry of that table. <a href={GAME}>Source</a>.
            </p>
          </>
        ),
      },
      {
        heading: "Has anyone tested it as well?",
        body: (
          <p>
            Yes. A test plays the real program from each of the 2,171,544 positions you can reach and tries every column: about
            15 million runs, all won. The proof does not need it, but it would catch a wrong claim.{" "}
            <a href={GAME}>The README</a> has the commands.
          </p>
        ),
      },
      {
        heading: "Did rattle.show try to beat it?",
        body: (
          <>
            <p>
              Yes, on 25 December 2026, and we lost 4,000 games out of 4,000. Our own referee, which knows the rules but shares no code
              with the project, played the published program on a laptop processor and judged every position itself:
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Opponent</th>
                  <th scope="col">Games</th>
                  <th scope="col">Our wins or draws</th>
                  <th scope="col">Our moves until the end</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Plays at random</td>
                  <td>2,000, 810 different</td>
                  <td>0</td>
                  <td>3 to 17, 3.8 on average</td>
                </tr>
                <tr>
                  <td>Wins or blocks when it can</td>
                  <td>2,000, 1,069 different</td>
                  <td>0</td>
                  <td>3 to 18, 6.6 on average</td>
                </tr>
              </tbody>
            </table>
            <p>
              We also gave it 1,000 random inputs, many of them illegal, and none made it print a win or a draw for us. As a control,
              the same referee played 80 games against a program that always takes the leftmost column, and caught it losing 46. This is a sample, not a proof, and it tested the
              file with the SHA-256 that <a href={GAME}>the README</a> gives, on an Intel Core Ultra 5 135U under Linux.{" "}
              <a href="/tests/unbeatable-referee.py">The referee</a> is a Python script you can run; its first lines show the
              command we used.
            </p>
          </>
        ),
      },
      {
        heading: "Where can I play it?",
        body: (
          <p>
            In your browser, at <a href="https://unknownhacker1.github.io/unbeatable/">the project&apos;s own page</a>. It runs the
            proved program in an emulator. The board and the emulator are not proved, and{" "}
            <a href={GAME}>its author says so</a>.
          </p>
        ),
      },
    ],
  },
  "rattle-famous-bugs": {
    title: "Heartbleed, goto fail and nine more, refused by Rattle",
    description:
      "Eleven famous software bugs ported to Rattle. Which ones the compiler refuses without a contract, which need one, and which it would never catch.",
    heading: "Eleven famous bugs that do not compile in Rattle",
    lede: "Each bug was ported twice, broken and fixed. The compiler refuses the broken version at the line that caused the trouble.",
    questions: [
      {
        heading: "Which bugs does Rattle catch?",
        body: (
          <>
            <p>
              Eleven in this collection. Nine need no contract at all, because Rattle asks for a proof at every index, sum and
              cast. <a href={BUGS}>The project&apos;s README</a> gives the refused line for each. Six of them:
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Bug</th>
                  <th scope="col">Year</th>
                  <th scope="col">What could not be proved</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Heartbleed", "2014", "The copied bytes lie inside the record"],
                  ["Ariane 5, flight 501", "1996", "The number fits in 16 bits"],
                  ["Therac-25", "1987", "Adding one still fits in a byte"],
                  ["CrowdStrike channel file", "2024", "The field is one of the 20 that exist"],
                  ["Bitcoin value overflow", "2010", "The sum of the outputs fits in 64 bits"],
                  ["Apple goto fail", "2014", "Success is returned only for a valid signature"],
                ].map(([bug, year, goal]) => (
                  <tr key={bug}>
                    <td>{bug}</td>
                    <td>{year}</td>
                    <td>{goal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ),
      },
      {
        heading: "Would Rust have caught them?",
        body: (
          <p>
            Not at compile time. By the project&apos;s own table, safe Rust compiles all eleven ports. Some then panic when they
            run, which stops the leak in Heartbleed. Others wrap round in release builds without a word, or hang.{" "}
            <a href={BUGS}>Source</a>.
          </p>
        ),
      },
      {
        heading: "Which bugs would Rattle miss?",
        body: (
          <p>
            Any bug that breaks no stated promise. Goto fail compiles in Rattle too, until a contract says what the function is
            for. Log4Shell did what it was built to do. The xz backdoor came in through the build, and Spectre through timing.{" "}
            <a href={BUGS}>The author lists these</a> beside the successes.
          </p>
        ),
      },
      {
        heading: "Are these the original programs?",
        body: (
          <p>
            No, they are small ports that keep the faulty logic. For four of them the original code is not public, so the port
            follows the official report. The checks ran on a community build of Rattle for Apple silicon. A run with
            Anthropic&apos;s own toolchain is still to do, <a href={BUGS}>says the README</a>.
          </p>
        ),
      },
    ],
  },
  "rattle-utf8": {
    title: "A UTF-8 validator proved in both directions, in Rattle",
    description:
      "rattle-utf8 accepts every valid UTF-8 text and rejects everything else, by proof. How its AVX2 code compares with simdutf, and what was measured.",
    heading: "Is this text valid UTF-8? A proof says the answer is right",
    lede: "One short line is the whole claim: the function returns true exactly when the bytes are valid UTF-8.",
    questions: [
      {
        heading: "What does both directions mean?",
        body: (
          <p>
            It accepts every valid text, and it rejects every invalid one. Half of that is easy: a function that always says no
            never accepts a bad text. The double arrow in the contract rules such cheats out. The proof covers the function and
            its AVX2 assembly, for input of any length. <a href={UTF8}>Source</a>.
          </p>
        ),
      },
      {
        heading: "How fast is it next to simdutf?",
        body: (
          <>
            <p>
              Faster on most inputs its author tried, with simdutf&apos;s AVX2 version on one AMD server inside a virtual machine.
              There are no results on bare hardware yet. <a href={UTF8}>The README</a> gives these figures:
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Input</th>
                  <th scope="col">Speed next to simdutf</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>28 public text files, on average</td>
                  <td>1.305 times</td>
                </tr>
                <tr>
                  <td>Mostly Chinese, Japanese or Korean</td>
                  <td>1.51 times</td>
                </tr>
                <tr>
                  <td>Plain ASCII logs</td>
                  <td>1.01 times</td>
                </tr>
                <tr>
                  <td>ASCII with one late emoji</td>
                  <td>0.96 times</td>
                </tr>
              </tbody>
            </table>
          </>
        ),
      },
      {
        heading: "What does the proof leave out?",
        body: (
          <p>
            Speed, and the program around the function. The part that reads a file, the operating system and the processor are
            outside the theorem. A C++ copy of the idea would need its own proof. <a href={UTF8}>The author states this</a> under
            checks and scope.
          </p>
        ),
      },
      {
        heading: "Can I check it myself?",
        body: (
          <p>
            Yes, on x86-64 Linux with Python and Git. <code>python3 prove.py --controls</code> fetches pinned sources, runs the
            proof, and then breaks the code in three ways to see each one refused. It uses a compiler built by a third party,
            whose checksum it compares first. <a href={UTF8}>The steps</a>.
          </p>
        ),
      },
    ],
  },
  ratvisor: {
    title: "Ratvisor: a small hypervisor with proofs, in Rattle",
    description:
      "Ratvisor runs Ubuntu virtual machines with no operating system under it. Which parts are proved, which are trusted, and where it has been run.",
    heading: "A hypervisor small enough to prove, large enough to boot Ubuntu",
    lede: "The firmware starts it, it takes every processor, and then Ubuntu runs on top of it.",
    questions: [
      {
        heading: "What is a hypervisor, and what does this one do?",
        body: (
          <p>
            A hypervisor runs below an operating system and decides what it may touch. Ratvisor
            starts from the firmware of an Intel PC and gives you a small shell. There you make virtual machines that run
            Ubuntu, each with its own memory, disk and network. It can also run under one system that is already there. <a href={RATVISOR}>Source</a>.
          </p>
        ),
      },
      {
        heading: "Which parts are proved?",
        body: (
          <>
            <p>
              About 20,800 lines of Rattle by the count of 26 December 2026, but not the whole program. Its README draws the line
              like this:
            </p>
            <ul>
              <li>Proved: sixteen Rattle crates meet their contracts, if they finish.</li>
              <li>Proved against the x86 model: part of what those contracts mean for the processor.</li>
              <li>Trusted: about 5,450 lines of assembly, with 155 functions whose contracts are assumed.</li>
              <li>Not checked: that the final linked file matches the proofs.</li>
            </ul>
            <p>
              It is also not yet a proof that the virtual machines are isolated from each other, says{" "}
              <a href={RATVISOR}>the README</a>. It calls the project a research preview that is not for production.
            </p>
          </>
        ),
      },
      {
        heading: "Has it run on a real computer?",
        body: (
          <p>
            Yes, on one: a mini PC with an Intel i5-13420H, where it ran Ubuntu on all 12 processors. Most runs were under QEMU
            and KVM. <a href={RATVISOR}>The README</a> explains how to make a USB stick for a PC of your own, and warns that it can
            hang the machine or lose data.
          </p>
        ),
      },
    ],
  },
} satisfies Record<string, Room>;

const ROOM_BY_SLUG = new Map<string, Room>(Object.entries(ROOMS));

export const roomOf = (slug: string) => ROOM_BY_SLUG.get(slug);

export const checkedOn = (room: Room) => room.checked ?? ROOMS_CHECKED;
