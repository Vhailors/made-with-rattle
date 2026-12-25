import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

const GUIDE = upstreamFile("rattle/docs/GUIDE.md");

export const contracts: Guide = {
  slug: "contracts",
  name: "Write a contract",
  heading: "How to write a Rattle contract",
  title: "Rattle contracts: requires, ensures, total, never_panics",
  description:
    "How a Rattle contract works: requires and ensures clauses, what total and never_panics promise, loop invariants, and a small function proved step by step.",
  lede: (
    <>
      A Rattle contract sits between a function&apos;s signature and its body. <code>requires</code> says what every caller
      must prove first; <code>ensures</code> says what holds when the function returns. The text inside the braces is
      mathematics written in AnTT. It is checked when you build and never runs.
    </>
  ),
  sections: [
    {
      id: "requires-ensures",
      heading: "How do I write a requires and ensures contract?",
      body: (
        <>
          <p>
            Put the clauses of the contract after the return type: <code>requires {"{ P }"}</code> for what callers must
            prove, <code>ensures {"{ Q }"}</code> for what the function promises. In <code>ensures</code>, the return value
            is called <code>result</code>. This is the first example in <a href={GUIDE}>the official guide</a>:
          </p>
          <pre className="code">
            <code>{`#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}`}</code>
          </pre>
          <p>
            Read the clause as &ldquo;the result equals the larger of x and y&rdquo;. <code>specs.larger</code> is a
            definition you write yourself, in the crate&apos;s <code>specs</code> folder. A clause cannot call Rattle
            functions, so this is where a contract gets its words.
          </p>
          <pre className="code">
            <code>{`abbrev pub larger : ℕ → ℕ → ℕ
larger x y = cond (ltb x y) y x`}</code>
          </pre>
        </>
      ),
    },
    {
      id: "notation",
      heading: "What do the symbols in a Rattle contract mean?",
      body: (
        <>
          <p>
            Clauses talk about mathematical values: a <code>u8</code> is a natural number and a <code>Vec</code> is a list.
            Functions are applied without parentheses. These are the signs you meet first, from{" "}
            <a href={GUIDE}>the guide</a>:
          </p>
          <div className="tablewrap">
            <table className="cmp">
              <thead>
                <tr>
                  <th scope="col">You see</th>
                  <th scope="col">It means</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">≡</th>
                  <td>equals</td>
                </tr>
                <tr>
                  <th scope="row">× and ⊎</th>
                  <td>and, or</td>
                </tr>
                <tr>
                  <th scope="row">→</th>
                  <td>implies</td>
                </tr>
                <tr>
                  <th scope="row">ℕ and ℤ</th>
                  <td>natural numbers, integers</td>
                </tr>
                <tr>
                  <th scope="row">x.now</th>
                  <td>the value a shared reference points to</td>
                </tr>
                <tr>
                  <th scope="row">x.old and x.new</th>
                  <td>the value behind a mutable reference before the call, and when the borrow ends</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            So <code>{"ensures { self.new ≡ self.old ++ [ value ] }"}</code> on <code>push</code> says that the new vector is
            the old one with <code>value</code> at the end.
          </p>
        </>
      ),
    },
    {
      id: "total",
      heading: "What do total and never_panics mean in Rattle?",
      body: (
        <>
          <p>
            <code>#[never_panics]</code> promises that the function does not panic. <code>#[total]</code> promises that and
            more: the function also terminates, as long as no thread is starved. A total function does no input or output,
            because a system call may block. <a href={GUIDE}>The guide</a> lists what each mark means:
          </p>
          <div className="tablewrap">
            <table className="cmp">
              <thead>
                <tr>
                  <th scope="col">You write</th>
                  <th scope="col">What it means</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">No contract</th>
                  <td>No undefined behaviour, but it may panic or never return</td>
                </tr>
                <tr>
                  <th scope="row">requires</th>
                  <td>Each verified caller proves it; nothing checks it while the program runs</td>
                </tr>
                <tr>
                  <th scope="row">ensures</th>
                  <td>It holds if the function returns</td>
                </tr>
                <tr>
                  <th scope="row">#[never_panics]</th>
                  <td>It does not panic</td>
                </tr>
                <tr>
                  <th scope="row">#[total]</th>
                  <td>It does not panic, and it ends</td>
                </tr>
                <tr>
                  <th scope="row">#[unconfined]</th>
                  <td>It may exit and do any input or output, such as println!</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>No contract rules out running out of stack, not even a total one.</p>
        </>
      ),
    },
    {
      id: "proof",
      heading: "Where does the proof of a Rattle contract go?",
      body: (
        <>
          <p>
            In the crate&apos;s <code>proofs</code> folder, in AnTT. The compiler turns the contract into goals and prints
            each open one with the facts known at that point. A default tactic can answer the routine goals. For{" "}
            <code>max</code> there is one goal, and <a href={GUIDE}>the guide</a> proves it by looking at both branches of
            the <code>if</code>:
          </p>
          <pre className="code">
            <code>{`pub max {𝓁} : needs.max-needs {𝓁}
max = record { returns = λ known. elim known.if-x-y.branch
    [ inl way ↦ grind_qf | inr way ↦ grind_qf ] }`}</code>
          </pre>
          <p>
            While a proof is unfinished, write <code>?</code> for the missing part and the build prints what belongs there.{" "}
            <code>bazel run //PACKAGE:NAME.dev</code> rechecks only what changed.
          </p>
        </>
      ),
    },
    {
      id: "loops",
      heading: "How do I prove a loop in Rattle?",
      body: (
        <p>
          Give the loop an invariant, a fact that holds on every pass, and a measure, a number that always goes down, if it
          must end. Both go in <code>proofs/Invariants.antt</code>. The invariant has to say enough that, once the loop is
          over, it gives you the <code>ensures</code>. <a href={upstreamFile("rattle/docs/REFERENCE.md")}>The reference</a>{" "}
          has a full example, and <Link href="/first-proof">Your first proof in 14 days</Link> builds one in small steps.
        </p>
      ),
    },
    {
      id: "weak",
      heading: "Can a Rattle contract promise too little?",
      body: (
        <>
          <p>
            Yes, and the build will not warn you. A contract that says only <code>result ≤ 255</code> accepts a function that
            always returns 0. The proof is sound and worth nothing. Before you prove, ask which wrong function would still
            pass, then strengthen the clause until none does.
          </p>
          <p>
            Some clauses also mislead: <code>Some LIMIT</code> in a pattern binds a new name instead of comparing with your
            constant. The upstream <a href={upstreamFile("rattle/docs/THREAT_MODEL_DETAILS.md")}>threat model details</a> list
            the known cases. To see strong and weak contracts from real projects, open{" "}
            <Link href="/kind/library">the libraries in the ledger</Link>.
          </p>
        </>
      ),
    },
  ],
  sources: [
    { label: "A guide to Rattle", url: GUIDE },
    { label: "Rattle reference", url: upstreamFile("rattle/docs/REFERENCE.md") },
    { label: "Threat model, details", url: upstreamFile("rattle/docs/THREAT_MODEL_DETAILS.md") },
  ],
  checked: "2026-12-22",
};
