import type { Metadata } from "next";

import { MADE_URL, SHOW_URL } from "@rattle/catalogue/sites";
import { PUBLISHER, PUBLISHER_URL, RATTLE_LANGUAGE } from "@rattle/catalogue/structured-data";

import { JsonLd } from "@/components/json-ld";
import { Lanes } from "@/components/lanes";
import { Crumbs, breadcrumbList, day } from "@/components/page-parts";
import { Credits } from "@/components/parts";
import { catalogue } from "@/lib/catalogue";
import { MACHINE_CODE_CHANGED, ROOMS_CHECKED, upstreamFile } from "@/lib/rooms";

export const revalidate = false;

const TITLE = "From a Rattle contract to the x86 machine code";

const DESCRIPTION =
  "How Rattle proves that a reference loop and hand-written AVX2 instructions each meet the same contract, and where the proof stops.";

const URL = `${SHOW_URL}/machine-code`;

const README = upstreamFile("README.md");

const THREAT = upstreamFile("rattle/docs/THREAT_MODEL.md");

const ASSEMBLY = upstreamFile("rattle/logic/assembly/README.md");

const TEST = upstreamFile("rattle/tests/programs/assembly/src/main.rt");

const LISTING = upstreamFile("rattle/tests/programs/assembly/specs/AddScaled.antt");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/machine-code" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/machine-code",
    siteName: "rattle.show",
    type: "article",
    locale: "en",
    modifiedTime: MACHINE_CODE_CHANGED,
    images: [{ url: "/media/maraca-stage.jpg", width: 1600, height: 1000, alt: "A maraca on a small plinth under a warm spotlight on a dark stage" }],
  },
};

const STEPS = [
  { name: "Contract", note: "what you promise", x: 0 },
  { name: "MIR", note: "where it is proved", x: 200 },
  { name: "x86 bytes", note: "the file that runs", x: 400 },
  { name: "Processor", note: "the real chip", x: 600 },
] as const;

const LINKS = [
  { x: 150, words: "proved" },
  { x: 350, words: "proved" },
  { x: 550, words: "tested" },
] as const;

const SAYS =
  "The contract is proved about MIR. MIR to x86 bytes is proved. That a real processor runs the bytes as the model says is tested.";

/** The same four steps from top to bottom, for a phone's width. */
function Tall() {
  return (
    <svg className="path__tall" viewBox="0 0 300 412" role="img" aria-label={SAYS}>
      {STEPS.map((step, i) => (
        <g key={step.name}>
          <rect className="path__box" x="1" y={i * 116 + 1} width="298" height="62" />
          <text className="path__name" x="150" y={i * 116 + 28}>
            {step.name}
          </text>
          <text className="path__note" x="150" y={i * 116 + 48}>
            {step.note}
          </text>
        </g>
      ))}
      {LINKS.map((link, i) => (
        <g key={link.x} className={link.words === "proved" ? "path__link" : "path__link path__link--tested"}>
          <line x1="150" y1={i * 116 + 63} x2="150" y2={i * 116 + 105} />
          <path d={`M150 ${i * 116 + 114}l-7 -11h14z`} />
          <text x="196" y={i * 116 + 95}>
            {link.words}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default async function MachineCode() {
  const { meta } = await catalogue();

  return (
    <main className="room">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "TechArticle",
              "@id": `${URL}#article`,
              url: URL,
              headline: TITLE,
              description: DESCRIPTION,
              inLanguage: "en",
              datePublished: "2026-12-22",
              dateModified: MACHINE_CODE_CHANGED,
              author: { "@id": PUBLISHER["@id"] },
              publisher: { "@id": PUBLISHER["@id"] },
              about: RATTLE_LANGUAGE,
              citation: [README, THREAT, ASSEMBLY, TEST, LISTING],
              isPartOf: { "@id": `${SHOW_URL}/#website` },
            },
            breadcrumbList(TITLE, "/machine-code"),
          ],
        }}
      />
      <div className="wrap">
        <Crumbs back="/" name="From a contract to the machine code" />
        <header className="room__head room__head--plain">
          <div>
            <h1 className="room__h">From a contract to the machine code</h1>
            <p className="room__lede">
              Rattle first proves that a function meets its contract in MIR, the compiler&apos;s intermediate representation.
              The backend then proves that the x86 machine code behaves like the MIR on a formal model of x86 and Linux.
            </p>
            <p className="room__by">
              By <a href={PUBLISHER_URL}>Raijuna</a>, unofficial. Read against the sources on{" "}
              <time dateTime={ROOMS_CHECKED}>{day(ROOMS_CHECKED)}</time>.
            </p>
          </div>
        </header>

        <div className="room__main room__main--wide">
          <section id="chain">
            <h2>How does a proof reach the machine code?</h2>
            <p>
              Together, <a href={README}>the two proofs</a> show that the executable bytes meet the contract on that model.
              Whether a real processor behaves like the model is a separate question, one the Rattle team checks with tests.
            </p>
            <figure className="path">
              <Tall />
              <svg className="path__wide" viewBox="0 0 750 104" role="img" aria-label={SAYS}>
                {STEPS.map((step) => (
                  <g key={step.name}>
                    <rect className="path__box" x={step.x + 1} y="1" width="148" height="68" />
                    <text className="path__name" x={step.x + 75} y="32">
                      {step.name}
                    </text>
                    <text className="path__note" x={step.x + 75} y="53">
                      {step.note}
                    </text>
                  </g>
                ))}
                {LINKS.map((link) => (
                  <g key={link.x} className={link.words === "proved" ? "path__link" : "path__link path__link--tested"}>
                    <line x1={link.x} y1="35" x2={link.x + 40} y2="35" />
                    <path d={`M${link.x + 49} 35l-11 -7v14z`} />
                    <text x={link.x + 25} y="96">
                      {link.words}
                    </text>
                  </g>
                ))}
              </svg>
              <figcaption>Two links are theorems. The last one, from the model to a real chip, rests on tests.</figcaption>
            </figure>
          </section>

          <section id="mir">
            <h2>What is MIR?</h2>
            <p>
              MIR is the compiler&apos;s intermediate representation: a plain form of your program between the source and the
              machine code. Loops become jumps and each operation is spelled out. Rattle gives MIR an exact meaning, which the
              source language does not have yet. That is why contracts are proved about MIR, and why{" "}
              <a href={README}>the step from source to MIR</a> is trusted.
            </p>
          </section>

          <section id="contract">
            <h2>What does the contract promise here?</h2>
            <p>
              The function <code>add_scaled</code> in <a href={TEST}>Rattle&apos;s own tests</a> takes a different route.
              Its author wrote the AVX2 instructions by hand instead of compiling them from the reference loop.
              Two separate proofs show that the loop and the instructions each meet this contract:
            </p>
            <pre>
              <code>{`#[total]
asm fn add_scaled(to: &mut [u32], from: &[u32], scale: u32)
    requires { length to.old ≡ length from.now }
    ensures { specs.IsScaledSum to.old from.now scale to.new }
    for "x86-64-v3" { specs.in_avx2 }
{
    // Reference loop omitted.
}`}</code>
            </pre>
            <p>
              <code>requires</code> says the slices have equal length. <code>ensures</code> names the result:{" "}
              <code>(to + scale × from) % 2^32</code> at every index. <code>#[total]</code> requires termination,
              but a call can still abort if it runs out of stack or heap space.
            </p>
          </section>

          <section id="instructions">
            <h2>What does the machine code look like?</h2>
            <p>
              It is a list of x86 instructions, and the proof covers each of them. Pick an element below to light up the
              instructions that compute it. The first eight go through one vector; the last three go one at a time.{" "}
              <a href={LISTING}>The list in the repository</a> is an ordinary value of the proof language, so a proof can run it.
            </p>
            <Lanes />
            <p>
              The contract allows one answer only. Since both the loop and the instructions meet it, they agree on every input the
              contract admits, unless one aborts.{" "}
              <a href={ASSEMBLY}>The assembly README</a> explains how such a proof is written.
            </p>
          </section>

          <section id="model">
            <h2>Does the x86 model match real processors?</h2>
            <p>
              It is tested, not proved. The model is a definition of what x86 instructions do. Its authors compared it with real
              hardware on large amounts of random input, on server chips only. It also{" "}
              <a href="/exhibit/linux-on-model">boots Linux</a>, which shows how complete it is. It still has bugs and gaps, and{" "}
              <a href={upstreamFile("x86-model/x86/docs/CLAIM.md")}>its claim</a> says where.
            </p>
          </section>

          <section id="stops">
            <h2>Where does the proof stop?</h2>
            <p>
              At the parts you have to trust, and at promises nobody wrote down. <a href={THREAT}>The threat model</a> lists both:
            </p>
            <dl className="stops">
              <div>
                <dt>Before MIR</dt>
                <dd>The front end that turns source into MIR is trusted. A bug there proves the wrong program.</dd>
              </div>
              <div>
                <dt>Under it all</dt>
                <dd>AnTT, the proof checker, is trusted. So are the definitions, the build tools and the rattle program itself.</dd>
              </div>
              <div>
                <dt>After the bytes</dt>
                <dd>The model of x86 and Linux has to match your machine, which must have no bugs of its own.</dd>
              </div>
              <div>
                <dt>Not covered</dt>
                <dd>Time, memory use and side channels. A proved program can still stop when it runs out of stack or memory.</dd>
              </div>
            </dl>
            <p>
              <a href={`${MADE_URL}/rattle/what-a-proof-guarantees`}>What a proof guarantees</a>, on madewithrattle.com, goes
              through each in turn.
            </p>
          </section>

          <section id="check">
            <h2>Can I check a proof myself?</h2>
            <p>
              Yes, by building the program: a normal build has AnTT check every proof, and it fails if one does not hold. You need
              x86-64 Linux and a built Rattle, whose first build takes hours. Then this command from{" "}
              <a href={upstreamFile("rattle/examples/exprc/README.md")}>exprc&apos;s README</a> checks a small compiler:
            </p>
            <pre>
              <code>{`bazel build //examples/exprc/cli
echo '1 2 add 7 mul neg' | bazel-bin/examples/exprc/cli/cli > program
chmod +x program && ./program  # prints -21`}</code>
            </pre>
            <p>
              <a href={`${MADE_URL}/rattle/install`}>How to install Rattle</a> has the steps. To see a first contract written on
              screen, watch <a href="https://www.youtube.com/watch?v=9KBjixLEvgY">lesson 1 of Rattle Class</a>, a community video.
            </p>
          </section>

          <section id="more">
            <h2>Which exhibits reach the machine code?</h2>
            <p>
              Four of them, by their own documents: <a href="/exhibit/zlib">zlib</a>,{" "}
              <a href="/exhibit/exprc">a verified compiler</a>, <a href="/exhibit/unbeatable">a game you cannot win</a> and{" "}
              <a href="/exhibit/rattle-utf8">a UTF-8 validator</a>. The others stop earlier, or were not checked that far. Each
              datasheet on <a href={MADE_URL}>madewithrattle.com</a> shows how far its proof reaches.
            </p>
          </section>
        </div>
        <Credits meta={meta} />
      </div>
    </main>
  );
}
