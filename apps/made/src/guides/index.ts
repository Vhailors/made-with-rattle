import { antt } from "./antt";
import { awesomeRattle } from "./awesome-rattle";
import { cheatSheet } from "./cheat-sheet";
import { contracts } from "./contracts";
import { examples } from "./examples";
import { getListed } from "./get-listed";
import { glossary } from "./glossary";
import type { Guide } from "./guide";
import { install } from "./install";
import { isRattleFree } from "./is-rattle-free";
import { learn } from "./learn";
import { vsBlood } from "./vs-blood";
import { vsProvers } from "./vs-provers";
import { vsRust } from "./vs-rust";
import { whatAProofGuarantees } from "./what-a-proof-guarantees";
import { whatIsRattle } from "./what-is-rattle";

/** In reading order: the hub lists them so, and each page ends with the next. */
export const GUIDES: readonly Guide[] = [
  whatIsRattle,
  isRattleFree,
  install,
  examples,
  contracts,
  cheatSheet,
  whatAProofGuarantees,
  vsRust,
  vsBlood,
  vsProvers,
  antt,
  glossary,
  learn,
  awesomeRattle,
  getListed,
];

export const guideBySlug = (slug: string) => GUIDES.find((guide) => guide.slug === slug);

/** The day the newest check of any guide was made. */
export const GUIDES_CHECKED = GUIDES.reduce((latest, guide) => (guide.checked > latest ? guide.checked : latest), "");

export const GUIDES_MODIFIED = GUIDES.map((guide) => guide.modified ?? guide.checked).toSorted().at(-1)!;
