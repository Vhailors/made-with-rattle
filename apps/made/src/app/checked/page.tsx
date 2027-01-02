import type { Metadata } from "next";

import { Breadcrumbs } from "@/components/breadcrumbs";
import LedgerFrame from "@/components/ledger-frame";
import { catalogue } from "@/lib/catalogue";
import { acceptedProof, CHECKED_ON } from "@/lib/checked";
import { day } from "@/lib/day";

export const revalidate = false;

export const metadata: Metadata = {
  title: "Rattle proofs checked by us",
  description: "Community projects whose proofs we ran with Rattle. See the exact contract, source revision and build target for each accepted proof.",
  alternates: { canonical: "/checked" },
};

export default async function CheckedPage() {
  const { projects } = await catalogue();

  const checks = projects.flatMap((entry) => {
    const proof = acceptedProof(entry);

    return proof ? [{ entry, proof }] : [];
  });

  return (
    <LedgerFrame>
      <article className="entry wrap guide">
        <Breadcrumbs trail={[{ name: "made with rattle", path: "/" }, { name: "Checked by us", path: "/checked" }]} />
        <header className="first__head">
          <h1 className="entry__title guide__title">Checked by us</h1>
          <p className="entry__summary">
            On {day(CHECKED_ON)}, Rattle accepted proofs from {checks.length} community projects in our own builds.
            Each check covers the named target at one commit, not the whole project or later changes.
          </p>
          <p className="guide__by">
            We built each target offline in a separate workspace with Bazel 9.3.1 and{" "}
            <a href="https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56">Rattle 3237c14</a>.
            We used each project’s source and proofs with Rattle’s build rules. We reused cached results for Rattle’s own libraries.
            We didn’t run the applications or check whether the contracts say everything their users need.
          </p>
        </header>
        <section className="first__sec" aria-labelledby="accepted">
          <h2 className="entry__h" id="accepted">Accepted proofs</h2>
          <ul className="plain">
            {checks.map(({ entry, proof }) => (
              <li key={entry.slug} id={entry.slug}>
                <a href={`/p/${entry.slug}#contract`}>{entry.name}</a> <span className="plain__repo">{entry.repo}</span>
                <p>
                  Contract: <a href={proof.source}>{proof.fn} at {proof.commit}</a>
                </p>
                <p><code>bazel build {proof.target}</code></p>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </LedgerFrame>
  );
}
