#!/usr/bin/env bash
# Re-render a still of the maraca with Baku (headless Blender, scripted in JS).
# Usage: tools/renders/render.sh stage-dark|paper <output folder>
# Needs the `ba` command from Baku on PATH. The GLB is the one both sites serve.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
name=$1
out=$(cd "$2" && pwd)
work=$(mktemp -d)
cp "$here/../../apps/show/public/media/maraca.glb" "$work/maraca.glb"
cp "$here/load-maraca.js" "$here/light.js" "$work/"
params=$(sed "s|OUT|$out|g" "$here/$name.json")
ba --session "mwr-$name" script "$work/load-maraca.js" --root "$work" --params "{\"root\":\"$work\"}" > /dev/null
ba --session "mwr-$name" script "$work/light.js" --root "$work" --timeout_ms 1200000 --params "$params"
rm -rf "$work"
