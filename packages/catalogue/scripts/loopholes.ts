/**
 * Has Rattle check the hostile programs in tools/to-the-letter, and records the
 * ones it accepts in data/loopholes.json, with what each one printed.
 *
 *   pnpm loopholes              # all of them
 *   pnpm loopholes dice month   # only these folders
 *
 * A program that fails loses its record, so no datasheet can show it. See
 * tools/to-the-letter/README.md for the Rattle link and the memory it needs.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

import projects from "../data/projects.json";
import { carriesContract, loopholes } from "../src/loopholes";

const PROGRAMS = new URL("../../../tools/to-the-letter/", import.meta.url);

const RECORD = new URL("../data/loopholes.json", import.meta.url);

const only = process.argv.slice(2);

const unknown = only.filter((name) => !loopholes.some(({ program }) => program === name));

if (unknown.length > 0) throw new Error(`No such program: ${unknown.join(", ")}`);

const rattle = execFileSync("git", ["-C", "rattle", "rev-parse", "--short=7", "HEAD"], { cwd: PROGRAMS, encoding: "utf8" }).trim();

const diskCache = process.env.RATTLE_DISK_CACHE;

/** The hostile function itself, between the two markers in its source. */
function hostileCode(program: string): string {
  const source = readFileSync(new URL(`${program}/src/main.rt`, PROGRAMS), "utf8");
  const [, code] = /^ *\/\/ program\n([^]*?)\n *\/\/ end$/m.exec(source) ?? [];

  if (!code) throw new Error(`${program}: its source has no "// program" and "// end" lines`);
  const indent = /^ */.exec(code)?.[0] ?? "";

  return code.replaceAll(new RegExp(`^${indent}`, "gm"), "");
}

/** Bazel's exit status is the verdict: the executable of an earlier build can stay behind after a failure. */
function rattleAccepts(program: string): boolean {
  const cache = diskCache ? [`--disk_cache=${diskCache}`] : [];
  const { status } = spawnSync("bazel", ["build", "--jobs=1", ...cache, `//${program}`], { cwd: PROGRAMS, stdio: "inherit" });

  return status === 0;
}

let refused = 0;

for (const loophole of loopholes) {
  const { program, slug } = loophole;

  if (only.length > 0 && !only.includes(program)) continue;
  const code = hostileCode(program);
  const quote = projects.find((project) => project.slug === slug)?.contract?.code;

  if (!quote || !carriesContract(code, quote)) throw new Error(`${program}: it does not carry the contract quoted for ${slug}`);
  const accepted = rattleAccepts(program);

  loophole.accepted = accepted
    ? {
        rattle,
        on: new Date().toISOString().slice(0, 10),
        code,
        output: execFileSync(`bazel-bin/${program}/${program}`, { cwd: PROGRAMS, encoding: "utf8" }).trimEnd(),
      }
    : null;

  if (!accepted) refused += 1;
  writeFileSync(RECORD, `${JSON.stringify(loopholes, null, 2)}\n`);
  console.info(`${program}: ${accepted ? "accepted" : "REFUSED"}`);
}

if (refused > 0) process.exitCode = 1;
