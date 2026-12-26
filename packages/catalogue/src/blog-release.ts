import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

import { parse } from "yaml";
import { z } from "zod";

import { MADE_DOMAIN_URL, SHOW_DOMAIN_URL } from "./sites";

// Decides which articles a build may show. An article is out only when the hash of
// its manifest is in RAIJUNA_BLOG_RELEASES, its day has come and every byte is the
// reviewed one. AGENTS.md, "Releasing an article", explains the folders.

/** The two blogs, by the name the release manifests use. */
export const BLOGS = {
  madewithrattle: { app: "made", url: MADE_DOMAIN_URL },
  "rattle-show": { app: "show", url: SHOW_DOMAIN_URL },
} as const;

export type BlogSite = keyof typeof BLOGS;

export const BLOG_SITES = ["madewithrattle", "rattle-show"] as const satisfies readonly BlogSite[];

const Digest = z.string().regex(/^[a-f0-9]{64}$/);

const ManifestSchema = z.strictObject({
  date: z.iso.date(),
  site: z.enum(BLOG_SITES),
  url: z.url(),
  draft_sha256: Digest,
  facts_sha256: Digest,
  review_sha256: Digest,
  files: z.record(z.string(), Digest),
});

const DaysSchema = z.object({
  published: z.iso.date(),
  updated: z.iso.date().optional(),
  picture: z.object({ src: z.string() }),
});

export type BlogRelease = z.infer<typeof ManifestSchema> & { id: string; article: string };

const sha256 = (bytes: Buffer) => createHash("sha256").update(bytes).digest("hex");

/** The calendar day in Berlin, where the publishing days are counted. */
export const berlinDay = (time: Date) => time.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

/** Joins a path below the root and refuses a symbolic link anywhere along it. */
function inside(root: string, path: string): string {
  let current = root;

  for (const part of path.split("/")) {
    if (part === "" || part === "." || part === "..") throw new Error(`${path}: not a plain path`);
    current = join(current, part);

    if (lstatSync(current, { throwIfNoEntry: false })?.isSymbolicLink()) throw new Error(`${path}: symbolic link`);
  }

  return current;
}

/** Every manifest in a site's staging folder, oldest first, by the hash of its bytes. */
function staged(root: string, site: BlogSite): Map<string, { date: string; bytes: Buffer }> {
  const folder = inside(root, `blog-release/${site}`);
  const found = new Map<string, { date: string; bytes: Buffer }>();

  for (const date of existsSync(folder) ? readdirSync(folder).toSorted() : []) {
    if (!z.iso.date().safeParse(date).success) continue;
    const file = inside(root, `blog-release/${site}/${date}/manifest.json`);

    if (!existsSync(file)) continue;
    const bytes = readFileSync(file);

    found.set(sha256(bytes), { date, bytes });
  }

  return found;
}

/** The manifests confirmed live. A build that would drop one of them stops. */
export function recordedReleases(root: string, site: BlogSite): string[] {
  return z.array(Digest).parse(JSON.parse(readFileSync(inside(root, `blog-release/${site}/released.json`), "utf8")));
}

/** Without the variable a build shows what is already out, and nothing new. */
function listed(root: string, site: BlogSite): string[] {
  const list = process.env.RAIJUNA_BLOG_RELEASES;

  if (list === undefined) return recordedReleases(root, site);
  const ids = list === "" ? [] : list.split(",").map((id) => Digest.parse(id));

  if (new Set(ids).size !== ids.length) throw new Error("RAIJUNA_BLOG_RELEASES names a manifest twice");

  return ids;
}

function readRelease(site: BlogSite, id: string, { date, bytes }: { date: string; bytes: Buffer }): BlogRelease {
  const release = ManifestSchema.parse(JSON.parse(bytes.toString()));
  const { app, url } = BLOGS[site];
  const slug = release.url.startsWith(`${url}/blog/`) ? release.url.slice(`${url}/blog/`.length) : "";
  const article = `apps/${app}/content/blog/${slug}.md`;

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`${release.url}: not an article address of ${url}`);

  if (release.site !== site || release.date !== date) throw new Error(`${release.url}: its manifest is in the wrong folder`);

  if (date > berlinDay(new Date())) throw new Error(`${release.url}: its day is ${date}, which has not come`);

  if (release.files[article] === undefined) throw new Error(`${release.url}: its manifest does not hold ${article}`);

  for (const target of Object.keys(release.files)) {
    const picture = target.startsWith(`apps/${app}/public/media/blog/`) && /\/[a-z0-9-]+\.(?:webp|png|jpg|avif)$/.test(target);

    if (target !== article && !picture) throw new Error(`${target}: an article may not bring this file`);
  }

  return { ...release, id, article };
}

/** The day in the article's head must be the manifest's, and its picture must be in the manifest. */
function checkHead(app: string, release: BlogRelease, bytes: Buffer) {
  const [, head] = /^---\n([\s\S]*?)\n---\n/.exec(bytes.toString()) ?? [];
  const { published, updated, picture } = DaysSchema.parse(parse(head ?? ""));

  if ((updated ?? published) !== release.date) throw new Error(`${release.article}: its day differs from its manifest's`);

  if (release.files[`apps/${app}/public${picture.src}`] === undefined) {
    throw new Error(`${release.article}: ${picture.src} is not in its manifest`);
  }
}

function filesBelow(root: string, folder: string): string[] {
  const directory = inside(root, folder);

  if (!existsSync(directory)) return [];

  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .flatMap((entry) => (entry.isDirectory() ? [] : [relative(root, join(entry.parentPath, entry.name))]));
}

/**
 * Runs before Next.js looks for articles. Puts each cleared file in its place, or
 * stops the build: on an unknown manifest, a changed byte, a day to come, a file
 * nobody cleared, a second new article, or a list that would take an article down.
 */
export function prepareBlog(root: string, site: BlogSite): BlogRelease[] {
  const { app } = BLOGS[site];
  const own = staged(root, site);
  const others = BLOG_SITES.flatMap((other) => (other === site ? [] : [staged(root, other)]));
  const ids = listed(root, site);
  const recorded = recordedReleases(root, site);

  // A full checkout builds both sites from one list, so the other site's manifests are known here too.
  const unknown = ids.filter((id) => !own.has(id) && !others.some((other) => other.has(id)));

  if (unknown.length > 0) throw new Error(`No manifest has these bytes: ${unknown.join(", ")}`);
  const dropped = recorded.filter((id) => !ids.includes(id));

  if (dropped.length > 0) throw new Error(`This build would take down a released article: ${dropped.join(", ")}`);

  const releases = [...own].flatMap(([id, manifest]) => (ids.includes(id) ? [readRelease(site, id, manifest)] : []));

  if (releases.filter(({ id }) => !recorded.includes(id)).length > 1) throw new Error("One build may add only one article");

  // A correction is a later manifest for the same files, so the last one decides.
  const wanted = new Map(releases.flatMap((release) => Object.keys(release.files).map((target) => [target, release] as const)));

  const loose = [...filesBelow(root, `apps/${app}/content/blog`), ...filesBelow(root, `apps/${app}/public/media/blog`)].filter(
    (file) => file !== `apps/${app}/content/blog/README.md` && !wanted.has(file),
  );

  if (loose.length > 0) throw new Error(`Not cleared for release: ${loose.join(", ")}`);

  const changes: { path: string; bytes: Buffer }[] = [];

  for (const [target, release] of wanted) {
    const path = inside(root, target);
    const waiting = inside(root, `blog-release/${site}/${release.date}/files/${target}`);
    const present = existsSync(path) ? readFileSync(path) : null;
    const bytes = existsSync(waiting) ? readFileSync(waiting) : present;

    if (bytes === null || sha256(bytes) !== release.files[target]) throw new Error(`${target}: missing, or not the reviewed bytes`);

    // What stands in the place already must be these bytes or an earlier released version.
    if (present && !releases.some(({ files }) => files[target] === sha256(present))) throw new Error(`${target}: changed after its review`);

    if (target === release.article) checkHead(app, release, bytes);

    if (!present?.equals(bytes)) changes.push({ path, bytes });
  }

  for (const { path, bytes } of changes) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, bytes);
  }

  return releases;
}
