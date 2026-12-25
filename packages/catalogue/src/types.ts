import { z } from "zod";

// Zod probes for eval to build faster parsers. The sites' content policy blocks
// eval, so each probe would be logged as a violation in the visitor's browser.
z.config({ jitless: true });

export const GROUPS = ["written", "stack", "community"] as const;

export const KINDS = [
  "compiler",
  "compression",
  "graphics",
  "math",
  "machine-model",
  "learning",
  "port",
  "library",
  "tooling",
] as const;

export const PROVED = [
  "memory-safety",
  "functional-correctness",
  "termination",
  "floating-point",
  "concurrency",
] as const;

export const REACH_STEPS = ["source", "mir", "x86", "model"] as const;

const ReachValue = z.boolean().nullable();

export const PictureSchema = z.object({
  file: z.string(),
  repoPath: z.string(),
  caption: z.string(),
  credit: z.string(),
  /** Path under each app's public folder, set when the picture is copied into the sites. */
  src: z.string().nullable().default(null),
  width: z.number().int().nullable().default(null),
  height: z.number().int().nullable().default(null),
});

export const NumberSchema = z.object({
  value: z.string(),
  label: z.string(),
  source: z.string().url(),
});

export const ExhibitSchema = z.object({
  order: z.number().int().positive(),
  title: z.string(),
  headline: z.string(),
  number: z.string(),
  numberLabel: z.string(),
  caption: z.string(),
  /** Which media the exhibit shows: a picture or plot from `pictures`, typed terminal text, or the contract as a plaque. */
  media: z.enum(["picture", "terminal", "plot", "contract"]),
  picture: z.string().nullable().default(null),
});

export const EntrySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  branch: z.string(),
  path: z.string().nullable(),
  group: z.enum(GROUPS),
  kind: z.enum(KINDS),
  proved: z.array(z.enum(PROVED)),
  summary: z.string().max(160),
  description: z.string(),
  readmeExcerpt: z.string().nullable(),
  readmeUrl: z.string().url().nullable(),
  contract: z
    .object({ code: z.string(), file: z.string(), url: z.string().url() })
    .nullable(),
  build: z.string().nullable(),
  reach: z.object({ source: ReachValue, mir: ReachValue, x86: ReachValue, model: ReachValue }),
  /** What the steps cover, where that is less than a reader would take them to. */
  reachNote: z.string().optional(),
  /** What the proved properties cover, where that is less than their names say. */
  provedNote: z.string().optional(),
  numbers: z.array(NumberSchema),
  pictures: z.array(PictureSchema),
  terminal: z.string().nullable(),
  license: z.string().nullable(),
  stars: z.number().int().nonnegative(),
  forks: z.number().int().nonnegative(),
  lastPush: z.string().nullable(),
  dateAdded: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  /** The day the entry's own words or marks last changed, when that was after it was listed. Stars, forks and pushes do not count. */
  changed: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(["code", "name-only"]),
  upstreamPr: z.string().url().nullable(),
  homepage: z.string().url(),
  exhibit: ExhibitSchema.nullable().default(null),
});

export const MetaSchema = z.object({
  upstreamRepo: z.string(),
  stars: z.number().int(),
  forks: z.number().int(),
  openIssuesAndPrs: z.number().int().nullable(),
  mainSha: z.string(),
  releasedAt: z.string(),
  threatModelUrl: z.string().url(),
  statusWording: z.string(),
  refreshedAt: z.string(),
});

/**
 * What a hand check of one machine can say about the 2038 clock. Silent covers
 * no answer and an answer that settles nothing, so it never adds to gone.
 */
export const MACHINE_STATES = ["living", "gone", "silent"] as const;

export const CheckedMachineSchema = z
  .object({
    /** What the machine is, in words that name neither its owner nor its place. */
    machine: z.string().min(1),
    state: z.enum(MACHINE_STATES),
    checkedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    evidence: z.string().url(),
    /** The two people who reached this state separately. */
    checkedBy: z.tuple([z.string().min(1), z.string().min(1)]),
  })
  .refine(({ checkedBy: [first, second] }) => first !== second, "a second person must reach the same state");

export const ClockRecordSchema = z.object({ machines: z.array(CheckedMachineSchema) });

/** A hostile program that keeps a contract quoted in the catalogue to the letter. Its source is in tools/to-the-letter. */
export const LoopholeSchema = z.object({
  /** The catalogue entry whose contract it keeps. */
  slug: z.string(),
  /** Its folder in tools/to-the-letter. */
  program: z.string(),
  /** What the contract's words ask for. */
  promise: z.string(),
  /** What the hostile program does instead. */
  result: z.string(),
  /** What the words leave out. */
  leftOut: z.string(),
  /** What a fair reader should know about the project, if anything. */
  note: z.string().nullable(),
  /** Written only by `pnpm loopholes`, after Rattle checked the program's proofs. Without it, no page shows the program. */
  accepted: z
    .object({
      rattle: z.string(),
      on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      code: z.string(),
      output: z.string(),
    })
    .nullable(),
});

export const LoopholesSchema = z.array(LoopholeSchema);

export type Loophole = z.infer<typeof LoopholeSchema>;

export type AcceptedLoophole = Loophole & { accepted: NonNullable<Loophole["accepted"]> };

export type MachineState = (typeof MACHINE_STATES)[number];

export type CheckedMachine = z.infer<typeof CheckedMachineSchema>;

export type Entry = z.infer<typeof EntrySchema>;

export type Meta = z.infer<typeof MetaSchema>;

export type Group = (typeof GROUPS)[number];

export type Kind = (typeof KINDS)[number];

export type Proved = (typeof PROVED)[number];

export type ReachStep = (typeof REACH_STEPS)[number];

export type Catalogue = { projects: Entry[]; meta: Meta };

export const GROUP_LABEL: Record<Group, string> = {
  written: "Written in Rattle",
  stack: "Proof stack",
  community: "Community",
};

export const KIND_LABEL: Record<Kind, string> = {
  compiler: "Compiler",
  compression: "Compression",
  graphics: "Graphics",
  math: "Mathematics",
  "machine-model": "Machine model",
  learning: "Learning",
  port: "Port",
  library: "Library",
  tooling: "Tooling",
};

export const PROVED_LABEL: Record<Proved, string> = {
  "memory-safety": "Memory safety",
  "functional-correctness": "Functional correctness",
  termination: "Termination",
  "floating-point": "Floating point",
  concurrency: "Concurrency",
};

export const REACH_LABEL: Record<ReachStep, string> = {
  source: "Contract",
  mir: "MIR",
  x86: "x86 bytes",
  model: "x86 model",
};

export const CONTACT_EMAIL = "support@raijuna.com";
