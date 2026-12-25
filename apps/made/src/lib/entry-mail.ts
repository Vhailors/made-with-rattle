import { CONTACT_EMAIL } from "@rattle/catalogue/types";

/** The mail that Day 14 opens, with the visitor's own sentence in it. */
export function entryMail(path: { name: string; sourceName: string }, promise: string) {
  const body = [
    "GitHub repository and branch: ",
    "The .rt file with its requires and ensures: ",
    `What it promises: ${promise}`,
    "What it does not claim: ",
    "How far the proof reaches (source, MIR, x86 bytes or the x86 model): ",
    "",
    `Made with the 14-day path "${path.name}", from ${path.sourceName}.`,
  ].join("\n");

  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("A first proof for made with rattle")}&body=${encodeURIComponent(body)}`;
}
