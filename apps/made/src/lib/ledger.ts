import type { Entry } from "@rattle/catalogue/types";

/** What the ledger shows of an entry. The texts only a datasheet page shows stay out of it. */
export type LedgerEntry = Omit<Entry, "readmeExcerpt" | "readmeUrl" | "build" | "terminal" | "upstreamPr">;

/** Lines the home page draws, and carries in its HTML. The rest are read from LEDGER_PATH once a visitor searches or filters. */
export const PAGE = 100;

export const LEDGER_PATH = "/ledger.json";

export const ledgerEntry = ({
  readmeExcerpt: _excerpt,
  readmeUrl: _url,
  build: _build,
  terminal: _terminal,
  upstreamPr: _pr,
  ...entry
}: Entry): LedgerEntry => ({
  ...entry,
  // The plate prints the description only for an entry that has no code yet.
  description: entry.status === "code" ? "" : entry.description,
});
