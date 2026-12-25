import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The key a seed shows a site to have its pages read from the database again.
 * It is made from the database's own host and password, so whoever has it could
 * already write to that database, and a seed of one Neon branch cannot refresh a
 * site that reads another.
 */
export function refreshKey(url = process.env.DATABASE_URL): string {
  if (!url) throw new Error("DATABASE_URL is not set: the refresh key is made from it");

  const { hostname, password } = new URL(url);

  if (!password) throw new Error("DATABASE_URL has no password to make the refresh key from");

  // Neon's pooled and direct hosts name the same database.
  return createHmac("sha256", password).update(`refresh ${hostname.replace("-pooler.", ".")}`).digest("hex");
}

export function mayRefresh(request: Request): boolean {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${refreshKey()}`);

  return given.length === wanted.length && timingSafeEqual(given, wanted);
}
