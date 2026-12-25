import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL;

if (!url) throw new Error("DATABASE_URL is not set; load the branch's connection string first");

export default defineConfig({
  schema: "./src/schema.ts",
  dialect: "postgresql",
  dbCredentials: { url },
});
