import { date, integer, jsonb, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

import type { Entry, Meta } from "./types";

export const projects = pgTable("projects", {
  slug: text("slug").primaryKey(),
  position: integer("position").notNull(),
  group: text("group").notNull(),
  kind: text("kind").notNull(),
  name: text("name").notNull(),
  repo: text("repo").notNull(),
  status: text("status").notNull(),
  stars: integer("stars").notNull(),
  forks: integer("forks").notNull(),
  lastPush: timestamp("last_push", { withTimezone: true }),
  dateAdded: date("date_added").notNull(),
  data: jsonb("data").$type<Entry>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const catalogueMeta = pgTable("catalogue_meta", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<Meta>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// First-party counts of AI-engine referrals and AI crawler requests, one row
// per UTC day, site, kind, source and path. Daily totals only: no address,
// browser string or cookie is ever stored, so a row can't single out a visitor.
export const aiVisits = pgTable(
  "ai_visits",
  {
    day: date("day").notNull(),
    site: text("site").notNull(),
    kind: text("kind").$type<"referral" | "crawler">().notNull(),
    source: text("source").notNull(),
    path: text("path").notNull(),
    count: integer("count").notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.day, table.site, table.kind, table.source, table.path] })],
);
