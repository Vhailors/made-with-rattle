import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

export const whatIsRattle: Guide = {
  slug: "what-is-rattle",
  name: "What Rattle is",
  heading: "What is Rattle, Anthropic's programming language?",
  title: "What is Rattle? Anthropic's proof-carrying language",
  description:
    "Rattle is a Rust-like language from Anthropic whose contracts are proved down to the x86 executable. What it does, who made it and where it stops.",
  lede: (
    <>
      Rattle is a Rust-like, dependently typed programming language from Anthropic. A function can state what it
      promises, and the build passes only when a proof checker accepts a proof of that promise, for every input. For
      programs without foreign code, the proof reaches the bytes of the x86-64 Linux executable.
    </>
  ),
  sections: [
    {
      id: "in-short",
      heading: "What is Rattle in short?",
      body: (
        <>
          <p>
            Rattle is a language from Anthropic for programs that come with proofs. You write code much like Rust, add{" "}
            <code>requires</code> and <code>ensures</code> clauses to a function, and prove that the code meets them in{" "}
            <Link href="/rattle/antt">AnTT</Link>, a proof assistant that ships in{" "}
            <a href="https://github.com/anthropics/rattle">the same repository</a>.
          </p>
          <dl className="facts guide__facts">
            <div>
              <dt>Made by</dt>
              <dd>Anthropic</dd>
            </div>
            <div>
              <dt>Public since</dt>
              <dd>17 December 2026</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>Research preview: not maintained, not accepting contributions, not security audited</dd>
            </div>
            <div>
              <dt>Runs on</dt>
              <dd>x86-64 Linux, without glibc</dd>
            </div>
            <div>
              <dt>Files</dt>
              <dd>
                <code>.rt</code> for code and contracts, <code>.antt</code> for specifications and proofs
              </dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>Bazel; there is no package registry</dd>
            </div>
            <div>
              <dt>Licence</dt>
              <dd>Apache-2.0, except where a folder says otherwise</dd>
            </div>
          </dl>
          <p>
            Each of these facts is in <a href={upstreamFile("README.md")}>the repository&apos;s README</a>.
          </p>
        </>
      ),
    },
    {
      id: "who-made-it",
      heading: "Who made Rattle, and when was it released?",
      body: (
        <p>
          Anthropic made Rattle and released it as a research preview on 17 December 2026. Its{" "}
          <a href={upstreamFile("README.md")}>README</a> gives the reason: formal verification matters more as language
          models write most code, and better models can help write the proofs. Anthropic says it does not maintain the
          repository and takes no contributions, so community work lives in forks and separate projects. This site lists
          them.
        </p>
      ),
    },
    {
      id: "not-the-r-package",
      heading: "Is Rattle the same as the R package rattle?",
      body: (
        <p>
          No. <a href="https://cran.r-project.org/package=rattle">The R package called rattle</a> supports a graphical tool
          for learning data science in R. Anthropic&apos;s Rattle is a compiled systems language with proofs. They share a name and
          nothing else. When you search, add &ldquo;Anthropic&rdquo; or &ldquo;AnTT&rdquo; to reach the language.
        </p>
      ),
    },
    {
      id: "compiler-verified",
      heading: "Is the Rattle compiler itself verified?",
      body: (
        <>
          <p>
            Partly. The compiler&apos;s backends, among them the O3 one, are verified: each has to prove that the x86
            executable keeps the meaning of MIR, the compiler&apos;s middle form. The front end, which turns source into
            MIR, is proved memory safe but trusted to be correct. Both statements are in{" "}
            <a href={upstreamFile("rattle/README.md")}>Rattle&apos;s own README</a>.
          </p>
          <p>
            The <code>rattle</code> program you run is not verified either, because it links AnTT and musl and is built
            without checking its proofs. <Link href="/rattle/what-a-proof-guarantees">What a proof guarantees</Link> goes
            through each trusted part.
          </p>
        </>
      ),
    },
    {
      id: "fast",
      heading: "Is Rattle fast?",
      body: (
        <>
          <p>
            Speed is a goal, and the published figures are preliminary. Anthropic calls its O3 backend competitive with
            LLVM&apos;s, and reports that its verified zlib decompresses whole files about 1.5 times as fast as
            libdeflate. Debug builds ten times faster than Rust&apos;s are an aim in{" "}
            <a href={upstreamFile("README.md")}>the README</a>, not a measured result.
          </p>
          <p>
            Checking proofs takes its own time: the first build of a small program checks the logic and the standard
            library, about five minutes on 12 cores. Independent benchmarks have started to appear, such as{" "}
            <Link href="/p/weklund-rattle-bench">Rattle vs Rust Benchmark Suite</Link>.
          </p>
        </>
      ),
    },
    {
      id: "free",
      heading: "Is Rattle free and open source?",
      body: (
        <p>
          Yes. The code is free to use under the <a href={upstreamFile("LICENSE")}>Apache License 2.0</a>, except where a
          folder&apos;s own <code>NOTICE</code> or licence file says otherwise. There is no paid edition. Open source here
          does not mean open to patches: the upstream repository accepts none.
        </p>
      ),
    },
    {
      id: "built-so-far",
      heading: "What has been built with Rattle?",
      body: (
        <p>
          Anthropic&apos;s own programs written in Rattle include a <Link href="/p/exprc">verified compiler</Link>,{" "}
          <Link href="/p/zlib">zlib</Link> and a <Link href="/p/ray-tracer">ray tracer</Link>. The community has added
          libraries, tools, ports and courses; <Link href="/#ledger">the ledger</Link> gives each a datasheet with its
          contract, and <a href="https://github.com/anthropics/rattle/tree/main/rattle/examples">the upstream examples</a>{" "}
          hold the originals.
        </p>
      ),
    },
  ],
  sources: [
    { label: "Rattle, repository README", url: upstreamFile("README.md") },
    { label: "Rattle, language README", url: upstreamFile("rattle/README.md") },
    { label: "zlib in Rattle, README", url: upstreamFile("rattle/examples/zlib/README.md") },
    { label: "rattle on CRAN, the R package", url: "https://cran.r-project.org/package=rattle" },
  ],
  checked: "2026-12-22",
};
