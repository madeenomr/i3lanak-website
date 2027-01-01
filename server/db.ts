import { and, asc, desc, eq, gt, inArray, ne, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  callRequests,
  InsertCallRequest,
  InsertProject,
  InsertUser,
  projects,
  siteSettings,
  users,
  type CallStatus,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

async function db() {
  const d = await getDb();
  if (!d) throw new Error("Database is not available");
  return d;
}

/* ---------------- users ---------------- */

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }
  const d = await db();
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    const value = user[field];
    if (value === undefined) continue;
    values[field] = value ?? null;
    updateSet[field] = value ?? null;
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (ENV.ownerOpenId && user.openId === ENV.ownerOpenId) {
    // The platform's owner hint, when supplied, makes the project owner admin.
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
  await d.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const d = await getDb();
  if (!d) return undefined;
  const result = await d.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function countAdmins(): Promise<number> {
  const d = await db();
  const rows = await d.select({ n: sql<number>`count(*)` }).from(users).where(eq(users.role, "admin"));
  return Number(rows[0]?.n ?? 0);
}

export async function makeAdmin(userId: number) {
  const d = await db();
  await d.update(users).set({ role: "admin" }).where(eq(users.id, userId));
}

/* ---------------- site settings ---------------- */

export async function getSettings() {
  const d = await db();
  const rows = await d.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
  if (rows[0]) return rows[0];
  await d.insert(siteSettings).values({ id: 1 }).onDuplicateKeyUpdate({ set: { id: 1 } });
  return (await d.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1))[0];
}

export async function updateSettings(patch: Partial<typeof siteSettings.$inferInsert>) {
  const d = await db();
  await getSettings();
  await d.update(siteSettings).set(patch).where(eq(siteSettings.id, 1));
  return getSettings();
}

/* ---------------- projects ---------------- */

export async function listProjects(opts: { includeHidden?: boolean } = {}) {
  const d = await db();
  const q = d.select().from(projects);
  const rows = opts.includeHidden
    ? await q.orderBy(asc(projects.position), asc(projects.id))
    : await q.where(eq(projects.published, true)).orderBy(asc(projects.position), asc(projects.id));
  return rows;
}

export async function getProjectBySlug(slug: string) {
  const d = await db();
  const rows = await d.select().from(projects).where(eq(projects.slug, slug)).limit(1);
  return rows[0];
}

export async function slugTaken(slug: string, exceptId?: number) {
  const d = await db();
  const cond = exceptId ? and(eq(projects.slug, slug), ne(projects.id, exceptId)) : eq(projects.slug, slug);
  const rows = await d.select({ id: projects.id }).from(projects).where(cond).limit(1);
  return rows.length > 0;
}

export async function createProject(data: InsertProject) {
  const d = await db();
  const maxRow = await d.select({ m: sql<number>`coalesce(max(${projects.position}), 0)` }).from(projects);
  const position = Number(maxRow[0]?.m ?? 0) + 1;
  await d.insert(projects).values({ ...data, position });
  return getProjectBySlug(data.slug);
}

export async function updateProject(id: number, data: Partial<InsertProject>) {
  const d = await db();
  await d.update(projects).set(data).where(eq(projects.id, id));
}

export async function deleteProject(id: number) {
  const d = await db();
  await d.delete(projects).where(eq(projects.id, id));
}

export async function reorderProjects(ids: number[]) {
  const d = await db();
  for (let i = 0; i < ids.length; i++) {
    await d.update(projects).set({ position: i + 1 }).where(eq(projects.id, ids[i]));
  }
}

/* ---------------- call requests ---------------- */

export async function createCallRequest(data: InsertCallRequest) {
  const d = await db();
  await d.insert(callRequests).values(data);
  return getCallByToken(data.token);
}

export async function getCallByToken(token: string) {
  const d = await db();
  const rows = await d.select().from(callRequests).where(eq(callRequests.token, token)).limit(1);
  return rows[0];
}

export async function listCalls() {
  const d = await db();
  return d.select().from(callRequests).orderBy(desc(callRequests.createdAt)).limit(300);
}

export async function getCallById(id: number) {
  const d = await db();
  const rows = await d.select().from(callRequests).where(eq(callRequests.id, id)).limit(1);
  return rows[0];
}

export async function updateCall(id: number, patch: Partial<InsertCallRequest>) {
  const d = await db();
  await d.update(callRequests).set(patch).where(eq(callRequests.id, id));
  const rows = await d.select().from(callRequests).where(eq(callRequests.id, id)).limit(1);
  return rows[0];
}

/** Future start times already held by a requested or confirmed call. */
export async function takenSlots(): Promise<number[]> {
  const d = await db();
  const now = new Date();
  const active: CallStatus[] = ["requested", "confirmed"];
  const rows = await d
    .select({ slotStart: callRequests.slotStart, confirmedStart: callRequests.confirmedStart, status: callRequests.status })
    .from(callRequests)
    .where(
      and(
        inArray(callRequests.status, active),
        or(gt(callRequests.slotStart, now), gt(callRequests.confirmedStart, now)),
      ),
    );
  return rows
    .map(r => (r.status === "confirmed" && r.confirmedStart ? r.confirmedStart : r.slotStart).getTime())
    .filter(t => t > now.getTime());
}

export async function countRows() {
  const d = await db();
  const [p] = await d.select({ n: sql<number>`count(*)` }).from(projects);
  const [c] = await d.select({ n: sql<number>`count(*)` }).from(callRequests);
  return { projects: Number(p?.n ?? 0), calls: Number(c?.n ?? 0) };
}
