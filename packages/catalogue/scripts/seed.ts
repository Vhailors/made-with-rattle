import { readFileSync } from "node:fs";

import { notInArray, sql } from "drizzle-orm";
import { z } from "zod";

import { createDb } from "../src/db";
import { catalogueMeta, projects } from "../src/schema";
import { EntrySchema, MetaSchema } from "../src/types";
import { refreshSites } from "./refresh";

// projects.json is the source of truth: the seed upserts every entry, in file
// order, and removes rows whose slug left the file. The live sites keep their
// cached pages until a deploy; --refresh has them read the new rows now.
const read = <T,>(name: string, schema: z.ZodType<T>): T =>
  schema.parse(JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url), "utf8")));

const entries = read("projects.json", z.array(EntrySchema));

const meta = read("meta.json", MetaSchema);

const slugs = entries.map((entry) => entry.slug);

const duplicate = slugs.find((slug, index) => slugs.indexOf(slug) !== index);

if (duplicate) throw new Error(`duplicate slug ${duplicate} in projects.json`);

const db = createDb();

for (const [position, entry] of entries.entries()) {
  const row = {
    slug: entry.slug,
    position,
    group: entry.group,
    kind: entry.kind,
    name: entry.name,
    repo: entry.repo,
    status: entry.status,
    stars: entry.stars,
    forks: entry.forks,
    lastPush: entry.lastPush ? new Date(entry.lastPush) : null,
    dateAdded: entry.dateAdded,
    data: entry,
  };

  await db
    .insert(projects)
    .values(row)
    .onConflictDoUpdate({ target: projects.slug, set: { ...row, updatedAt: sql`now()` } });
}

await db.delete(projects).where(notInArray(projects.slug, slugs));

await db
  .insert(catalogueMeta)
  .values({ key: "upstream", value: meta })
  .onConflictDoUpdate({ target: catalogueMeta.key, set: { value: meta, updatedAt: sql`now()` } });

const host = new URL(process.env.DATABASE_URL ?? "postgres://unset").hostname.split(".")[0];

console.info(`seeded ${entries.length} projects into ${host}`);

if (process.argv.includes("--refresh")) await refreshSites(slugs);
