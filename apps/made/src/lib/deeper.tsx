import type { ReactNode } from "react";

import Link from "next/link";

import { upstreamFile } from "@/guides/guide";

/** A question people put about one entry, answered from its own documents. */
export type Deeper = { question: string; answer: ReactNode };

const MATHLIB = upstreamFile("antt/mathlib/README.md");

const ANTT_NPM = "https://github.com/zeroae/antt/blob/f4bbfd928b1fd170d5c99c2a648a3ec5e0b406e4/README.md";

/** The day the answers below last changed. */
export const DEEPER_CHANGED = "2026-12-22";

// The entries that searches for the language land on. Read each answer against
// its links again before you change it.
const DEEPER = {
  compiler: [
    {
      question: "Is the Rattle compiler verified?",
      answer: (
        <p>
          Partly. Its backend, which turns MIR into x86-64 machine code, is proved to keep a program&apos;s behaviour. The front
          end, from source to MIR, is proved memory safe but only trusted to be correct. The <code>rattle</code> executable you
          run is not verified itself, because it links AnTT and musl. <a href={upstreamFile("rattle/README.md")}>The README</a>{" "}
          draws the same line.
        </p>
      ),
    },
    {
      question: "How does Rattle compile itself?",
      answer: (
        <p>
          In stages. The compiler is written in Rattle, so a small first compiler runs inside AnTT and builds it. That build then
          builds the compiler again, until two optimized builds match byte for byte. A first bootstrap takes four to six hours on
          12 cores with 32 GiB of memory, says <a href={upstreamFile("rattle/README.md")}>the README</a>.{" "}
          <Link href="/rattle/install">How to install Rattle</Link> has the steps and the prebuilt options.
        </p>
      ),
    },
    {
      question: "What does the backend's theorem say?",
      answer: (
        <p>
          That the executable is compiled from the program&apos;s MIR: every fair run of the file matches a fair run of the MIR,
          unless the system stops it early. It covers programs without foreign code. Its statement and what it assumes are in{" "}
          <a href={upstreamFile("rattle/compiler/backend/refinement/README.md")}>the refinement README</a>, and{" "}
          <Link href="/rattle/what-a-proof-guarantees">What a proof guarantees</Link> puts it in plain words.
        </p>
      ),
    },
  ],
  mathlib: [
    {
      question: "Why translate Mathlib into AnTT?",
      answer: (
        <p>
          To show that <Link href="/rattle/antt">AnTT</Link>, the proof checker under Rattle, copes with mathematics at full size.
          The folder holds all but 88 of the 230,940 theorems outside Mathlib&apos;s tactics and deprecated names, and AnTT checks
          them in about six minutes on 16 cores, a preliminary figure. <a href={MATHLIB}>Its README</a> says plainly that none of
          it is new mathematics.
        </p>
      ),
    },
    {
      question: "Do the translated theorems say the same as Lean's?",
      answer: (
        <p>
          Nothing proves that they do. AnTT checks that each translated theorem follows from its rules and axioms, not that its
          statement means what Lean&apos;s means. Before you use one, read its statement.{" "}
          <a href={upstreamFile("antt/mathlib/TRUST.md")}>TRUST.md</a> explains how the two were compared and lists the known
          differences.
        </p>
      ),
    },
    {
      question: "Do I need Lean to check it?",
      answer: (
        <p>
          Not for this library. <code>tools/run.sh library - ../work</code> checks it with AnTT alone. You need Lean only for the
          second translation in the same folder, <Link href="/p/grh">the Generalized Riemann Hypothesis proof</Link>, whose terms
          you generate on your own machine. Both are described in <a href={MATHLIB}>the README</a>.
        </p>
      ),
    },
  ],
  grh: [
    {
      question: "Has the Generalized Riemann Hypothesis been proved?",
      answer: (
        <p>
          There is a Lean proof for Dirichlet L-functions that AnTT has also checked, after translation. The upstream README says
          that it has not been peer-reviewed. Two checkers agreeing rules out many mistakes in the steps, but people still have to
          judge the statement and the axioms. <a href={MATHLIB}>The folder&apos;s README</a> credits the proof to Levent Alpöge,
          with Claude.
        </p>
      ),
    },
    {
      question: "What does the AnTT check rest on?",
      answer: (
        <p>
          On a statement of about 50 lines over AnTT&apos;s own real numbers, AnTT&apos;s two kernels, the scripts that run the
          check, and two axioms: excluded middle and a choice function. Lean and the translator are not trusted.{" "}
          <a href={MATHLIB}>The README</a> lists each part, and the statement is{" "}
          <a href={upstreamFile("antt/mathlib/grh/src/Statement.antt")}>one short file</a>.
        </p>
      ),
    },
  ],
  antt: [
    {
      question: "Is this the official AnTT?",
      answer: (
        <p>
          No. It is an unofficial npm package of <Link href="/rattle/antt">AnTT</Link>, the proof assistant that Anthropic
          released with Rattle. The package builds one pinned upstream commit and says that it changes nothing in it. Anthropic
          neither publishes nor supports it, as <a href={ANTT_NPM}>its README</a> states first.
        </p>
      ),
    },
    {
      question: "How do I check a first AnTT file with it?",
      answer: (
        <>
          <p>
            Install it with npm, start a project and check it. These are the commands in <a href={ANTT_NPM}>its README</a>, which
            this site has not run:
          </p>
          <pre className="term">
            <code>{`npm install -g @zeroae/antt
mkdir demo && cd demo
antt init
antt check src`}</code>
          </pre>
        </>
      ),
    },
    {
      question: "Which computers does the package run on?",
      answer: (
        <p>
          Linux on x86-64 or arm64, with glibc 2.35 or newer, and Macs with Apple silicon. Windows has no build, but the Linux
          package works under WSL. Upstream has tested AnTT on x86-64 Linux only, a limit that{" "}
          <a href={ANTT_NPM}>the README</a> repeats.
        </p>
      ),
    },
  ],
} satisfies Record<string, readonly Deeper[]>;

const DEEPER_BY_SLUG = new Map<string, readonly Deeper[]>(Object.entries(DEEPER));

export const deeper = (slug: string) => DEEPER_BY_SLUG.get(slug) ?? [];
