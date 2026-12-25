import { asc, eq, sql } from "drizzle-orm";

import { createDb } from "./db";
import { catalogueMeta, projects } from "./schema";
import { EntrySchema, MetaSchema, type Catalogue, type Entry, type Meta } from "./types";

export * from "./types";

export async function getMeta(): Promise<Meta> {
  const rows = await createDb().select({ value: catalogueMeta.value }).from(catalogueMeta).where(eq(catalogueMeta.key, "upstream"));
  const meta = rows[0];

  if (!meta) throw new Error("catalogue_meta has no upstream row; run pnpm db:seed");

  return MetaSchema.parse(meta.value);
}

/**
 * Reads the whole catalogue from Neon. Rows are parsed again on read so a
 * hand-edited row that no longer matches the schema fails the build instead of
 * rendering a broken card. It is megabytes, and Neon bills what leaves it, so a
 * page about one entry reads getSheet instead.
 */
export async function getCatalogue(): Promise<Catalogue> {
  const [rows, meta] = await Promise.all([
    createDb().select({ data: projects.data }).from(projects).orderBy(asc(projects.position)),
    getMeta(),
  ]);

  return { projects: rows.map((row) => EntrySchema.parse(row.data)), meta };
}

export async function getSlugs(): Promise<string[]> {
  const rows = await createDb().select({ slug: projects.slug }).from(projects).orderBy(asc(projects.position));

  return rows.map((row) => row.slug);
}

export type Sheet = { entry: Entry; index: number; nameRepeats: boolean; prev: Entry | undefined; next: Entry | undefined };

/** One entry with its neighbours. The seed numbers positions from 0 without gaps, so they sit one position away. */
export async function getSheet(slug: string): Promise<Sheet | null> {
  const at = sql`(select ${projects.position} from ${projects} where ${projects.slug} = ${slug})`;

  // Whether the same owner has another entry of the same name, such as a tool and its Homebrew tap.
  // Columns are written out: Drizzle drops the table name from its own, and here that would name `other`.
  const nameRepeats = sql<boolean>`exists (
    select 1 from projects as other
    where other.slug <> projects.slug
      and other.name = projects.name
      and split_part(other.repo, '/', 1) = split_part(projects.repo, '/', 1)
  )`;

  const rows = await createDb()
    .select({ position: projects.position, data: projects.data, nameRepeats })
    .from(projects)
    .where(sql`${projects.position} between ${at} - 1 and ${at} + 1`)
    .orderBy(asc(projects.position));

  const found = rows.map((row) => ({ index: row.position, nameRepeats: row.nameRepeats, entry: EntrySchema.parse(row.data) }));
  const own = found.find((row) => row.entry.slug === slug);

  if (!own) return null;

  return {
    ...own,
    prev: found.find((row) => row.index === own.index - 1)?.entry,
    next: found.find((row) => row.index === own.index + 1)?.entry,
  };
}

export function exhibits(entries: Entry[]): Entry[] {
  return entries
    .filter((entry) => entry.exhibit !== null)
    .toSorted((a, b) => (a.exhibit?.order ?? 0) - (b.exhibit?.order ?? 0));
}
