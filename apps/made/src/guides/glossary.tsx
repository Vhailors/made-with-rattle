import type { ReactNode } from "react";

import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

const GUIDE = upstreamFile("rattle/docs/GUIDE.md");

const THREAT = upstreamFile("rattle/docs/THREAT_MODEL.md");

type Term = { term: string; meaning: ReactNode };

function Terms({ terms }: { terms: readonly Term[] }) {
  return (
    <dl className="facts guide__facts">
      {terms.map(({ term, meaning }) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd>{meaning}</dd>
        </div>
      ))}
    </dl>
  );
}

export const glossary: Guide = {
  slug: "glossary",
  name: "Glossary of Rattle terms",
  heading: "Glossary: the words of Rattle and its proofs, in plain English",
  title: "Rattle glossary: MIR, AnTT, contracts and proofs",
  description:
    "Plain meanings for the words in Rattle's documents: contract, MIR, AnTT, invariant, ghost code, verdict, axiom, trusted base, linear type and more.",
  lede: (
    <>
      Rattle&apos;s documents borrow words from Rust, logic and compiler theory. This page gives each one a plain meaning in a
      sentence or two, in the order you are likely to meet them, with a link to the document that uses it.
    </>
  ),
  sections: [
    {
      id: "contracts",
      heading: "What are the words of a Rattle contract?",
      body: (
        <>
          <p>
            A contract is what a function promises and what it asks for in return. These are the words around it, as{" "}
            <a href={GUIDE}>the official guide</a> uses them. <Link href="/rattle/contracts">How to write a contract</Link>{" "}
            shows them at work.
          </p>
          <Terms
            terms={[
              { term: "Contract", meaning: "The clauses and marks of a function. Together they say what it assumes and what it guarantees." },
              { term: "Precondition", meaning: "What must be true before a call: a requires clause. Every verified caller proves it." },
              { term: "Postcondition", meaning: "What is true once the function returns: an ensures clause." },
              { term: "Specification", meaning: "The definitions a contract is stated with. They live in the specs folder, and you should read them." },
              { term: "Total", meaning: "Never panics and always ends, provided no thread is starved. A total function does no input or output." },
              { term: "Partial correctness", meaning: "The result is right if there is one. The function may still panic or run forever." },
              { term: "Vacuous contract", meaning: "One that is true whatever the code does, such as result ≤ 255 for a u8. It proves nothing useful." },
            ]}
          />
        </>
      ),
    },
    {
      id: "proofs",
      heading: "What are the words of a Rattle proof?",
      body: (
        <>
          <p>
            A Rattle proof is a program in AnTT whose type is the thing proved. If it type-checks, the claim holds. Most of
            these words are explained further in <a href={GUIDE}>the guide</a> or in{" "}
            <a href={upstreamFile("antt/docs/primer.md")}>AnTT&apos;s primer</a>.
          </p>
          <Terms
            terms={[
              { term: "AnTT", meaning: <>The proof assistant in which contracts and proofs are written. See <Link href="/rattle/antt">What AnTT is</Link>.</> },
              { term: "Goal", meaning: "One fact you still have to prove. The build prints it with everything known at that point." },
              { term: "Hole", meaning: "A question mark in place of a missing part of a proof. A build with a hole does not pass." },
              { term: "Tactic", meaning: "A part of a proof that searches for the rest, such as omega for linear arithmetic." },
              { term: "Loop invariant", meaning: "A fact that is true on every pass of a loop. It has to imply the contract when the loop ends." },
              { term: "Measure", meaning: "A number that goes down on every pass, which shows that the loop ends." },
              { term: "Type invariant", meaning: "A fact that is true of every value of a type, written as a ghost field." },
              { term: "Ghost", meaning: "Exists only in proofs. A ghost field or parameter costs nothing when the program runs." },
              { term: "Axiom", meaning: "A claim accepted without proof. A verified build prints each one, and one false axiom voids everything." },
              { term: "Dependent type", meaning: "A type that can mention values, so that a type can state a fact such as x ≤ 255." },
            ]}
          />
        </>
      ),
    },
    {
      id: "compiler",
      heading: "What are MIR, the backend and the front end?",
      body: (
        <>
          <p>
            They are the parts of the compiler that a proof passes through. MIR is the compiler&apos;s intermediate language:
            source is lowered to it, contracts are proved about it, and machine code is made from it.{" "}
            <a href={upstreamFile("rattle/logic/semantics/README.md")}>Its semantics</a> are formal, so a proof can speak of it.
          </p>
          <Terms
            terms={[
              { term: "Front end", meaning: "The part that turns .rt source into MIR. It is trusted to be right, not proved." },
              { term: "Backend", meaning: "The part that turns MIR into x86-64 machine code. It is verified." },
              { term: "Refinement", meaning: "The backend's guarantee: whatever the executable does, its MIR could have done too." },
              { term: "x86 model", meaning: "A formal description of the processor and Linux. The proof about the bytes is a proof about this model." },
              { term: "Proof reach", meaning: <>Our word for how many of the four steps hold for a project: contract, MIR, x86 bytes, x86 model. See <Link href="/rattle/what-a-proof-guarantees#reach">how far a proof reaches</Link>.</> },
            ]}
          />
        </>
      ),
    },
    {
      id: "trust",
      heading: "What do trusted, verified and verdict mean?",
      body: (
        <>
          <p>
            Trusted does not mean safe. It means that nothing checks the part, so if it is wrong, the proof may be too. Verified
            means that a proof was checked, on condition that the trusted parts are right. <a href={THREAT}>The threat model</a>{" "}
            lists both kinds.
          </p>
          <Terms
            terms={[
              { term: "Trusted base", meaning: "Everything a proof rests on that is not itself proved." },
              { term: "Verdict", meaning: "The last step of a proved build. It accepts the program, writes the executable and prints any axioms." },
              { term: "Undefined behaviour", meaning: "An operation with no agreed meaning, such as reading freed memory. A verified program has none." },
              { term: "Research preview", meaning: "Rattle's status: published to be studied, not maintained, not audited and not for production." },
              { term: "Foreign code", meaning: "Code from outside Rattle, such as a C library. Its contract is taken as an axiom." },
            ]}
          />
        </>
      ),
    },
    {
      id: "types",
      heading: "What is a linear type in Rattle?",
      body: (
        <>
          <p>
            A linear type is one whose values must be used up exactly once. In Rattle that is the default: letting a value go out
            of scope is an error unless its type has <code>Drop</code>. Rust&apos;s types act as if they all had it.{" "}
            <a href={GUIDE}>The guide</a> explains the three kinds.
          </p>
          <Terms
            terms={[
              { term: "Linear", meaning: "Must be consumed exactly once. The default." },
              { term: "Drop", meaning: "May go out of scope, and is then dropped, as in Rust." },
              { term: "Copy", meaning: "May be duplicated freely, and has no destructor." },
              { term: "Rust dialect", meaning: "A mode for code without contracts, where overflow panics and floats may be NaN, as in Rust." },
              { term: "Model", meaning: "The mathematical value that stands for a type in contracts, such as a list for a Vec." },
            ]}
          />
        </>
      ),
    },
  ],
  sources: [
    { label: "A guide to Rattle", url: GUIDE },
    { label: "Rattle, threat model", url: THREAT },
    { label: "The semantics of MIR", url: upstreamFile("rattle/logic/semantics/README.md") },
    { label: "AnTT, primer", url: upstreamFile("antt/docs/primer.md") },
  ],
  checked: "2026-12-22",
};
