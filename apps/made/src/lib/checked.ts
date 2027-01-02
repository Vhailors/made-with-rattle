import type { Entry } from "@rattle/catalogue/types";

export const CHECKED_ON = "2027-01-02";

// Only successful proof builds, keyed by the exact source revision and quoted lines.
// A new quote needs its own run, even if the project keeps its slug.
const accepted = [
  {
    source: "https://github.com/RitOnchain/opentick/blob/5ca2a77fc4cc3e97cfd19509753653a6c237b265/crates/types/src/lib.rt#L174-L179",
    fn: "clamp_non_negative",
    target: "//crates/types:opentick_types",
  },
  {
    source: "https://github.com/RitOnchain/terminal-zero/blob/1ae0e1c6d4fc72da0b797bc2855db80ad5a6b96e/crates/types/src/lib.rt#L111-L116",
    fn: "clamp_non_negative",
    target: "//crates/types:tz_types",
  },
  {
    source: "https://github.com/RattleSolana/boros/blob/09a130a8bb7bd44781cc690d7bc270a6489f7969/rattle/linalg/src/pointwise.rt#L11-L25",
    fn: "sum",
    target: "//rattle/linalg:linalg",
  },
  {
    source: "https://github.com/johnpyp/rattle-libs/blob/e5e4f1ad5a638eefd3b581063ae24d91573d05be/lib/datetime/calendar/src/lib.rt#L53-L61",
    fn: "year_start",
    target: "//lib/datetime/calendar:rattle_datetime_calendar",
  },
  {
    source: "https://github.com/Amir-BK/FangEngine/blob/093c1ac182deef8ecc837f6595b1a4d469c0f710/examples/rules/src/lib.rt#L92-L101",
    fn: "xp_needed",
    target: "//examples/rules:rules",
  },
  {
    source: "https://github.com/sis-factory/rattle-factory/blob/43fce76901df9510222f89eacec3952c930a1c38/rattle/permissions/src/main.rt#L86-L97",
    fn: "holds",
    target: "//rattle/permissions:permissions",
  },
  {
    source: "https://github.com/dberget/pcbl/blob/47317faf5ada8eb1b65b5a0d97f89758e5b2870d/geometry/src/segments.rt#L124-L134",
    fn: "point_nm",
    target: "//geometry:geometry",
  },
  {
    source: "https://github.com/anbani/anbani/blob/07bad79c26e7f5cab5088c96949e6830523090fe/packages/rattle/qualification/src/main.rt#L3-L9",
    fn: "increment",
    target: "//packages/rattle/qualification:qualification",
  },
  {
    source: "https://github.com/offlineartisan/rattlecage/blob/beb8a1ddfbb03ab244fd52bc6e5bee5933612151/proofs/dsp_core/src/lib.rt#L101-L109",
    fn: "cmul32",
    target: "//proofs/dsp_core:dsp_core",
  },
  {
    source: "https://github.com/janosh/blog/blob/6d2a8f93354ab69962f9457fdc87d8ffca64d1cc/src/routes/posts/verified-dft/code/dft/fft_map/src/lib.rt#L44-L51",
    fn: "product_grid",
    target: "//src/routes/posts/verified-dft/code/dft/fft_map:fft_map",
  },
];

export function acceptedProof(entry: Entry) {
  const proof = accepted.find(({ source }) => source === entry.contract?.url);

  if (!proof || !entry.contract?.code.includes(`fn ${proof.fn}(`)) return;

  const commit = proof.source.split("/blob/")[1]?.slice(0, 7);

  if (commit) return { ...proof, commit };
}
