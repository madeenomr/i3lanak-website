import {
  boolean,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type ProcessStep = { title: string; body: string; image?: string | null; caption?: string | null };
export type ResultStat = { value: string; label: string };

/** Portfolio projects shown on the home page and at /work/:slug. */
export const projects = mysqlTable("projects", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  title: varchar("title", { length: 120 }).notNull(),
  client: varchar("client", { length: 160 }).notNull().default(""),
  category: mysqlEnum("category", ["branding", "packaging", "web"]).notNull(),
  year: int("year").notNull(),
  /** One line for cards. */
  summary: varchar("summary", { length: 240 }).notNull().default(""),
  background: text("background").notNull(),
  role: text("role").notNull(),
  process: json("process").$type<ProcessStep[]>().notNull(),
  results: json("results").$type<ResultStat[]>().notNull(),
  coverImage: varchar("coverImage", { length: 600 }).notNull().default(""),
  /** Code-drawn card art and paper colour for the stacked hero cards. */
  art: varchar("art", { length: 20 }).notNull().default("tea"),
  color: varchar("color", { length: 20 }).notNull().default("paper"),
  position: int("position").notNull().default(0),
  published: boolean("published").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

/** Single-row table (id = 1): open-to-work switch, seed bookkeeping, owner claim code. */
export const siteSettings = mysqlTable("site_settings", {
  id: int("id").primaryKey(),
  openToWork: boolean("openToWork").notNull().default(true),
  availabilityNote: varchar("availabilityNote", { length: 160 }).notNull().default(""),
  seedVersion: int("seedVersion").notNull().default(0),
  claimCodeHash: varchar("claimCodeHash", { length: 128 }),
  claimExpiresAt: timestamp("claimExpiresAt"),
  claimAttempts: int("claimAttempts").notNull().default(0),
  claimSentAt: timestamp("claimSentAt"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SiteSettings = typeof siteSettings.$inferSelect;

export const CALL_STATUSES = ["requested", "confirmed", "done", "declined", "cancelled"] as const;
export type CallStatus = (typeof CALL_STATUSES)[number];

/** 15-minute call requests from recruiters. The visitor follows it at /r/:token. */
export const callRequests = mysqlTable("call_requests", {
  id: int("id").autoincrement().primaryKey(),
  token: varchar("token", { length: 40 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  company: varchar("company", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  hiringFor: varchar("hiringFor", { length: 160 }).notNull().default(""),
  note: text("note"),
  /** Start time the recruiter picked. */
  slotStart: timestamp("slotStart").notNull(),
  status: mysqlEnum("status", CALL_STATUSES).notNull().default("requested"),
  /** Start time Mateo confirmed (may differ from slotStart). */
  confirmedStart: timestamp("confirmedStart"),
  /** Short message from Mateo shown on the status page. */
  ownerMessage: text("ownerMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CallRequest = typeof callRequests.$inferSelect;
export type InsertCallRequest = typeof callRequests.$inferInsert;
