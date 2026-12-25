#!/usr/bin/env bash
# Compiles the ten programs WITHOUT proofs and prints what each one does. It shows nothing about whether Rattle accepts them.
# Usage: ./compile.sh [NAME]...   (all ten by default). README.md says how to link Rattle first.
set -euo pipefail
cd "$(dirname "$0")"
names=("$@")
[ ${#names[@]} -gt 0 ] || names=(*/BUILD.bazel) && names=("${names[@]%/BUILD.bazel}")
library=(core os access heap global alloc std)
[ -e bazel-bin/external/rattle+/library/std/std.rti ] ||
  bazel build --jobs=2 --disk_cache="${RATTLE_DISK_CACHE:-$HOME/.cache/rattle}" --output_groups=code "${library[@]/#/@rattle//library/}"
crates=()
for crate in "${library[@]}"; do crates+=("$crate=bazel-bin/external/rattle+/library/$crate/$crate.rti"); done
out=$(mktemp -d "${TMPDIR:-/var/tmp}/to-the-letter.XXXXXX")
trap 'rm -rf "$out"' EXIT
for name in "${names[@]}"; do
  echo "== $name"
  rattle/build/rattle build --unproved --crate-name "$name" --output "$out/$name" \
    --library-crates "$(IFS=,; echo "${library[*]}")" "${crates[@]}" "$name=$name/src/main.rt,core,alloc,std"
  "$out/$name"
done
