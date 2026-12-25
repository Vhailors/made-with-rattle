import { GROUP_LABEL, PROVED_LABEL, type Entry, type Proved } from "@rattle/catalogue/types";

import { INK } from "@/lib/ink";

// The claim a badge names, strongest first: functional correctness says the
// most about a program, memory safety and termination the least.
const STRENGTH: Proved[] = ["functional-correctness", "floating-point", "concurrency", "memory-safety", "termination"];

const LEFT = "made with rattle";

// Verdana 11px advance widths in pixels, rounded, as shields.io badges are drawn.
// Characters not listed take the average lowercase width.
const ADVANCE = new Map([[" ", 3.9], ["i", 3], ["l", 3], ["j", 3.4], ["t", 4.3], ["f", 3.9], ["r", 4.7], ["m", 10.6], ["w", 8.9], ["-", 4.5]]);

const textWidth = (text: string) => Math.round([...text].reduce((sum, char) => sum + (ADVANCE.get(char) ?? 6.8), 0));

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function claim(entry: Entry) {
  const strongest = STRENGTH.find((property) => entry.proved.includes(property));

  return (strongest ? PROVED_LABEL[strongest] : GROUP_LABEL[entry.group]).toLowerCase();
}

function measure(entry: Entry) {
  const right = claim(entry);
  const leftText = textWidth(LEFT);
  const rightText = textWidth(right);
  const leftWidth = leftText + 12;
  const rightWidth = rightText + 12;

  return { right, leftText, rightText, leftWidth, rightWidth, width: leftWidth + rightWidth };
}

/** What the datasheet gives its badge as width, so the page does not move when the picture arrives. */
export const badgeWidth = (entry: Entry) => measure(entry).width;

export function badgeSvg(entry: Entry) {
  const { right, leftText, rightText, leftWidth, rightWidth, width } = measure(entry);
  const title = escape(`Listed on made with rattle: ${entry.name}, ${right}`);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="20" viewBox="0 0 ${width} 20" role="img" aria-label="${title}">
<title>${title}</title>
<clipPath id="r"><rect width="${width}" height="20" rx="3"/></clipPath>
<g clip-path="url(#r)">
<rect width="${leftWidth}" height="20" fill="#3b3833"/>
<rect x="${leftWidth}" width="${rightWidth}" height="20" fill="${INK[entry.group]}"/>
</g>
<g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
<text x="${leftWidth / 2}" y="14" textLength="${leftText}" lengthAdjust="spacingAndGlyphs">${LEFT}</text>
<text x="${leftWidth + rightWidth / 2}" y="14" textLength="${rightText}" lengthAdjust="spacingAndGlyphs">${escape(right)}</text>
</g>
</svg>`;
}
