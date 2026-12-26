import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

export const install: Guide = {
  slug: "install",
  name: "Install Rattle",
  heading: "How to install Rattle",
  title: "How to install Rattle: Linux, Mac, Windows and browser",
  description:
    "There is no official Rattle download. Build the compiler from source on x86-64 Linux in four to six hours, or start from a community build or playground.",
  lede: (
    <>
      Anthropic publishes Rattle as source, with no installer and no ready-made download. You can build the compiler on
      x86-64 Linux in four to six hours, or save that time with an unofficial community build. A Mac or a Windows PC
      needs a Linux machine, a container or a community port.
    </>
  ),
  sections: [
    {
      id: "needs",
      heading: "What computer does Rattle need?",
      body: (
        <>
          <p>
            Rattle needs x86-64 Linux with AVX2, 16 GiB of memory, about 10 GB of disk, network access, gcc and Bazelisk
            installed as <code>bazel</code>. Building the compiler yourself raises the memory to 32 GiB and adds rustup,
            Bash 4.4 or later and coreutils 8.31 or later, says{" "}
            <a href={upstreamFile("rattle/README.md")}>Rattle&apos;s README</a>.
          </p>
          <p>This command shows whether a Linux machine has AVX2. It prints avx2, or nothing.</p>
          <pre className="term">
            <code>grep -m1 -wo avx2 /proc/cpuinfo</code>
          </pre>
          <p>
            <Link href="/p/rattle-doctor">rattle-doctor</Link>, an unofficial script, checks the rest and prints a fix for
            each problem.
          </p>
        </>
      ),
    },
    {
      id: "from-source",
      heading: "How do I build Rattle from source?",
      body: (
        <>
          <p>
            Clone the repository on Linux, add the musl target to Rust, and run <code>bootstrap.sh</code>. Expect four to
            six hours on 12 cores; the README warns that a healthy run can be silent for an hour. The result is{" "}
            <code>build/rattle</code>. These are{" "}
            <a href={upstreamFile("rattle/README.md")}>the upstream steps</a>, which this site has not run.
          </p>
          <pre className="term">
            <code>{`git clone https://github.com/anthropics/rattle
cd rattle/rattle
(cd ../antt && rustup target add x86_64-unknown-linux-musl)
./bootstrap.sh`}</code>
          </pre>
          <p>Then prove a small program that copies its input, and run it:</p>
          <pre className="term">
            <code>echo hello | bazel run //tests/programs/cat</code>
          </pre>
          <p>
            That first build also checks the logic and the standard library, about five minutes on 12 cores. After you
            change the compiler, <code>./bootstrap.sh build/rattle</code> rebuilds it in about 45 minutes.
          </p>
        </>
      ),
    },
    {
      id: "prebuilt",
      heading: "Is there a prebuilt Rattle to install?",
      body: (
        <>
          <p>
            Not from Anthropic. Several people publish a prebuilt Rattle compiler for x86-64 Linux, one of them for Windows
            too, and all of them are unofficial. With one, you trust its publisher as well as Rattle, because{" "}
            <a href={upstreamFile("rattle/docs/THREAT_MODEL.md")}>the threat model</a> counts the <code>rattle</code>{" "}
            executable among the parts a proof rests on.
          </p>
          <ul className="guide__list">
            <li>
              <Link href="/p/rattle-foundation-rattle">The Rattle Foundation&apos;s Rattle</Link>: early preview releases for
              x86-64 Linux and Windows with SHA-256 checksums, from volunteers who continue the language on their own. On
              Linux, one command checks the download and installs it in your home folder:{" "}
              <code>curl -fsSL https://rattlefoundation.org/install.sh | sh</code>
            </li>
            <li>
              <Link href="/p/rattle-tools-rattle-toolchain">rattle-toolchain</Link>: release archives and Docker images.
              The <Link href="/first-proof">14-day first proof</Link> uses this one.
            </li>
            <li>
              <Link href="/p/decryptu-rattle-prebuilt">rattle-prebuilt</Link>: a release archive of the built upstream tree
              at one commit.
            </li>
            <li>
              <Link href="/p/nix-rattle">nix-rattle</Link>: a Nix flake that builds from source.
            </li>
            <li>
              <Link href="/p/rattle-tools-setup-rattle">setup-rattle</Link>: a GitHub Action that installs a checked
              toolchain in CI.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "mac-windows",
      heading: "Does Rattle run on a Mac or on Windows?",
      body: (
        <>
          <p>
            Not officially: Rattle supports only x86-64 Linux. On Windows, WSL2 gives you a Linux that can run it. The{" "}
            <Link href="/p/rattle-foundation-rattle">Rattle Foundation&apos;s unofficial build</Link> also builds and runs
            programs on Windows without WSL2, but it proves nothing there. On an Apple silicon Mac, use a remote Linux machine or a community port, such as{" "}
            <Link href="/p/punnerud-rattle">Rattle for macOS</Link> or <Link href="/p/saadfikri-rattle-mac">rattle-mac</Link>.
            The limit is stated in <a href={upstreamFile("rattle/README.md")}>the README</a>.
          </p>
          <p>
            A port to ARM changes what is proved. Rattle&apos;s own theorem is about x86-64 executables, so read on each
            port&apos;s datasheet how far its proof reaches. <Link href="/p/jiayaoqijia-rattle-arm">rattle-arm</Link>, for
            one, checks proofs up to MIR and then compiles through C.
          </p>
        </>
      ),
    },
    {
      id: "browser",
      heading: "Can I try Rattle in the browser?",
      body: (
        <>
          <p>
            Yes, through unofficial community playgrounds; Anthropic hosts none. They differ in what they check, so look
            before you trust a green tick. <a href={upstreamFile("rattle/README.md")}>Rattle&apos;s own README</a> offers
            only a build from source.
          </p>
          <ul className="guide__list">
            <li>
              <Link href="/p/mereithhh-rattle-playground">Mereithhh/rattle-playground</Link> compiles and proves demos, with
              a guided tour.
            </li>
            <li>
              <Link href="/p/divij-bhoj-rattle-playground">Divij-Bhoj/rattle-playground</Link> opens a GitHub Codespace with
              a prebuilt compiler.
            </li>
            <li>
              <Link href="/p/asdat-rattle-playground">asdat/rattle-playground</Link> does not prove: it tries a small
              function on up to 65,536 inputs.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "without-proofs",
      heading: "Can I build a Rattle program without its proofs?",
      body: (
        <p>
          Yes. <code>rattle build --unproved</code> skips every proof and is the fastest way to try code. It also drops
          every guarantee: <a href={upstreamFile("rattle/README.md")}>the README</a> warns that even safe code can corrupt
          memory in such a build. Use it while you edit, then run a normal <code>bazel build</code> before you believe the
          program.
        </p>
      ),
    },
  ],
  sources: [
    { label: "Rattle, language README: getting started and building from source", url: upstreamFile("rattle/README.md") },
    { label: "Rattle, threat model", url: upstreamFile("rattle/docs/THREAT_MODEL.md") },
    { label: "Rattle, repository README", url: upstreamFile("README.md") },
    { label: "The Rattle Foundation, home page", url: "https://rattlefoundation.org/" },
  ],
  checked: "2026-12-26",
};
