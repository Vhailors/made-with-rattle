import type { ReactNode } from "react";

import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

const GUIDE = upstreamFile("rattle/docs/GUIDE.md");

const REFERENCE = upstreamFile("rattle/docs/REFERENCE.md");

function Sheet({ head, rows }: { head: readonly [string, string]; rows: readonly (readonly [string, ReactNode])[] }) {
  return (
    <div className="tablewrap">
      <table className="cmp">
        <thead>
          <tr>
            <th scope="col">{head[0]}</th>
            <th scope="col">{head[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([code, meaning]) => (
            <tr key={code}>
              <th scope="row">
                <code>{code}</code>
              </th>
              <td>{meaning}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const cheatSheet: Guide = {
  slug: "cheat-sheet",
  name: "Rattle cheat sheet",
  heading: "Rattle cheat sheet: commands, clauses and proof obligations",
  title: "Rattle cheat sheet: syntax, contracts and commands",
  description:
    "Rattle on one page: the build commands, the files of a crate, every common contract clause, the signs in it, and what each operator asks you to prove.",
  lede: (
    <>
      One page to keep open while you write Rattle: commands, files, clauses, signs, and what each operator makes you prove.
      Everything is from the official guide and reference, which warn that the contract syntax is still changing.
    </>
  ),
  sections: [
    {
      id: "commands",
      heading: "Which commands build and check Rattle?",
      body: (
        <>
          <p>
            <code>bazel build</code> builds a crate and checks every proof in it; the build fails unless they pass. The other
            commands trade that guarantee for speed. All are in <a href={GUIDE}>the guide</a>, and{" "}
            <Link href="/rattle/install">How to install Rattle</Link> covers the setup.
          </p>
          <Sheet
            head={["Command", "What it does"]}
            rows={[
              ["bazel build //PACKAGE:NAME", "Builds and verifies the crate"],
              ["bazel run //PACKAGE:NAME", "Verifies the program, then runs it"],
              ["bazel run //PACKAGE:NAME.dev", "Rechecks only what changed; gives no verdict"],
              ["… .dev -- --only PREFIX", "Rechecks only the functions with that prefix"],
              ["rattle build --unproved", "Skips every proof and every guarantee; works without Bazel"],
              ["rattle build --unproved --watch", "The same, again after each change"],
            ]}
          />
        </>
      ),
    },
    {
      id: "files",
      heading: "What are the files of a Rattle crate?",
      body: (
        <>
          <p>
            A Rattle crate keeps code, specifications and proofs apart, so a reader can check what it promises and skip how it
            is proved. <a href={GUIDE}>The guide</a> names these paths:
          </p>
          <Sheet
            head={["Path", "What it holds"]}
            rows={[
              ["src/", "Code with contracts, in .rt files; code without them may be .rs"],
              ["specs/", "Definitions the contracts use, in AnTT. Read these."],
              ["proofs/", "Proofs. AnTT reads these for you."],
              ["proofs/Invariants.antt", "Loop invariants and measures"],
              ["lemmas/", "Proofs other crates may import"],
              ["BUILD.bazel", "The rattle_library or rattle_binary rule"],
            ]}
          />
        </>
      ),
    },
    {
      id: "clauses",
      heading: "What are the clauses of a Rattle contract?",
      body: (
        <>
          <p>
            <code>requires</code> and <code>ensures</code> are the two you need first. The rest cover panics, endings, threads
            and input or output. Clauses go after the return type, in any order. The full list is in{" "}
            <a href={REFERENCE}>the reference</a>.
          </p>
          <Sheet
            head={["You write", "It means"]}
            rows={[
              ["requires { P }", "Every verified caller proves P"],
              ["ensures { Q }", "Q holds if the function returns"],
              ["#[never_panics]", "It does not panic"],
              ["#[total]", "It does not panic, and it ends"],
              ["#[partial]", "Opts one function out of a crate that is #![total]"],
              ["#[unconfined]", "It may exit and do any input or output"],
              ["total_if { P }", "It ends if P holds"],
              ["panics_only_if { P }", "If it panics, P holds"],
              ["always io { P }", "P holds after each system call it makes"],
              ["ghost limit: { ℕ }", "A parameter that only clauses see"],
              ["prove! { P };", "Proves P here once, so later goals can use it"],
            ]}
          />
        </>
      ),
    },
    {
      id: "signs",
      heading: "What do the signs in a Rattle clause mean?",
      body: (
        <>
          <p>
            A clause is written in AnTT, so it uses mathematical signs and applies functions without parentheses:{" "}
            <code>specs.larger x y</code>. Numbers are unbounded and a <code>Vec</code> is a list. The meanings are from{" "}
            <a href={GUIDE}>the guide</a>.
          </p>
          <Sheet
            head={["Sign", "It means"]}
            rows={[
              ["≡", "equals"],
              ["×", "and"],
              ["⊎", "or"],
              ["→", "implies"],
              ["⊤ and ⊥", "always true, never true"],
              ["λ x. e", "a function of x, like |x| e"],
              ["ℕ and ℤ", "natural numbers, integers"],
              ["x <ℤ pos 100", "less than, for signed integers"],
              ["xs ++ [ v ]", "a list with v at the end"],
              ["result", "the return value"],
              ["x.now", "the value a shared reference points to"],
              ["x.old, x.new", "the value behind a mutable reference, before and after"],
            ]}
          />
        </>
      ),
    },
    {
      id: "operators",
      heading: "What does each Rattle operator ask you to prove?",
      body: (
        <>
          <p>
            Rattle has no overflow or bounds check while the program runs. Each operator below asks for a proof instead. In the
            Rust dialect, <code>#![dialect(Rust)]</code>, they panic as in Rust and ask for nothing. This table is from{" "}
            <a href={GUIDE}>the guide</a>.
          </p>
          <Sheet
            head={["You write", "You prove"]}
            rows={[
              ["a + b, a - b, a * b, -a", "It does not overflow"],
              ["a / b, a % b", "b is not zero, and the quotient does not overflow"],
              ["a << n, a >> n", "n is not negative and is below the number of bits"],
              ["a[i]", "i is in bounds"],
              ["&a[i..j]", "The range is in bounds and, in text, on character boundaries"],
              ["n as u8", "The number fits"],
              ["f32 or f64 arithmetic", "The result is not NaN"],
            ]}
          />
          <p>
            To allow the case, use another method or type: <code>wrapping_add</code> wraps, and{" "}
            <code>std::num::MaybeNan&lt;f64&gt;</code> may hold a NaN.
          </p>
        </>
      ),
    },
    {
      id: "proofs",
      heading: "What are the first words of a Rattle proof?",
      body: (
        <>
          <p>
            Start with <code>?</code>. It marks a missing part of a proof, and the build prints the goal and the known facts
            there. Most first proofs then need only a branch and one tactic. The primer has{" "}
            <a href={upstreamFile("antt/docs/primer-tactics.md")}>a page on tactics</a>.
          </p>
          <Sheet
            head={["You write", "It does"]}
            rows={[
              ["?", "Leaves a hole and prints its goal"],
              ["{! e !}", "A hole that also says whether e fits"],
              ["known.if-x-y.branch", "Says which way that if went"],
              ["elim v [ p ↦ e | … ]", "Goes through the cases, like match"],
              ["grind_qf", "Searches with equalities and arithmetic"],
              ["omega", "Proves goals of linear arithmetic"],
              ["refl", "Proves that two things that compute to the same are equal"],
            ]}
          />
        </>
      ),
    },
  ],
  sources: [
    { label: "A guide to Rattle", url: GUIDE },
    { label: "Rattle reference", url: REFERENCE },
    { label: "AnTT, primer: tactics", url: upstreamFile("antt/docs/primer-tactics.md") },
  ],
  checked: "2026-12-22",
};
