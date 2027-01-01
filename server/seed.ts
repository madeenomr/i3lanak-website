/**
 * Runs at server start:
 *  1. applies the checked-in migrations in ./drizzle (creates the tables in a fresh copy);
 *  2. seeds the fictional sample content once, only when the tables are empty.
 * The seed version is recorded in site_settings, so clearing the sample data from /admin
 * (or editing it) is never undone by a restart.
 */
import path from "node:path";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { nanoid } from "nanoid";
import { brand } from "../shared/brand.config";
import { zonedDate, zonedTime } from "../shared/slots";
import { callRequests, projects } from "../drizzle/schema";
import * as db from "./db";
import { SEED_VERSION, seedCalls, seedProjects, seedSettings } from "./seedData";

async function runMigrations() {
  const d = await db.getDb();
  if (!d) return;
  await migrate(d, { migrationsFolder: path.resolve(process.cwd(), "drizzle") });
}

/** Call time `dayOffset` working days from today (negative = in the past), on a bookable weekday. */
export function slotFromOffset(dayOffset: number, time: string, now = new Date()): Date {
  const weekdays = brand.call.weekdays as readonly number[];
  const step = dayOffset >= 0 ? 1 : -1;
  let left = Math.abs(dayOffset);
  let cursor = now;
  let d = zonedDate(cursor, brand.timeZone);
  let guard = 0;
  while ((left > 0 || !weekdays.includes(d.weekday)) && guard++ < 60) {
    cursor = new Date(cursor.getTime() + step * 86400000);
    d = zonedDate(cursor, brand.timeZone);
    if (weekdays.includes(d.weekday)) left--;
  }
  const [h, m] = time.split(":").map(Number);
  return zonedTime(d.year, d.month, d.day, h, m, brand.timeZone);
}
async function seedOnce() {
  const settings = await db.getSettings();
  if (settings.seedVersion >= SEED_VERSION) return;
  const counts = await db.countRows();
  const d = await db.getDb();
  if (!d) return;
  if (counts.projects === 0) {
    await d.insert(projects).values(seedProjects);
  }
  if (counts.calls === 0) {
    await d.insert(callRequests).values(
      seedCalls.map(c => {
        const slot = slotFromOffset(c.dayOffset, c.time);
        return {
          token: c.token || nanoid(24),
          name: c.name,
          company: c.company,
          email: c.email,
          hiringFor: c.hiringFor,
          note: c.note,
          slotStart: slot,
          status: c.status,
          confirmedStart: c.status === "confirmed" || c.status === "done" ? slot : null,
          ownerMessage: c.ownerMessage,
        };
      }),
    );
  }
  await db.updateSettings({
    seedVersion: SEED_VERSION,
    ...(settings.seedVersion === 0 ? seedSettings : {}),
  });
  console.log("[Seed] Sample content added");
}

export async function prepareDatabase() {
  if (!process.env.DATABASE_URL) {
    console.warn("[Seed] DATABASE_URL missing; skipping migrations and seed");
    return;
  }
  try {
    await runMigrations();
    await seedOnce();
  } catch (error) {
    console.error("[Seed] Database preparation failed:", error instanceof Error ? error.message : error);
  }
}
