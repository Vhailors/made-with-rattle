import Link from "next/link";

import { upstreamFile, type Guide } from "./guide";

const README = upstreamFile("README.md");

const RATTLE_README = upstreamFile("rattle/README.md");

const LICENSE = upstreamFile("LICENSE");

export const isRattleFree: Guide = {
  slug: "is-rattle-free",
  name: "Is Rattle free?",
  heading: "Is Rattle free and open source?",
  title: "Is Rattle free? Licence, account and what it costs",
  description:
    "Rattle is free and open source under Apache-2.0, and needs no account or key. What you do need is a strong Linux machine. The real costs, one by one.",
  lede: (
    <>
      Yes. Rattle, its proof assistant AnTT and its x86 model are open source under the Apache License 2.0. You pay nobody,
      sign up for nothing and need no key. What it costs is computer time: 32 GiB of memory and some hours to build the compiler, then
      16 GiB to use it.
    </>
  ),
  sections: [
    {
      id: "licence",
      heading: "Under which licence is Rattle published?",
      body: (
        <>
          <p>
            The Apache License 2.0, a common open-source licence. <a href={LICENSE}>Its text</a> lets you use, change and share the
            code, also in a paid product, if you keep its notices. <a href={README}>The README</a> adds one exception: a folder
            can name other terms in its own <code>NOTICE</code> or licence file, so look there before you copy from it.
          </p>
          <p>This is a summary, not legal advice. The licence text decides.</p>
        </>
      ),
    },
    {
      id: "account",
      heading: "Do I have to pay Anthropic to use Rattle?",
      body: (
        <p>
          No. You clone a public repository and build it on your own machine. No step in{" "}
          <a href={RATTLE_README}>the build instructions</a> asks for an account, a key or a Claude plan. An AI model that
          writes proofs for you is a separate choice. Rattle comes with skill files for such models, and the model you pick has
          its own price.
        </p>
      ),
    },
    {
      id: "hardware",
      heading: "What does it cost to try Rattle?",
      body: (
        <>
          <p>
            Nothing, if you own an x86-64 computer with AVX2, Linux and enough memory. These are the figures from{" "}
            <a href={RATTLE_README}>Rattle&apos;s README</a>:
          </p>
          <div className="tablewrap">
            <table className="cmp">
              <thead>
                <tr>
                  <th scope="col">You want to</th>
                  <th scope="col">Memory</th>
                  <th scope="col">Time on 12 cores</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Prove and run a small program, once you have the compiler</th>
                  <td>16 GiB, about 10 GB of disk</td>
                  <td>About 5 minutes for the first build</td>
                </tr>
                <tr>
                  <th scope="row">Build the compiler from source</th>
                  <td>32 GiB</td>
                  <td>4 to 6 hours, once</td>
                </tr>
                <tr>
                  <th scope="row">Run all of its tests</th>
                  <td>32 GiB, 100 GB of disk</td>
                  <td>About 90 minutes, and 45 more for the compiler&apos;s own proofs</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            On a Mac you need a Linux machine, which you may have to rent, or an unofficial port. <Link href="/rattle/install">How to install Rattle</Link>{" "}
            lists the ways around that, and the unofficial
            prebuilt compilers that save the long build if you trust them.
          </p>
        </>
      ),
    },
    {
      id: "without-building",
      heading: "Can I try Rattle without a big computer?",
      body: (
        <p>
          Yes, in a browser. <Link href="/rattle/install#browser">Community playgrounds</Link> are free, though not all of them
          prove anything, and none comes from Anthropic. The first day of{" "}
          <Link href="/first-proof">your first proof in 14 days</Link>, on this site, needs no such machine either; from the
          second day on you do need one.
        </p>
      ),
    },
    {
      id: "catch",
      heading: "Is there a catch?",
      body: (
        <p>
          Not in the price, but in the support. Anthropic calls Rattle a research preview: it is not maintained, takes no
          contributions and has had no security audit, says <a href={README}>the README</a>. So it costs nothing, and nobody
          owes you a fix. Read <Link href="/rattle/what-a-proof-guarantees">what a proof guarantees</Link> before you rely on
          one.
        </p>
      ),
    },
  ],
  sources: [
    { label: "Rattle, repository README", url: README },
    { label: "Rattle, language README", url: RATTLE_README },
    { label: "Rattle, licence", url: LICENSE },
  ],
  checked: "2026-12-26",
  published: "2026-12-25",
};
