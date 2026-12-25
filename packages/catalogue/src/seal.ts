/**
 * Guilloche seals, after the rosette and wave-band drawing in ThreeUI's
 * Kinetic Lathe certificate (MIT, github.com/MengTo/threeui). Each project's
 * seal is seeded by its slug, so it is stable across builds and both sites
 * draw the same seal for the same project.
 */

const TAU = Math.PI * 2;

function hash(text: string): number {
  let h = 2166136261;

  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }

  return h >>> 0;
}

function rng(seed: number) {
  let s = seed || 1;

  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;

    return ((s >>> 0) % 100000) / 100000;
  };
}

const f = (n: number) => n.toFixed(2);

export type SealPaths = { rosette: string; band: string; rings: string; m: number };

/** Paths in a 200 by 200 box centred on 100,100. */
export function seal(slug: string, detail = 1): SealPaths {
  const r = rng(hash(slug));
  const m = 5 + Math.floor(r() * 13);
  const loops = 10 + Math.floor(r() * 8);
  const a = 46 + r() * 10;
  const d = 14 + r() * 12;
  const points = Math.round(360 * detail);

  let rosette = "";

  for (let k = 0; k < loops; k++) {
    const phi = (k / loops) * TAU;
    const radius = a * (1 - 0.06 * (k / loops));

    for (let i = 0; i <= points; i++) {
      const t = (i / points) * TAU;
      const x = 100 + radius * Math.cos(t) + d * Math.cos(m * t + phi);
      const y = 100 + radius * Math.sin(t) - d * Math.sin(m * t + phi);
      rosette += `${i ? "L" : "M"}${f(x)} ${f(y)}`;
    }
  }

  const waves = 24 + Math.floor(r() * 24);
  const strands = 5 + Math.floor(r() * 4);
  const bandRadius = 86;
  const amp = 3.2 + r() * 2.4;
  let band = "";

  for (let k = 0; k < strands; k++) {
    const phase = (k / strands) * TAU;

    for (let i = 0; i <= points; i++) {
      const u = i / points;
      const t = u * TAU;
      const rr = bandRadius + amp * Math.sin(waves * t + phase);
      band += `${i ? "L" : "M"}${f(100 + rr * Math.cos(t))} ${f(100 + rr * Math.sin(t))}`;
    }
  }

  const ring = (rad: number) =>
    `M${f(100 - rad)} 100a${f(rad)} ${f(rad)} 0 1 0 ${f(rad * 2)} 0a${f(rad)} ${f(rad)} 0 1 0 ${f(-rad * 2)} 0`;

  const rings = [bandRadius - amp - 3, bandRadius + amp + 3, 97].map(ring).join("");

  return { rosette, band, rings, m };
}
