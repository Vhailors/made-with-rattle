import Link from "next/link";

import { CONTACT_EMAIL } from "@rattle/catalogue";
import { MADE_URL, SHOW_URL } from "@rattle/catalogue/sites";

import type { Guide } from "./guide";

const RATTLELANG_RULES = "https://github.com/rattlelang/awesome-rattle/blob/b3c346b2/CONTRIBUTING.md";

const LINYIRU_RULES = "https://github.com/linyiru/awesome-rattle/blob/3d340515/CONTRIBUTING.md";

const ALT_RESEARCH_RULES = "https://github.com/alt-research/awesome-rattle/blob/3bcc867e/CONTRIBUTING.md";

export const getListed: Guide = {
  slug: "get-listed",
  name: "Get your project listed",
  heading: "Where can I get a Rattle program listed?",
  title: "Where to list a Rattle program so people find it",
  description:
    "How to get a Rattle project into this ledger and the awesome-rattle lists: what to send, what each one asks for, and how to word a proof claim that holds.",
  lede: (
    <>
      Here, for free: write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with the repository, the file that holds
      its main contract and what it proves. Then ask the awesome-rattle lists that fit. They want mostly the same facts, so
      you write them once.
    </>
  ),
  sections: [
    {
      id: "here",
      heading: "How do I add my project to made with rattle?",
      body: (
        <>
          <p>Send one email with three things. You need no account and pay nothing.</p>
          <ol className="guide__list guide__list--n">
            <li>The GitHub repository and branch.</li>
            <li>
              The <code>.rt</code> file with its <code>requires</code> and <code>ensures</code>.
            </li>
            <li>How far the proof reaches: the contract, MIR, the x86 bytes or the x86 model.</li>
          </ol>
          <p>
            We read the repository before we list it. If something was not checked, the datasheet says so. Projects without a
            proof are welcome as well, and so are early ones: the ledger marks them for what they are.
          </p>
        </>
      ),
    },
    {
      id: "readme",
      heading: "What should my README say about the proof?",
      body: (
        <>
          <p>
            Say what was proved, by which build, and what was not. &ldquo;Verified&rdquo; alone tells a reader nothing. Four
            lines are enough:
          </p>
          <ul className="guide__list">
            <li>which function carries the main contract, with a link to the line</li>
            <li>the command that checks the proofs, and the Rattle commit you used</li>
            <li>what is left out, such as foreign code, axioms or a build with proofs skipped</li>
            <li>what the contract does not promise, such as speed or memory use</li>
          </ul>
          <p>
            <Link href="/rattle/what-a-proof-guarantees">What a proof guarantees</Link> has the words for each step.
          </p>
        </>
      ),
    },
    {
      id: "lists",
      heading: "Which other lists take Rattle projects?",
      body: (
        <>
          <p>Several do. These four say clearly what they want, read on 25 December 2026:</p>
          <ul className="guide__list">
            <li>
              <a href={RATTLELANG_RULES}>rattlelang</a> wants a project that teaches a specific idea. It has a form, so you need
              not edit the list. You may suggest your own work if you say that it is yours.
            </li>
            <li>
              <a href={LINYIRU_RULES}>linyiru</a> wants a README that says whether Rattle built the project and whether that build
              was proved.
            </li>
            <li>
              <a href={ALT_RESEARCH_RULES}>alt-research</a> wants public source, a licence, setup steps and a working example.
              You open an inclusion request.
            </li>
            <li>
              <a href="https://rattleapps.com/submit">Rattle Apps</a>, a directory of apps, has a form that starts from your GitHub
              address. The code must be public.
            </li>
          </ul>
          <p>
            <Link href="/rattle/awesome-rattle">Awesome Rattle lists compared</Link> shows what each is good for.
          </p>
        </>
      ),
    },
    {
      id: "badge",
      heading: "Is there a badge for my README?",
      body: (
        <p>
          Yes. Every datasheet has one, with the Markdown ready to copy, near the end of its data column. It says how your
          project is listed, and links to the project&apos;s page here. It is optional, and leaving it out changes nothing
          about your entry.
        </p>
      ),
    },
    {
      id: "show",
      heading: "How does a project get into rattle.show?",
      body: (
        <p>
          We choose the works for <a href={SHOW_URL}>rattle.show</a> ourselves, from the ledger. It hangs about a dozen, one per
          screen, and prefers a promise that a visitor can grasp at once. Nobody can buy a place. If you think yours belongs
          there, say why in the same email.
        </p>
      ),
    },
  ],
  sources: [
    { label: "made with rattle, what to send", url: `${MADE_URL}/#submit` },
    { label: "rattlelang/awesome-rattle, rules for entries", url: RATTLELANG_RULES },
    { label: "linyiru/awesome-rattle, rules for entries", url: LINYIRU_RULES },
    { label: "alt-research/awesome-rattle, rules for entries", url: ALT_RESEARCH_RULES },
    { label: "Rattle Apps, add an app", url: "https://rattleapps.com/submit" },
  ],
  checked: "2026-12-26",
  published: "2026-12-25",
};
