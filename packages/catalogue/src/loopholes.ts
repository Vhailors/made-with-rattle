import record from "../data/loopholes.json";
import { LoopholesSchema, type AcceptedLoophole, type Entry } from "./types";

/** Every hostile program written so far. Kept in the repository, not the database: one counts once Rattle has accepted it. */
export const loopholes = LoopholesSchema.parse(record);

const oneLine = (code: string) => code.replaceAll(/\s+/g, " ").trim();

/**
 * Whether a program carries a quoted contract word for word: the quote's lines
 * down to its body, without attributes such as #[total], which some projects set
 * for the whole file.
 */
export function carriesContract(program: string, quote: string): boolean {
  const lines = quote.split("\n");
  const body = lines.findIndex((line) => line.trim() === "{");

  if (body < 1) return false;
  const contract = lines.slice(0, body).filter((line) => !line.trim().startsWith("#["));

  return oneLine(program).includes(oneLine(contract.join("\n")));
}

/** The program that keeps this entry's contract, if Rattle accepted it and the entry still quotes the same words. */
export function acceptedLoophole({ slug, contract }: Pick<Entry, "slug" | "contract">): AcceptedLoophole | null {
  const found = loopholes.find((loophole) => loophole.slug === slug);

  if (!found?.accepted || !contract || !carriesContract(found.accepted.code, contract.code)) return null;

  return { ...found, accepted: found.accepted };
}
