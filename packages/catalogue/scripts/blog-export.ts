/**
 * Writes a clean copy of one commit, ready to build one of the two sites, and
 * checks its articles. It deploys nothing.
 *
 *   RAIJUNA_BLOG_RELEASES=<hashes> pnpm blog:export <madewithrattle|rattle-show> <new folder> [commit]
 *
 * The copy holds only committed files, and nothing of the other site's blog. A new
 * article must have reached the commit on its own day: that is when it is merged.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { z } from "zod";

import { BLOGS, BLOG_SITES, berlinDay, prepareBlog, recordedReleases } from "../src/blog-release";

const root = resolve(import.meta.dirname, "../../..");

const [siteName, folder, revision = "HEAD"] = process.argv.slice(2);

const site = z.enum(BLOG_SITES).parse(siteName);

if (!folder) throw new Error("Name a new folder for the copy");

if (process.env.RAIJUNA_BLOG_RELEASES === undefined) throw new Error("Set RAIJUNA_BLOG_RELEASES, also when it is empty");

// pnpm runs this from the package, so a relative folder is read from where the command was typed.
const target = resolve(process.env.INIT_CWD ?? process.cwd(), folder);

if (!relative(root, target).startsWith("..")) throw new Error("The copy must be outside the repository");

const git = (...words: string[]) => execFileSync("git", words, { cwd: root, encoding: "utf8" }).trim();

const commit = git("rev-parse", "--verify", `${revision}^{commit}`);

mkdirSync(target);

try {
  execFileSync("tar", ["-x", "-C", target], {
    input: execFileSync("git", ["archive", commit], { cwd: root, maxBuffer: 2 ** 31 - 1 }),
  });

  for (const other of BLOG_SITES.filter((name) => name !== site)) {
    const { app } = BLOGS[other];
    const articles = join(target, `apps/${app}/content/blog`);

    rmSync(join(target, "blog-release", other), { recursive: true });
    rmSync(join(target, `apps/${app}/public/media/blog`), { recursive: true, force: true });

    for (const file of readdirSync(articles)) {
      if (file !== "README.md") rmSync(join(articles, file), { recursive: true });
    }
  }

  const releases = prepareBlog(target, site);
  const recorded = recordedReleases(target, site);

  const early = readdirSync(join(target, "blog-release", site), { withFileTypes: true }).filter(
    (entry) => entry.isDirectory() && !releases.some(({ date }) => date === entry.name),
  );

  if (early.length > 0) throw new Error(`Committed but not cleared: ${early.map((entry) => entry.name).join(", ")}`);

  const added = releases.filter(({ id }) => !recorded.includes(id));

  for (const release of added) {
    for (const file of Object.keys(release.files)) {
      const merged = git("log", "-1", "--first-parent", "-m", "--format=%ct", commit, "--", file);
      const day = merged === "" ? "no day" : berlinDay(new Date(Number(merged) * 1000));

      if (day !== release.date) throw new Error(`${file}: merged on ${day}, but its day is ${release.date}`);
    }
  }

  console.info(JSON.stringify({ site, commit, folder: target, added: added.map(({ url }) => url), releases: releases.map(({ id }) => id) }, null, 2));
} catch (error) {
  rmSync(target, { recursive: true });

  throw error;
}
