import Link from "next/link";

import { SHOW_URL } from "@rattle/catalogue/sites";

import { upstreamFile, type Guide } from "./guide";

const VERUS = "https://verus-lang.github.io/verus/guide/overview.html";

const LEAN = "https://lean-lang.org/about/";

const DAFNY = "https://dafny.org/";

const AWS_DAFNY = "https://github.com/aws/aws-encryption-sdk";

const AWS_VERUS = "https://www.amazon.science/blog/formally-verifying-authorization-decisions-with-verus";

export const vsProvers: Guide = {
  slug: "vs-lean-dafny-verus",
  name: "Rattle, Lean, Dafny and Verus",
  heading: "Rattle vs Lean, Dafny and Verus",
  title: "Rattle vs Lean, Dafny and Verus: which one to use",
  description:
    "Four ways to prove that a program is right, compared by what you write, who finds the proof and how far down it reaches. With when to pick each one.",
  lede: (
    <>
      Pick Lean for mathematics and general proof, Dafny for a gentle start with strong automation, and Verus to verify code
      that stays Rust. Pick Rattle to study proofs that continue past the compiler to an x86-64 executable. Of the four, only
      Rattle calls itself an unmaintained research preview.
    </>
  ),
  sections: [
    {
      id: "side-by-side",
      heading: "How do Rattle, Lean, Dafny and Verus compare?",
      body: (
        <>
          <p>
            They share an idea: a machine checks a proof about your code. They differ in the language you write, in how much
            of the proof is found for you, and in what sits between the proof and the running program. Each cell comes from
            that project&apos;s own pages: <a href={upstreamFile("README.md")}>Rattle</a>, <a href={LEAN}>Lean</a>,{" "}
            <a href={DAFNY}>Dafny</a> and <a href={VERUS}>Verus</a>.
          </p>
          <div className="tablewrap">
            <table className="cmp">
              <thead>
                <tr>
                  <th scope="col" />
                  <th scope="col">Rattle</th>
                  <th scope="col">Lean</th>
                  <th scope="col">Dafny</th>
                  <th scope="col">Verus</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">What it is</th>
                  <td>A systems language with proofs</td>
                  <td>A programming language and proof assistant</td>
                  <td>A verification-aware programming language</td>
                  <td>A tool that verifies Rust code</td>
                </tr>
                <tr>
                  <th scope="row">You write proofs in</th>
                  <td>AnTT, a separate language</td>
                  <td>Lean itself</td>
                  <td>Dafny itself</td>
                  <td>Rust syntax, extended by macros</td>
                </tr>
                <tr>
                  <th scope="row">Who finds the proof</th>
                  <td>You, with tactics</td>
                  <td>You, with tactics and automation</td>
                  <td>Mostly its automatic verifier</td>
                  <td>Mostly the Z3 solver</td>
                </tr>
                <tr>
                  <th scope="row">What runs</th>
                  <td>An x86-64 Linux executable</td>
                  <td>Lean programs</td>
                  <td>C#, Java, JavaScript, Go or Python made from Dafny</td>
                  <td>Rust, through the usual compiler</td>
                </tr>
                <tr>
                  <th scope="row">Does the proof cover the compiler?</th>
                  <td>From MIR to the executable, without foreign code</td>
                  <td>Not stated on its about page</td>
                  <td>Not stated on its home page</td>
                  <td>No, the guide rules it out for now</td>
                </tr>
                <tr>
                  <th scope="row">Standing</th>
                  <td>Research preview, not maintained</td>
                  <td>In active use, with Mathlib</td>
                  <td>In use in teaching and industry</td>
                  <td>In active development</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: "projects",
      heading: "Which one has real projects?",
      body: (
        <>
          <p>
            Lean, Dafny and Verus do. Rattle came out in December 2026, so its projects are demonstrations. One of each:
          </p>
          <ul className="guide__list">
            <li>
              Lean: <a href={LEAN}>Mathlib</a>, the shared library of mathematics.
            </li>
            <li>
              Dafny: <a href={AWS_DAFNY}>the AWS Encryption SDK</a>, which encrypts data in the caller&apos;s own program.
            </li>
            <li>
              Verus: <a href={AWS_VERUS}>the engine that authorizes requests to AWS</a>, with its key parts proved.
            </li>
            <li>
              Rattle: <Link href="/p/zlib">zlib</Link>, a compressor and decompressor from its own examples, proved down to the
              x86 bytes.
            </li>
          </ul>
          <p>
            The exhibition <a href={`${SHOW_URL}/rattle-verus-dafny-projects`}>looks at the last three one by one</a>.
          </p>
        </>
      ),
    },
    {
      id: "lean",
      heading: "Should I use Rattle or Lean?",
      body: (
        <>
          <p>
            Use Lean, a programming language and proof assistant, for mathematics, for proofs about models and for a mature
            community. Use Rattle when the program itself is the subject: Rust-like code with memory, threads and system
            calls. <a href={LEAN}>Lean&apos;s site</a> describes Mathlib, its library of over a million lines.
          </p>
          <p>
            The two meet. Rattle&apos;s repository holds a translation of nearly all of{" "}
            <Link href="/p/mathlib">Mathlib into AnTT</Link>, and its x86 model exists in both Lean and AnTT. New to proof?
            Lean has more to learn from. Rattle&apos;s own zlib repeats an experiment first done in Lean, so{" "}
            <Link href="/p/zlib">its datasheet</Link> is a fair place to compare styles.
          </p>
        </>
      ),
    },
    {
      id: "dafny",
      heading: "Should I use Rattle or Dafny?",
      body: (
        <>
          <p>
            Use Dafny if you want to state pre- and postconditions and have a verifier do most of the proof, then compile to
            C#, Java, JavaScript, Go or Python. <a href={DAFNY}>Its site</a> offers a VS Code extension, a book and a
            reference manual. Use Rattle if you need low-level control and a proof about the machine code.
          </p>
          <p>
            The contract words are nearly the same: both have <code>requires</code> and <code>ensures</code>. Learning them in
            Dafny first is not wasted. In Rattle you then also learn AnTT, because goals the default tactic cannot close are
            yours to prove.
          </p>
        </>
      ),
    },
    {
      id: "verus",
      heading: "Should I use Rattle or Verus?",
      body: (
        <>
          <p>
            Use Verus if the code is Rust and has to stay Rust. It checks specifications written in Rust syntax with an
            automatic solver, and the usual compiler builds the program. <a href={VERUS}>Its guide</a> says that verifying the
            verifier, or the Rust and LLVM compilers, is not planned at present. Rattle covers that last stretch.
          </p>
          <p>
            Rattle pays for it with a new language, a new standard library and proofs you often write by hand. Verus also has
            a playground in the browser, linked from <a href="https://github.com/verus-lang/verus">its repository</a>, so it is quicker to try.
          </p>
        </>
      ),
    },
    {
      id: "trust",
      heading: "Which one leaves the least to trust?",
      body: (
        <p>
          There is no single order, because each project trusts different things. Rattle removes the compiler&apos;s backend
          from the list, but keeps its front end, a new proof checker and a model of x86 and Linux. AnTT&apos;s authors note
          that Lean&apos;s independent checkers are{" "}
          <a href={upstreamFile("antt/docs/overview.md")}>the strongest in their comparison</a>. Read{" "}
          <Link href="/rattle/what-a-proof-guarantees">what a Rattle proof trusts</Link> before you rely on it.
        </p>
      ),
    },
  ],
  sources: [
    { label: "Rattle, repository README", url: upstreamFile("README.md") },
    { label: "AnTT overview, comparison with other proof assistants", url: upstreamFile("antt/docs/overview.md") },
    { label: "Lean, about", url: LEAN },
    { label: "Dafny, home page", url: DAFNY },
    { label: "Verus guide, overview", url: VERUS },
    { label: "AWS Encryption SDK for Dafny, README", url: AWS_DAFNY },
    { label: "Amazon Science, Formally verifying authorization decisions with Verus", url: AWS_VERUS },
    { label: "Verus, repository", url: "https://github.com/verus-lang/verus" },
  ],
  checked: "2026-12-26",
};
