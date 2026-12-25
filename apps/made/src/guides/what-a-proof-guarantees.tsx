import Link from "next/link";

import { SHOW_URL } from "@rattle/catalogue/sites";

import { ProofChain } from "@/components/proof-chain";

import { upstreamFile, type Guide } from "./guide";

const THREAT = upstreamFile("rattle/docs/THREAT_MODEL.md");

export const whatAProofGuarantees: Guide = {
  slug: "what-a-proof-guarantees",
  name: "What a proof guarantees",
  heading: "What does a Rattle proof guarantee, and what does it trust?",
  title: "What a Rattle proof guarantees, and what it trusts",
  description:
    "A verified Rattle build promises no undefined behaviour and that main keeps its contract. The parts you still trust, the known holes, and how to check.",
  lede: (
    <>
      If its trusted parts are right, a verified Rattle program has no undefined behaviour and keeps the contract of its{" "}
      <code>main</code>, for every input. That contract may be weaker than you think, and the trusted parts have known
      holes. Anthropic says not to use Rattle in production.
    </>
  ),
  sections: [
    {
      id: "guarantee",
      heading: "What does a verified Rattle build guarantee?",
      body: (
        <>
          <p>
            A verified build promises three things about every run: no undefined behaviour for any input or thread schedule;{" "}
            <code>main</code> keeps its contract; and the program ends, if <code>main</code> is total, no thread is starved
            and Linux answers. <a href={THREAT}>The threat model</a> states each one, on condition that the trusted parts are
            correct.
          </p>
          <p>
            It says nothing about speed, memory use or side channels. A program can still stop because it ran out of stack or
            heap, and one that overflows its stack at once satisfies any contract. So you still have to run it.
          </p>
        </>
      ),
    },
    {
      id: "reach",
      heading: "How far does a Rattle proof reach?",
      body: (
        <>
          <p>
            For a program without foreign code, it reaches the bytes of the x86-64 executable, as run by a formal model of the
            processor and Linux. The contract is proved about MIR, and the verified backend carries it down. The first step,
            from source to MIR, is <a href={upstreamFile("README.md")}>trusted, not proved</a>.
          </p>
          <ProofChain />
          <p>
            Every datasheet in <Link href="/#ledger">the ledger</Link> marks how many of these steps hold for that project. To
            watch one function take them, see <a href={`${SHOW_URL}/machine-code`}>From a contract to the machine code</a> on
            rattle.show.
          </p>
        </>
      ),
    },
    {
      id: "trust",
      heading: "What does a Rattle proof trust?",
      body: (
        <>
          <p>
            A Rattle proof trusts seven parts, among them AnTT, the front end and the machine model. A mistake in one of them
            can make a proof say more than is true. <a href={THREAT}>The threat model</a> lists them:
          </p>
          <ul className="guide__list">
            <li>
              <b>AnTT</b>, the proof checker. Its kernel is new, and no person has read it line by line.
            </li>
            <li>
              <b>The front end</b>, which turns source into MIR. A bug there proves the wrong program.
            </li>
            <li>
              <b>The definitions</b>: what MIR means, the statements of the theorems and the standard library&apos;s contracts.
            </li>
            <li>
              <b>The machine model</b> of x86 and Linux, which is tested against real systems, not proved to match them.
            </li>
            <li>
              <b>The driver</b>, which calls AnTT, acts on its answer and writes the executable.
            </li>
            <li>
              <b>The rattle executable</b>, whose source is partly verified but whose binary is not.
            </li>
            <li>
              <b>The build</b>: Bazel, its rules and caches, and SHA-256.
            </li>
          </ul>
          <p>
            Each foreign function adds its contract as an axiom, and one false axiom voids every guarantee. A verified program
            prints the axioms it uses.
          </p>
        </>
      ),
    },
    {
      id: "still-wrong",
      heading: "Can a verified Rattle program still be wrong?",
      body: (
        <>
          <p>
            Yes, in three ways. Its contract can ask for less than you wanted, a trusted part can have a bug, or it can stop
            for lack of memory. The first is the most common trap, because the proof is genuine: read the contract and the{" "}
            <code>specs</code> folder before the word &ldquo;verified&rdquo;. Known cases are in{" "}
            <a href={upstreamFile("rattle/docs/THREAT_MODEL_DETAILS.md")}>the threat model&apos;s details</a>.
          </p>
          <p>
            The upstream documents are frank here. They describe a front end that silently miscompiles some programs, stale
            caches that once let a false contract through, and an audit that found dozens of bugs outside the verified backend.
          </p>
        </>
      ),
    },
    {
      id: "check",
      heading: "How can I check what a program's proof really says?",
      body: (
        <>
          <p>You can check a claim without reading its proofs. The design is meant for that: proofs may not add holes.</p>
          <ol className="guide__list guide__list--n">
            <li>Read the contract on main, or on the library function you call. No contract means only safety.</li>
            <li>Open the crate&apos;s specs folder and read each definition the contract uses.</li>
            <li>Look in the Bazel file for proved = False, unproved modules and axioms.</li>
            <li>Build it yourself, and read the axioms the build prints.</li>
            <li>Ask which wrong program would still pass. If you find one, the contract is too weak.</li>
          </ol>
          <p>
            <a href={upstreamFile("rattle/docs/GUIDE.md")}>The guide</a> explains what each folder holds.
          </p>
        </>
      ),
    },
    {
      id: "production",
      heading: "Can I use Rattle in production?",
      body: (
        <p>
          No. Rattle is a research preview: not maintained, not security audited, and with known holes in both AnTT and
          Rattle. <a href={upstreamFile("README.md")}>Its README</a> asks people not to use either for production, nor to
          verify untrusted or malicious code. Use it to learn, to experiment and to study how verified systems are built.
        </p>
      ),
    },
  ],
  sources: [
    { label: "Rattle, threat model", url: THREAT },
    { label: "Threat model, details", url: upstreamFile("rattle/docs/THREAT_MODEL_DETAILS.md") },
    { label: "What the compiler proves: the backend's theorem", url: upstreamFile("rattle/compiler/backend/refinement/README.md") },
    { label: "Rattle, repository README", url: upstreamFile("README.md") },
  ],
  checked: "2026-12-22",
};
