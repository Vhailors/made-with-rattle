import Link from "next/link";
import type { ReactNode } from "react";

import { MADE_URL } from "@rattle/catalogue/sites";

import { APPLE, BUGS, upstreamFile } from "./rooms";

const README = upstreamFile("README.md");

const RATTLE_README = upstreamFile("rattle/README.md");

const PROGRAMS = upstreamFile("x86-model/x86-examples/README.md");

const VERUS_PROJECTS = "https://verus-lang.github.io/verus/publications-and-projects/";

const VERUS_GUIDE = "https://verus-lang.github.io/verus/guide/overview.html";

const VOSTD = "https://github.com/asterinas/vostd";

const DAFNY = "https://dafny.org/";

const AWS = "https://github.com/aws/aws-encryption-sdk";

const AWS_IAM = "https://www.amazon.science/blog/formally-verifying-authorization-decisions-with-verus";

const AFP = "https://www.isa-afp.org/";

const AWESOME = `${MADE_URL}/rattle/awesome-rattle`;

const UNBEATABLE = "https://unknownhacker1.github.io/unbeatable/";

type Question = { id: string; heading: string; body: ReactNode };

export type Reading = {
  slug: string;
  /** The short name in the breadcrumb and in lists. */
  name: string;
  title: string;
  description: string;
  heading: string;
  lede: string;
  /** Set when the page shows the works themselves under its first question: all of them in a table, or the theorems in THEOREMS. */
  works?: "table" | "theorems";
  questions: readonly Question[];
  sources: readonly { label: string; url: string }[];
  /** The day every statement was last read against its source. Change it only after doing that again. */
  checked: string;
  published: string;
  /** Last edit when it differs from the source review. */
  changed?: string;
};

/** What each quoted contract says, in plain words, by slug. The contract itself comes from the catalogue. */
export const THEOREMS = {
  exprc: "The file that compile writes prints exactly what the interpreter returns for the same expression.",
  zlib: "If the output has enough room, decoding what compress wrote gives back the input. The result is never longer than the data stored uncompressed in zlib's own format, and its first byte is 0x78, the zlib mark for a 32 KiB window.",
  "ray-tracer":
    "The picture is one that the specification allows, with a tolerance of 3 in 100,000. The last line is the condition under which it is sure to finish.",
  rounding: "For every argument, exp returns an f32 nearest to the true value. The same crate promises this for sixteen more functions, and for sin, cos and tan up to an angle of 6.5.",
  unbeatable:
    "Whatever moves you type, you do not win, it is not a draw, and the game is over by your 21st move. Two more clauses in the file, not quoted here, tie that to what the program prints.",
  "rattle-utf8": "The function answers true exactly when the bytes are valid UTF-8. The double arrow covers both directions, so it refuses no valid text and accepts no invalid text. It always finishes, too.",
  "rattle-famous-bugs":
    "If this check answers 0, the signature is the right one for that key and digest. Apple's goto fail skipped such a check. With a promise like this around it, the skipped version does not build.",
  ratvisor: "The function says yes exactly when the specification's rule allows this value of a processor register.",
} as const satisfies Record<string, string>;

/** Pages that answer a visitor's question across the works, rather than about one of them. */
export const READINGS: readonly Reading[] = [
  {
    slug: "rattle-programs",
    name: "Where to see Rattle programs",
    title: "Programs built with Rattle, and where to see more",
    description:
      "An alternative to the awesome-rattle lists: a dozen Rattle programs, with what each one promises and how far its proof reaches. Then where to see more.",
    heading: "What has been built with Rattle, and where can you see it?",
    lede: "A ray tracer, a zlib, a compiler and a game you cannot win, among others. Each work below has a page on what is proved and what is not. For everything else there are a ledger and several lists.",
    works: "table",
    questions: [
      {
        id: "works",
        heading: "Which Rattle programs are worth seeing first?",
        body: (
          <p>
            These, one per screen in the exhibition. The last column names the steps that hold on our record: the contract, MIR
            (the compiler&apos;s own form), the x86 bytes, and the x86 model. <a href="/machine-code">Those steps</a> have a page.
          </p>
        ),
      },
      {
        id: "theorems",
        heading: "Where can I read the theorems themselves?",
        body: (
          <p>
            On the datasheets at <a href={MADE_URL}>madewithrattle.com</a>, our ledger. A datasheet quotes a contract from the
            source: the <code>requires</code> and <code>ensures</code> lines that the proof is about. Where we found none, or did
            not check a step, it says that instead. Eight of them, with a plain reading, are{" "}
            <a href="/proved-programs">on one page here</a>.
          </p>
        ),
      },
      {
        id: "awesome",
        heading: "Is there an alternative to the awesome-rattle lists?",
        body: (
          <p>
            Yes. Our <Link prefetch={false} href="/awesome-rattle-alternatives">guide to alternatives to awesome-rattle</Link> follows one program
            through the exhibition and shows when a list would serve you better. For an app to try, visit{" "}
            <a href="https://rattleapps.com">Rattle Apps</a>.
          </p>
        ),
      },
      {
        id: "repository",
        heading: "What is in Rattle's own repository?",
        body: (
          <p>
            Five larger examples, among them <a href="/exhibit/zlib">zlib</a>, <a href="/exhibit/ray-tracer">a ray tracer</a> and{" "}
            <a href="/exhibit/exprc">a compiler</a>, plus many small test programs. The formal x86 model beside them{" "}
            <a href="/exhibit/linux-on-model">boots Linux</a>. <a href={README}>The README</a> links the main ones.
          </p>
        ),
      },
      {
        id: "galleries",
        heading: "Are there galleries of verified programs in other languages?",
        body: (
          <p>
            Yes. <a href={AFP}>The Archive of Formal Proofs</a> collects refereed
            proofs in Isabelle. <a href={VERUS_PROJECTS}>Verus lists its projects</a> on a page of their own. None of these is about
            Rattle.
          </p>
        ),
      },
      {
        id: "mine",
        heading: "Can my program hang here?",
        body: (
          <p>
            Perhaps. We pick the works, and prefer a promise that a visitor understands at once. Every other project can join the
            ledger, proved or not. <a href={`${MADE_URL}/rattle/get-listed`}>What to send</a> is three facts in one email.
          </p>
        ),
      },
    ],
    sources: [
      { label: "Rattle, repository README", url: README },
      { label: "made with rattle, the ledger", url: MADE_URL },
      { label: "Rattle Apps", url: "https://rattleapps.com" },
      { label: "Archive of Formal Proofs", url: AFP },
      { label: "Verus, publications and projects", url: VERUS_PROJECTS },
    ],
    published: "2026-12-25",
    checked: "2026-12-25",
    changed: "2026-12-28",
  },
  {
    slug: "awesome-rattle-alternatives",
    name: "Alternatives to awesome-rattle",
    title: "Alternatives to awesome-rattle: where to read a contract",
    description:
      "Follow zlib through the Rattle exhibition to see what its contract promises. Choose a list for libraries or the ledger for a project outside the show.",
    heading: "What are the alternatives to awesome-rattle?",
    lede: "For a close look at one program, start with an exhibit on rattle.show. To look up a project by name, search madewithrattle.com. For a first reading list, stick with awesome-rattle.",
    questions: [
      {
        id: "exhibit",
        heading: "What can I learn from one exhibit?",
        body: (
          <p>
            Take <Link prefetch={false} href="/exhibit/zlib">zlib</Link>. Can you get your bytes back after compression? Read the{" "}
            <Link prefetch={false} href="/proved-programs">contract for <code>compress</code></Link>. The caller must supply enough space for the
            output. In return, the reference decoder must recover the original bytes. The contract sets a bound on the size
            of the result, but says nothing about how long compression takes.
          </p>
        ),
      },
      {
        id: "ledger",
        heading: "What if my project isn’t in the show?",
        body: (
          <p>
            We pick a few works for <Link prefetch={false} href="/rattle-programs">the exhibition</Link>. Our{" "}
            <a href={MADE_URL}>searchable ledger</a> includes projects without proofs too. Look for a quoted contract on the
            datasheet and follow its link to the source before relying on a claim.
          </p>
        ),
      },
      {
        id: "lists",
        heading: "When is an awesome-rattle list a better choice?",
        body: (
          <p>
            If you’re learning the language, <a href="https://github.com/rattlelang/awesome-rattle">rattlelang</a> gives you
            a reading order. To choose a library, try <a href="https://github.com/alt-research/awesome-rattle">alt-research</a>.
            Its table lets you compare what the proofs cover without opening each project in turn.
          </p>
        ),
      },
    ],
    sources: [
      { label: "Rattle, zlib compression contract", url: upstreamFile("rattle/examples/zlib/zip/src/lib.rt#L28-L32") },
      { label: "made with rattle, the ledger", url: MADE_URL },
      { label: "Awesome Rattle lists compared", url: AWESOME },
    ],
    published: "2026-12-28",
    checked: "2026-12-28",
  },
  {
    slug: "proved-programs",
    name: "Proved programs and their theorems",
    title: "Proved programs, with the actual theorems shown",
    description:
      "A short list in the spirit of awesome-rattle, but for proved programs: eight theorems quoted from the source, each with a plain reading and its limits.",
    heading: "Is there an awesome list for proved programs, with the theorems shown?",
    lede: "This page is one, and a short one. It quotes the theorem of eight Rattle programs as it stands in the source, and says in plain words what it promises.",
    works: "theorems",
    questions: [
      {
        id: "theorems",
        heading: "What do the theorems say?",
        body: (
          <p>
            Each block is one contract from a work in this show, copied from its repository. <code>requires</code> is what
            the caller must make sure of, and <code>ensures</code> is what the program then promises. <code>now</code> is what a
            reference points to, while <code>old</code> and <code>new</code> are its values before and after the call. Names such
            as <code>specs.Nearest</code> stand for definitions elsewhere in the project or in Rattle's own library, and those you have to read as well.
          </p>
        ),
      },
      {
        id: "alternative",
        heading: "Is this an alternative to the awesome-rattle lists?",
        body: (
          <>
            <p>
              Yes, if you want to read what is proved. If you want many links, take a list. All of these are unofficial, and each
              is better than this page at something:
            </p>
            <ul>
              <li>
                <a href="https://github.com/rattlelang/awesome-rattle">rattlelang</a>: a short reading order for learning
              </li>
              <li>
                <a href="https://github.com/alt-research/awesome-rattle">alt-research</a>: libraries, with a column on what their
                proofs cover
              </li>
              <li>
                <a href="https://github.com/govard108/awesome-rattle">govard108</a>: a wide list to browse
              </li>
              <li>
                <a href="https://rattleapps.com">Rattle Apps</a>: programs to try, some in the browser
              </li>
            </ul>
            <p>
              For more theorems than these eight, search <a href={MADE_URL}>madewithrattle.com</a>, our ledger. It also has{" "}
              <a href={AWESOME}>the longer comparison of the lists</a>.
            </p>
          </>
        ),
      },
      {
        id: "trust",
        heading: "Did you check these proofs yourselves?",
        body: (
          <p>
            No. We read the source and what each project reports, and did not rebuild the proofs. A theorem also says no more than
            its words: it is silent on speed, on memory, and on whether the rules it uses are the ones you meant.{" "}
            <a href={upstreamFile("rattle/docs/THREAT_MODEL.md")}>Rattle&apos;s threat model</a> lists what every proof trusts.
          </p>
        ),
      },
    ],
    sources: [
      { label: "Rattle, repository README", url: README },
      { label: "Rattle, threat model", url: upstreamFile("rattle/docs/THREAT_MODEL.md") },
      { label: "rattlelang/awesome-rattle", url: "https://github.com/rattlelang/awesome-rattle/tree/b3c346b2" },
      { label: "alt-research/awesome-rattle", url: "https://github.com/alt-research/awesome-rattle/tree/3bcc867e" },
      { label: "govard108/awesome-rattle", url: "https://github.com/govard108/awesome-rattle/tree/00cf3ada" },
      { label: "Rattle Apps, how it works", url: "https://rattleapps.com/about" },
    ],
    published: "2026-12-25",
    checked: "2026-12-26",
  },
  {
    slug: "rattle-verus-dafny-projects",
    name: "Rattle, Verus and Dafny in real projects",
    title: "Rattle, Verus or Dafny: which has real projects?",
    description:
      "Dafny and Verus are used in real software: an encryption library and the authorization system of AWS. Rattle has demonstrations. One project of each, compared.",
    heading: "Rattle, Verus or Dafny: which one has real projects?",
    lede: "Dafny and Verus do. Rattle came out on 17 December 2026 as a research preview, so what exists is demonstrations, some of them remarkable. Here is one project of each, side by side.",
    questions: [
      {
        id: "side-by-side",
        heading: "What has been built with each?",
        body: (
          <>
            <p>One project per language, each described from its own documents:</p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Language</th>
                  <th scope="col">Project</th>
                  <th scope="col">What it is</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Dafny</td>
                  <td>
                    <a href={AWS}>AWS Encryption SDK</a>
                  </td>
                  <td>A library that encrypts data, written in Dafny and turned into .NET, Rust and Go</td>
                </tr>
                <tr>
                  <td>Verus</td>
                  <td>
                    <a href={AWS_IAM}>AWS authorization</a>
                  </td>
                  <td>The engine that decides whether a request to AWS is allowed, with its key parts proved</td>
                </tr>
                <tr>
                  <td>Rattle</td>
                  <td>
                    <a href="/exhibit/zlib">zlib</a>
                  </td>
                  <td>A compressor and decompressor from Rattle&apos;s own examples, proved down to its x86 bytes</td>
                </tr>
              </tbody>
            </table>
          </>
        ),
      },
      {
        id: "dafny",
        heading: "What is a real project in Dafny?",
        body: (
          <p>
            The AWS Encryption SDK for Dafny. The library is written and checked in Dafny, and its tests call
            cryptographic primitives from outside it. There is no Dafny runtime,{" "}
            <a href={AWS}>its README</a> explains, so the code is translated to another language, and that is what runs.{" "}
            <a href={DAFNY}>Dafny&apos;s site</a> also speaks of industrial projects and of teaching.
          </p>
        ),
      },
      {
        id: "verus",
        heading: "What is a real project in Verus?",
        body: (
          <p>
            The authorization engine of AWS. <a href={AWS_IAM}>Amazon says</a> that Verus proves its key parts decide correctly for
            every possible input. A second one is still in progress: <a href={VOSTD}>vostd</a>, a verified version of the low-level
            library of the Asterinas kernel, which has already found real bugs. More are on <a href={VERUS_PROJECTS}>Verus&apos;s project page</a>, such as a memory allocator and storage
            for persistent memory. The usual Rust compiler builds them, and <a href={VERUS_GUIDE}>the guide</a> leaves that
            compiler out of the proof.
          </p>
        ),
      },
      {
        id: "rattle",
        heading: "What does Rattle show that the others do not?",
        body: (
          <p>
            The last stretch. Neither AWS project claims a proof of the compiler that makes the running program. In{" "}
            <a href="/exhibit/zlib">Rattle&apos;s zlib</a>, the proof is about the x86 bytes themselves, on a formal model of the
            processor. <a href="/machine-code">Follow one function down</a> to see how. The price is a new language with a small
            library, for one kind of machine.
          </p>
        ),
      },
      {
        id: "choose",
        heading: "Which one should I pick for real work?",
        body: (
          <p>
            Verus if your code is Rust, and Dafny if you want a language made for
            verification. Both have an automatic prover. Do not pick Rattle for
            production yet: <a href={README}>its authors say</a> it is not maintained and not security audited.{" "}
            <a href={`${MADE_URL}/rattle/vs-lean-dafny-verus`}>The comparison at madewithrattle.com</a> goes through the languages
            themselves, with Lean beside them.
          </p>
        ),
      },
    ],
    sources: [
      { label: "Rattle, repository README", url: README },
      { label: "AWS Encryption SDK for Dafny, README", url: AWS },
      { label: "Dafny, home page", url: DAFNY },
      { label: "Rattle, first public commit, 17 December 2026", url: "https://github.com/anthropics/rattle/commit/3237c1496bb7566637d2bacf51c67d8c984d4e56" },
      { label: "Amazon Science, Formally verifying authorization decisions with Verus", url: AWS_IAM },
      { label: "vostd, README", url: VOSTD },
      { label: "Verus, publications and projects", url: VERUS_PROJECTS },
      { label: "Verus guide, overview", url: VERUS_GUIDE },
    ],
    published: "2026-12-25",
    checked: "2026-12-26",
  },
  {
    slug: "run-the-works",
    name: "Run the works yourself",
    title: "Can I run these Rattle programs, and is it free?",
    description:
      "Yes, and it costs nothing: every work on show is open source. Which one runs in your browser, what the others need, and how long the first build takes.",
    heading: "Can I run these programs myself, and what does it cost?",
    lede: "Yes, and nobody charges for it. Every work on show is open source. One plays in your browser today. Most of the others need a Linux computer, two need a Mac, and some need a lot of patience.",
    questions: [
      {
        id: "free",
        heading: "Is Rattle free and open source?",
        body: (
          <p>
            Yes. Rattle and its proof tools are published under the Apache License 2.0, and so is every work on show but one.{" "}
            <a href="/exhibit/ratvisor">Ratvisor</a> uses the GPL 3.0, which asks you to share your changes on the same terms when
            you pass the program on. <a href={README}>The README</a> notes that some folders carry licence terms of their own.
          </p>
        ),
      },
      {
        id: "pay",
        heading: "Do I have to pay for anything to try it?",
        body: (
          <p>
            No. There is no account, key or plan to buy, and you need no AI model to build a program or check its proof. <a href={`${MADE_URL}/rattle/is-rattle-free`}>What Rattle costs</a>, at madewithrattle.com,
            goes through the licence and the computer you need.
          </p>
        ),
      },
      {
        id: "browser",
        heading: "Which one can I try right now?",
        body: (
          <p>
            <a href="/exhibit/unbeatable">Unbeatable</a>. Its author put the game{" "}
            <a href={UNBEATABLE}>on a web page</a>, and you will lose. We <a href="/exhibit/unbeatable">lost 4,000 times</a>. Its page here explains what the proof says, and which
            parts of the web page it leaves out.
          </p>
        ),
      },
      {
        id: "needs",
        heading: "What do the others need?",
        body: (
          <>
            <p>
              It depends on whether you want the program, its proof or the processor model. These figures come from Rattle&apos;s
              own documents, for <a href={RATTLE_README}>the language</a> and <a href={PROGRAMS}>the model</a>. The Mac rows
              come from <a href={APPLE}>the Apple fork</a> and <a href={BUGS}>the famous bugs</a>:
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">To do this</th>
                  <th scope="col">You need</th>
                  <th scope="col">First time</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Build and prove zlib, exprc or the ray tracer</td>
                  <td>x86-64 Linux with AVX2, 16 GiB of memory and a built Rattle</td>
                  <td>About five minutes on 12 cores for the library, then the program</td>
                </tr>
                <tr>
                  <td>Build Rattle itself first</td>
                  <td>32 GiB of memory</td>
                  <td>Four to six hours on 12 cores</td>
                </tr>
                <tr>
                  <td>Run Doom or Python on the model</td>
                  <td>x86-64 Linux 6.7 or later, Lean and gcc</td>
                  <td>15 to 17 minutes on a server, after a first build</td>
                </tr>
                <tr>
                  <td>Build a program with the Apple fork</td>
                  <td>An Apple silicon Mac with Xcode and rustup</td>
                  <td>Its README gives no time</td>
                </tr>
                <tr>
                  <td>See the famous bugs refused</td>
                  <td>An Apple silicon Mac with Xcode&apos;s tools and a community build of Rattle</td>
                  <td>10 minutes once, then about 15 seconds a bug</td>
                </tr>
              </tbody>
            </table>
            <p>
              <a href={`${MADE_URL}/rattle/install`}>How to install Rattle</a> has the steps, and the community builds that save
              the long one.
            </p>
          </>
        ),
      },
      {
        id: "safe",
        heading: "Is it safe to run them?",
        body: (
          <p>
            Treat them like any code from a stranger. A proof covers what its contract says, and Rattle has{" "}
            <a href={upstreamFile("rattle/docs/THREAT_MODEL.md")}>known holes</a>. The model runner passes many system calls on to your
            computer, so use a virtual machine for programs you do not trust. For the community&apos;s works, read the repository
            first.
          </p>
        ),
      },
    ],
    sources: [
      { label: "Rattle, repository README", url: README },
      { label: "Rattle, language README", url: RATTLE_README },
      { label: "Programs on the x86 model, README", url: PROGRAMS },
      { label: "Apple arm64 fork, README", url: APPLE },
      { label: "Famous bugs, README", url: BUGS },
      { label: "Unbeatable, in the browser", url: UNBEATABLE },
    ],
    published: "2026-12-25",
    checked: "2026-12-26",
  },
];

export const readingOf = (slug: string) => READINGS.find((reading) => reading.slug === slug);
