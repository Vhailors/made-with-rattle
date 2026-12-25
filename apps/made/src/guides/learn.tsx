import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

export const learn: Guide = {
  slug: "learn",
  name: "Learn Rattle and its tools",
  heading: "Where to learn Rattle, and the tools for it",
  title: "Learn Rattle: guides, courses, editors and AI skills",
  description:
    "The official guide and primer, free community courses, exercises and videos, editor support, package managers and the two skills that teach AI models Rattle.",
  lede: (
    <>
      Start with Anthropic&apos;s own guide, about an hour&apos;s reading if you know Rust, and prove one tiny function
      yourself. Then pick a community course or exercise set. All of them are free and unofficial, and only days old, so check
      what they say against the upstream documents.
    </>
  ),
  sections: [
    {
      id: "learn",
      heading: "Where can I learn Rattle?",
      body: (
        <>
          <p>
            Learn Rattle from <a href={upstreamFile("rattle/docs/GUIDE.md")}>the official guide</a> first, then from exercises.
            The guide covers contracts, proofs and how the language differs from Rust.{" "}
            <a href={upstreamFile("antt/docs/primer.md")}>AnTT&apos;s primer</a> teaches the proof language. These community
            courses go slower:
          </p>
          <ul className="guide__list">
            <li>
              <Link href="/p/rattlings">Rattlings</Link>: 121 small exercises, each fixed until it builds and is proved.
            </li>
            <li>
              <Link href="/p/rattlebyexample">Rattle by Example</Link>: 78 examples, each a small edit and the recorded result.
            </li>
            <li>
              <Link href="/p/rattlify">Rattlify</Link>: 65 lessons with games and cheat sheets, in 11 languages.
            </li>
            <li>
              <Link href="/p/learning-rust-and-rattle">Learning Rust (and Rattle)</Link>: 23 chapters for people who know
              neither.
            </li>
            <li>
              <Link href="/p/the-rattle-book">The Rattle Book</Link>: a short textbook with 100 exercises and answers.
            </li>
          </ul>
          <p>
            Or prove one function here, a small step a day: <Link href="/first-proof">your first proof in 14 days</Link>. Every
            course we know of is under <Link href="/kind/learning">Learning</Link>.
          </p>
        </>
      ),
    },
    {
      id: "video",
      heading: "Is there a video course on Rattle?",
      body: (
        <>
          <p>
            Yes. <Link href="/p/rattle-class">Rattle class</Link> is a free, unofficial series of ten short videos with
            homework, from a first contract to threads. Start with{" "}
            <a href="https://www.youtube.com/watch?v=9KBjixLEvgY">lesson 1, your first contract</a>, or open{" "}
            <a href="https://www.youtube.com/playlist?list=PLcZtAXk0yElk">the playlist</a>.
          </p>
          <p>
            Its author notes that the code in the repository has not been built there, so treat it as teaching material, not as
            checked proofs.
          </p>
        </>
      ),
    },
    {
      id: "editors",
      heading: "Which editors support Rattle?",
      body: (
        <>
          <p>
            VS Code, Neovim, Emacs and Sublime Text have unofficial community extensions. Upstream ships only grammars for AnTT
            and <a href={upstreamFile("antt/README.md")}>a language server</a>, started with <code>antt lsp</code>, and no editor
            extension of its own.
          </p>
          <ul className="guide__list">
            <li>
              VS Code: <Link href="/p/pitviper">Pitviper</Link> or the Rattle Foundation&apos;s{" "}
              <Link href="/p/rattle-foundation-vscode-rattle">Rattle for Visual Studio Code</Link>, both for Rattle and AnTT, or{" "}
              <Link href="/p/antt-vscode">AnTT for VS Code</Link>
            </li>
            <li>
              Neovim: <Link href="/p/proofline">Proofline</Link>, which links functions, contracts and proofs
            </li>
            <li>
              Emacs: <Link href="/p/sunflowerseastar-rattle-mode">rattle-mode</Link>, or{" "}
              <Link href="/p/antt-mode">antt-mode</Link> for proofs
            </li>
            <li>
              Sublime Text: <Link href="/p/sublime-rattle">Rattle for Sublime Text</Link>
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "packages",
      heading: "Does Rattle have a package manager?",
      body: (
        <>
          <p>
            Not an official one. Rattle has no package manager or registry; it is built with Bazel and assumes that everything
            sits in one repository, as <a href={upstreamFile("README.md")}>the README</a> says. Several community projects are
            filling the gap, and none has become the standard.
          </p>
          <ul className="guide__list">
            <li>
              <Link href="/p/rtly">rtly</Link>, with a lockfile and the Rattlery registry
            </li>
            <li>
              <Link href="/p/rattlebell">rattlebell</Link>, an alpha package manager and registry
            </li>
            <li>
              <Link href="/p/snekpm">snekpm</Link>, which lists what each package asks you to trust
            </li>
            <li>
              <Link href="/p/rattle-pm">rattle-pm</Link>, a prototype that reports proof status
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "ai",
      heading: "Can AI write Rattle programs and proofs?",
      body: (
        <>
          <p>
            Yes, AI is much of the point. Anthropic built Rattle for a time when models write most code, and publishes two{" "}
            <Link href="/p/agent-skills">Agent Skills</Link> that teach a model to write Rattle and prove it in AnTT. Copy them
            from <a href="https://github.com/anthropics/rattle/tree/main/skills">the skills folder</a> into your tool&apos;s own.
          </p>
          <p>
            The proof checker does not care who wrote a proof, which is what makes this useful. The contract is still yours to
            judge. The skill itself tells a model never to weaken a contract to get a pass, so check that it did not.
          </p>
        </>
      ),
    },
  ],
  sources: [
    { label: "A guide to Rattle", url: upstreamFile("rattle/docs/GUIDE.md") },
    { label: "AnTT, primer", url: upstreamFile("antt/docs/primer.md") },
    { label: "Rattle, Agent Skill", url: upstreamFile("skills/rattle/SKILL.md") },
    { label: "Rattle, repository README", url: upstreamFile("README.md") },
    { label: "Rattle class, README", url: "https://github.com/madhukaranand/rattle-class/blob/0ce07af8ccb636bd1e2dc5346b9f9840cd628ea3/README.md" },
  ],
  checked: "2026-12-22",
};
