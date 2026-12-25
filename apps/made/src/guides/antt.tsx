import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

const README = upstreamFile("antt/README.md");

export const antt: Guide = {
  slug: "antt",
  name: "What AnTT is",
  heading: "What is AnTT, Rattle's proof assistant?",
  title: "What is AnTT? The proof assistant behind Rattle",
  description:
    "AnTT is the proof assistant in which Rattle's contracts and proofs are written. What it is, how it relates to Agda and Lean, and how to build and use it.",
  lede: (
    <>
      AnTT, said &ldquo;ant&rdquo;, is Anthropic&apos;s proof assistant. Rattle&apos;s contracts and proofs are written in it,
      and it checks every one of them. It also works by itself: it has checked a translation of nearly all of Mathlib,
      Lean&apos;s library of mathematics.
    </>
  ),
  sections: [
    {
      id: "what",
      heading: "What is AnTT used for?",
      body: (
        <>
          <p>
            AnTT is a proof assistant: you state a theorem, write its proof, and AnTT checks it. In Rattle it has three jobs.
            It is the language of the <code>requires</code> and <code>ensures</code> clauses, the language of the proofs, and
            the program that decides whether a build passes. <a href={README}>Its README</a> describes the design.
          </p>
          <p>
            It also runs programs. The Rattle compiler is written in Rattle, so AnTT runs a small first compiler that builds the
            real one.
          </p>
        </>
      ),
    },
    {
      id: "theory",
      heading: "How does AnTT differ from Agda and Lean?",
      body: (
        <>
          <p>
            AnTT implements Cartesian cubical type theory and looks most like Agda. Unlike Cubical Agda, it has a small kernel
            that rechecks each term. Unlike Lean, its tactics have no goal state that changes as you go, and classical axioms
            are off until a project allows them. All of this is in <a href={README}>its README</a>.
          </p>
          <p>
            In use, that means you write terms and leave holes, <code>?</code>, whose goals AnTT prints. Tactics such as{" "}
            <code>rw</code>, <code>simp</code>, <code>omega</code> and <code>grind</code> are parts of a term. Definitions stay
            closed unless a proof asks to unfold them, which keeps checking fast in large projects.
          </p>
        </>
      ),
    },
    {
      id: "example",
      heading: "What does AnTT code look like?",
      body: (
        <>
          <p>
            Like Agda with Rust&apos;s modules. This example from <a href={README}>AnTT&apos;s README</a> sums an unordered
            collection of numbers. The last line of <code>sum</code> proves that the order makes no difference:
          </p>
          <pre className="code">
            <code>{`data Bag : Type 0 where
  [] : Bag
  ◌∷◌ : ℕ → Bag → Bag
  -- A path constructor establishing that Bag is unordered
  swap : (x y : ℕ) (xs : Bag) → x ∷ y ∷ xs ≡ y ∷ x ∷ xs

sum : Bag → ℕ
sum [] = zero
sum (x ∷ xs) = x + sum xs
sum (swap x y xs i) = add_left_comm x y (sum xs) i`}</code>
          </pre>
          <p>The excerpt leaves out its imports, one line that declares the operator and four comments.</p>
        </>
      ),
    },
    {
      id: "scale",
      heading: "Can AnTT check large proofs?",
      body: (
        <>
          <p>
            Yes, by its makers&apos; preliminary figures. AnTT checks a translation of nearly all of Mathlib, over 230,000
            theorems, in about six minutes on 16 cores. It has also checked a translated Lean proof of the Generalized Riemann
            Hypothesis, 1.4 GB of proof terms, which <a href={upstreamFile("README.md")}>the README</a> says has not been
            peer-reviewed.
          </p>
          <p>
            Both have datasheets here: <Link href="/p/mathlib">Mathlib in AnTT</Link> and{" "}
            <Link href="/p/grh">the GRH proof</Link>.
          </p>
        </>
      ),
    },
    {
      id: "install",
      heading: "How do I install AnTT without Rattle?",
      body: (
        <>
          <p>
            Build it with Cargo. You need rustup and a C compiler, about 15 minutes and 9 GiB of memory. Its authors have tested
            it widely only on x86-64 Linux. From the repository&apos;s <code>antt</code> folder, <a href={README}>the README</a>{" "}
            gives this command:
          </p>
          <pre className="term">
            <code>cargo build --release -p antt -p antt-core</code>
          </pre>
          <p>
            Then read <a href={upstreamFile("antt/docs/primer.md")}>the primer</a>. <code>antt check --allow-holes FILE</code>{" "}
            shows the goals of one file, and <code>antt lsp</code> is a language server for editors. Unofficial packages exist
            too, such as <Link href="/p/antt">one on npm</Link>.
          </p>
        </>
      ),
    },
    {
      id: "trust",
      heading: "Can I trust AnTT's answers?",
      body: (
        <p>
          With care. AnTT is new, unaudited and has known holes, says <a href={upstreamFile("README.md")}>the README</a>. It
          has two kernels: a fast one that gives the everyday answer, and a slow one whose rules were verified in Lean, by a
          proof that is not published. For a theorem that matters, recheck with the slow kernel, <code>antt-core</code>, and a
          fresh cache.
        </p>
      ),
    },
  ],
  sources: [
    { label: "AnTT, README", url: README },
    { label: "AnTT, primer", url: upstreamFile("antt/docs/primer.md") },
    { label: "AnTT, overview", url: upstreamFile("antt/docs/overview.md") },
    { label: "Mathlib and the Generalized Riemann Hypothesis in AnTT", url: upstreamFile("antt/mathlib/README.md") },
  ],
  checked: "2026-12-22",
};
