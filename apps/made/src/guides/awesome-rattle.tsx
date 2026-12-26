import Link from "next/link";

import { MADE_URL, SHOW_URL } from "@rattle/catalogue/sites";

import { upstreamFile, type Guide } from "./guide";

const RATTLELANG = "https://github.com/rattlelang/awesome-rattle";

const LAHAVI = "https://github.com/lahavi/awesome-rattle";

const LINYIRU = "https://github.com/linyiru/awesome-rattle";

const ALT_RESEARCH = "https://github.com/alt-research/awesome-rattle";

const FREAKYNIT = "https://github.com/freakynit/awesome-rattle";

const CLTSTL543 = "https://github.com/cltstl543/awesome-rattle";

const GOVARD108 = "https://github.com/govard108/awesome-rattle";

const RATTLE_APPS = "https://rattleapps.com";

export const awesomeRattle: Guide = {
  slug: "awesome-rattle",
  name: "Awesome Rattle lists compared",
  heading: "Awesome Rattle lists and their alternatives, compared",
  title: "Awesome Rattle: the lists and alternatives compared",
  description:
    "There is no single awesome-rattle. Seven lists and two directories compared: what gets in, what each says about proofs, and which one fits your question.",
  lede: (
    <>
      Many people keep a list called awesome-rattle, and none of them is official. For a short reading list, take
      rattlelang&apos;s. For libraries, take alt-research&apos;s. For something to try, visit Rattle Apps. To read a
      project&apos;s contract and see how far its proof reaches, use the ledger on this site, which we make.
    </>
  ),
  sections: [
    {
      id: "side-by-side",
      heading: "Which awesome-rattle list should I use?",
      body: (
        <>
          <p>
            It depends on whether you want to learn, to try something, to find a library or to check a claim. The two middle
            columns are what each one says about itself, read on 25 December 2026, and the last is our own judgment. The first seven are lists on GitHub; the last two are sites.
          </p>
          <div className="tablewrap">
            <table className="cmp">
              <thead>
                <tr>
                  <th scope="col">List</th>
                  <th scope="col">What gets in</th>
                  <th scope="col">What it says about proofs</th>
                  <th scope="col">Best for</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    <a href={RATTLELANG}>rattlelang</a>
                  </th>
                  <td>Projects that teach one specific idea, with no star threshold</td>
                  <td>One sentence per entry; being listed certifies nothing</td>
                  <td>A first reading order</td>
                </tr>
                <tr>
                  <th scope="row">
                    <a href={LAHAVI}>lahavi</a>
                  </th>
                  <td>Official documents, articles, tools and projects</td>
                  <td>A warning at the top that Rattle has known holes, and notes on what many projects prove</td>
                  <td>Articles and analysis</td>
                </tr>
                <tr>
                  <th scope="row">
                    <a href={LINYIRU}>linyiru</a>
                  </th>
                  <td>Work whose README says honestly where it stands</td>
                  <td>The status each project gives, not reproduced</td>
                  <td>Plain wording about status</td>
                </tr>
                <tr>
                  <th scope="row">
                    <a href={ALT_RESEARCH}>alt-research</a>
                  </th>
                  <td>Libraries, tools and lessons with a source and a licence</td>
                  <td>A column on what each library&apos;s proofs cover</td>
                  <td>Finding a library</td>
                </tr>
                <tr>
                  <th scope="row">
                    <a href={FREAKYNIT}>freakynit</a>
                  </th>
                  <td>Only projects with real .rt or .antt files</td>
                  <td>A note per project</td>
                  <td>Its data as a JSON file</td>
                </tr>
                <tr>
                  <th scope="row">
                    <a href={CLTSTL543}>cltstl543</a>
                  </th>
                  <td>Repositories a program finds every 12 hours, and sections kept by hand</td>
                  <td>In the automatic part, only what the repository&apos;s own description says</td>
                  <td>What appeared this week</td>
                </tr>
                <tr>
                  <th scope="row">
                    <a href={GOVARD108}>govard108</a>
                  </th>
                  <td>Projects, tools and lessons with a README, and a licence for code</td>
                  <td>A sentence per entry, and a warning that nobody there checked the claims</td>
                  <td>The widest of the seven lists on GitHub</td>
                </tr>
                <tr>
                  <th scope="row">
                    <a href={RATTLE_APPS}>Rattle Apps</a>
                  </th>
                  <td>Apps with public code, found by its makers or sent in</td>
                  <td>Five levels, from not proved to main job proved correct</td>
                  <td>Trying an app, some in the browser</td>
                </tr>
                <tr>
                  <th scope="row">
                    <Link href="/#ledger">made with rattle</Link>
                  </th>
                  <td>Projects we found and read</td>
                  <td>Four steps per project, each holds, not claimed or not checked</td>
                  <td>Reading a contract and its reach</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      ),
    },
    {
      id: "official",
      heading: "Is there an official awesome-rattle list?",
      body: (
        <p>
          No. <a href="https://github.com/anthropics/rattle">Anthropic&apos;s repository</a> links to its own documents and
          examples, and it does not accept contributions. Everything in the table is unofficial, this site included.
        </p>
      ),
    },
    {
      id: "different",
      heading: "What does this ledger do that a list does not?",
      body: (
        <>
          <p>
            It gives each project a page of its own, as Rattle Apps also does. A datasheet quotes a contract from the project&apos;s source when we found
            one, and shows how far the proof reaches: the contract, MIR, the x86 bytes, the x86 model. Where we did not check,
            it says <em>not checked yet</em>. See <Link href="/p/zlib">zlib&apos;s datasheet</Link> for a full one.
          </p>
          <p>
            It is weaker in three ways. It is long, so a short list is a better start. It does not tell you which apps open in
            a browser, as Rattle Apps does. And we read each project&apos;s source and documents; we did not rebuild the proofs
            ourselves.
          </p>
        </>
      ),
    },
    {
      id: "theorems",
      heading: "Which list shows the theorems themselves?",
      body: (
        <p>
          This one does, for the projects whose contract we found. The <code>requires</code> and <code>ensures</code> lines stand
          on the datasheet with a link to their file. alt-research&apos;s list and Rattle Apps describe the coverage in words
          instead. For a
          dozen works explained one by one, with what is not proved, visit <a href={SHOW_URL}>rattle.show</a>, our exhibition.
        </p>
      ),
    },
    {
      id: "elsewhere",
      heading: "Where else can I find Rattle programs?",
      body: (
        <>
          <p>
            Start with <Link href="/rattle/examples">Rattle&apos;s own examples</Link>, then search GitHub for files that end in{" "}
            <code>.rt</code>. <a href="https://rattle-lang.org/ecosystem">rattle-lang.org</a>, an unofficial field guide, keeps a
            page on the ecosystem too. Look for the author&apos;s own README before you trust a claim.
          </p>
          <p>
            The lists we know of are in the ledger, under{" "}
            <Link href="/kind/learning">learning material</Link>. New ones appear, and some disappear.
          </p>
        </>
      ),
    },
  ],
  sources: [
    { label: "rattlelang/awesome-rattle", url: `${RATTLELANG}/tree/b3c346b2` },
    { label: "lahavi/awesome-rattle", url: `${LAHAVI}/tree/c105fed9` },
    { label: "linyiru/awesome-rattle", url: `${LINYIRU}/tree/3d340515` },
    { label: "alt-research/awesome-rattle", url: `${ALT_RESEARCH}/tree/3bcc867e` },
    { label: "freakynit/awesome-rattle", url: `${FREAKYNIT}/tree/03789010` },
    { label: "cltstl543/awesome-rattle", url: `${CLTSTL543}/tree/b9efaf96` },
    { label: "govard108/awesome-rattle", url: `${GOVARD108}/tree/00cf3ada` },
    { label: "Rattle Apps, how it works", url: `${RATTLE_APPS}/about` },
    { label: "rattle-lang.org, ecosystem page", url: "https://rattle-lang.org/ecosystem" },
    { label: "Rattle, repository README", url: upstreamFile("README.md") },
    { label: "made with rattle, the ledger", url: MADE_URL },
  ],
  checked: "2026-12-26",
  published: "2026-12-25",
};
