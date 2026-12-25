import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

import * as schema from "./schema";

export function createDb(url = process.env.DATABASE_URL) {
  if (!url) {
    throw new Error("DATABASE_URL is not set: both sites read the catalogue from the shared Neon database");
  }

  return drizzle({ client: neon(url), schema });
}

export type Database = ReturnType<typeof createDb>;
