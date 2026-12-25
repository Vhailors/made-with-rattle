import { blogLines } from "@rattle/catalogue/blog";
import { CONTACT_EMAIL, GROUPS, GROUP_LABEL, KINDS } from "@rattle/catalogue/types";
import { MADE_URL, SHOW_URL, datasheetUrl } from "@rattle/catalogue/sites";

import { GUIDES } from "@/guides";
import { catalogue } from "@/lib/catalogue";
import { PATHS } from "@/lib/first-proof";
import { KIND_PAGE } from "@/lib/kinds";

export const revalidate = false;

// The llms.txt proposal (llmstxt.org): a title, a one-paragraph summary, then
// sections of links with a short note each, so an agent can read the ledger
// without rendering any page.
export async function GET() {
  const { projects, meta } = await catalogue();
  const quoted = projects.filter((entry) => entry.contract).length;
  const atContract = projects.filter((entry) => entry.reach.source === true).length;

  const sections = GROUPS.map((group) => {
    const lines = projects.flatMap((entry) =>
      entry.group === group ? [`- [${entry.name}](${datasheetUrl(entry.slug)}): ${entry.summary}`] : [],
    );

    return [`## ${GROUP_LABEL[group]}`, "", ...lines].join("\n");
  });

  const body = [
    "# made with rattle",
    "",
    `> An unofficial ledger of Rattle projects, proved or not. Rattle is Anthropic's research-preview, Rust-like language whose proofs reach the x86 machine code. Each datasheet says how far the project's proof reaches (contract, MIR, x86 bytes, x86 model) or that this is not checked, and lists its figures with their sources. ${atContract} of ${projects.length} entries reach the first step, a contract, and ${quoted} quote a contract from their source.`,
    "",
    `Not affiliated with Anthropic, and not about the R package called rattle. ${projects.length} entries, refreshed ${meta.refreshedAt.slice(0, 10)}. Rattle is a research preview: not maintained, not accepting contributions and not security audited.`,
    "",
    "## The Rattle language",
    "",
    ...GUIDES.map((guide) => `- [${guide.heading}](${MADE_URL}/rattle/${guide.slug}): ${guide.description} Checked ${guide.checked}.`),
    "",
    "## The ledger by kind",
    "",
    ...KINDS.map((kind) => {
      const count = projects.filter((entry) => entry.kind === kind).length;

      return `- [${KIND_PAGE[kind].name}](${MADE_URL}/kind/${kind}): ${count} ${count === 1 ? "entry" : "entries"}`;
    }),
    "",
    ...sections.flatMap((section) => [section, ""]),
    "## Your first proof in 14 days",
    "",
    `- [Start here](${MADE_URL}/first-proof): paste or describe a function, see the nearest of three proved examples, then take one small step a day`,
    ...PATHS.map(
      (path) => `- [${path.name}](${MADE_URL}/first-proof/${path.slug}): ${path.does} Four steps quoted from ${path.source.name} (${path.source.license}), then 14 days with the file to open and the command to run`,
    ),
    "",
    ...blogLines(MADE_URL),
    "## About Rattle",
    "",
    `- [Rattle on GitHub](https://github.com/${meta.upstreamRepo}): the language, its AnTT proof assistant and the formal x86 model`,
    `- [Threat model](${meta.threatModelUrl}): what a Rattle proof trusts and its known holes`,
    `- [rattle.show](${SHOW_URL}): the exhibition of the best entries, one per screen`,
    "",
    "## Contact",
    "",
    `- [Submit a project](${MADE_URL}/#submit): write to ${CONTACT_EMAIL} with the repository, the .rt file that holds its main contract and how far its proof reaches`,
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
