import { CONTACT_EMAIL, exhibits } from "@rattle/catalogue";
import { blogLines } from "@rattle/catalogue/blog";
import { MADE_URL, SHOW_URL, datasheetUrl } from "@rattle/catalogue/sites";
import { checkedMachines } from "@rattle/catalogue/clock-2038";

import { catalogue } from "@/lib/catalogue";
import { CLOCK, machinesChecked } from "@/lib/exhibit";
import { READINGS } from "@/lib/readings";
import { roomOf } from "@/lib/rooms";

export const revalidate = false;

// The llms.txt proposal (llmstxt.org). Each exhibit links to its own page and to
// its datasheet on the ledger, where its record lives.
export async function GET() {
  const { projects, meta } = await catalogue();
  const shown = exhibits(projects);

  const body = [
    "# rattle.show",
    "",
    `> An unofficial exhibition of ${shown.length} programs and proofs built with Rattle, Anthropic's research-preview language whose proofs reach the x86 machine code. Each has a page here on what its proof covers, and a datasheet on madewithrattle.com. One more exhibit follows a failure, the 2038 clock, until no checked machine still has it.`,
    "",
    `Not affiliated with Anthropic. Refreshed ${meta.refreshedAt.slice(0, 10)}.`,
    "",
    "## Exhibits",
    "",
    ...shown.map((entry) => {
      const page = roomOf(entry.slug) ? `${SHOW_URL}/exhibit/${entry.slug}` : `${SHOW_URL}/#${entry.slug}`;

      return `- [${entry.exhibit?.title ?? entry.name}](${page}): ${entry.exhibit?.headline ?? entry.summary} [Datasheet](${datasheetUrl(entry.slug)}).`;
    }),
    `- [${CLOCK.title}](${SHOW_URL}/#${CLOCK.slug}): a signed 32-bit clock runs out at 03:14:07 UTC on 19 January 2038 and then reads 13 December 1901. ${checkedMachines.length} ${machinesChecked(checkedMachines.length)} so far, each counted as living, gone or silent.`,
    "",
    ...blogLines(SHOW_URL),
    "## More",
    "",
    ...READINGS.map((reading) => `- [${reading.heading}](${SHOW_URL}/${reading.slug}): ${reading.description}`),
    `- [From a contract to the machine code](${SHOW_URL}/machine-code): one Rattle function followed through MIR to its x86 instructions, and where the proof stops`,
    `- [The Rattle language](${MADE_URL}/rattle): install, examples, contracts, a glossary and comparisons, each linked to its source`,
    `- [made with rattle](${MADE_URL}/llms.txt): the full ledger of every entry, as llms.txt`,
    `- [Rattle on GitHub](https://github.com/${meta.upstreamRepo}): the language, its AnTT proof assistant and the formal x86 model`,
    `- [Threat model](${meta.threatModelUrl}): what a Rattle proof trusts and its known holes`,
    `- Contact: ${CONTACT_EMAIL}`,
    "",
  ].join("\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
