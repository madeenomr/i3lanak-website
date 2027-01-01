import { createHash, randomInt } from "node:crypto";
import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { brand } from "../shared/brand.config";
import { formatSlot, isOfferedSlot } from "../shared/slots";
import { getSessionCookieOptions } from "./_core/cookies";
import { notifyOwner } from "./_core/notification";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { storagePut } from "./storage";

/* ---------------- helpers ---------------- */

const ownerTime = (d: Date) => `${formatSlot(d, brand.timeZone)} (${brand.timeZoneLabel})`;

/** Owner notification in the background: a slow or failed notification never holds up the visitor. */
function tellOwner(title: string, content: string) {
  void notifyOwner({ title, content }).catch(error => {
    console.warn("[Notify] skipped:", error instanceof Error ? error.message : error);
  });
}

/** Runs slot checks and writes one at a time, so two visitors cannot take the same time. */
let slotQueue: Promise<unknown> = Promise.resolve();
function withSlotLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = slotQueue.then(fn, fn);
  slotQueue = run.catch(() => undefined);
  return run;
}

async function assertSlotFree(slot: Date, exceptToken?: string, { offeredOnly = true } = {}) {
  if (offeredOnly && !isOfferedSlot(slot)) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "That time is no longer offered. Pick another one." });
  }
  const taken = await db.takenSlots();
  if (taken.includes(slot.getTime())) {
    if (exceptToken) {
      const own = await db.getCallByToken(exceptToken);
      const ownTime = own && (own.confirmedStart ?? own.slotStart).getTime();
      if (ownTime === slot.getTime()) return;
    }
    throw new TRPCError({ code: "CONFLICT", message: "Someone just took that time. Pick another one." });
  }
}

type CallRow = NonNullable<Awaited<ReturnType<typeof db.getCallByToken>>>;

/** Public view of a call request (the token holder sees their own request). */
function publicCall(c: CallRow) {
  return {
    token: c.token,
    name: c.name,
    company: c.company,
    email: c.email,
    hiringFor: c.hiringFor,
    note: c.note,
    slotStart: c.slotStart,
    confirmedStart: c.confirmedStart,
    status: c.status,
    ownerMessage: c.ownerMessage,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

const processStep = z.object({
  title: z.string().trim().min(1).max(120),
  body: z.string().trim().max(1200),
  image: z.string().trim().max(600).nullable().optional(),
  caption: z.string().trim().max(160).nullable().optional(),
});
const resultStat = z.object({
  value: z.string().trim().min(1).max(24),
  label: z.string().trim().min(1).max(60),
});
const projectInput = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  title: z.string().trim().min(1).max(120),
  client: z.string().trim().max(160).default(""),
  category: z.enum(["branding", "packaging", "web"]),
  year: z.number().int().min(1990).max(2100),
  summary: z.string().trim().max(240).default(""),
  background: z.string().trim().max(4000).default(""),
  role: z.string().trim().max(2000).default(""),
  process: z.array(processStep).max(8).default([]),
  results: z.array(resultStat).max(4).default([]),
  coverImage: z.string().trim().max(600).default(""),
  art: z.enum(["tea", "grid", "cloud", "wave", "arch", "calendar"]).default("tea"),
  color: z.enum(["paper", "mustard", "mint", "tomato", "sky"]).default("paper"),
  published: z.boolean().default(true),
});

const hashCode = (userId: number, code: string) =>
  createHash("sha256").update(`${userId}:${code}`).digest("hex");

const CLAIM_TTL_MS = 15 * 60 * 1000;
const CLAIM_RESEND_MS = 60 * 1000;
const CLAIM_MAX_ATTEMPTS = 5;

/* ---------------- router ---------------- */

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  site: router({
    get: publicProcedure.query(async () => {
      const s = await db.getSettings();
      return { openToWork: s.openToWork, availabilityNote: s.availabilityNote };
    }),
    update: adminProcedure
      .input(z.object({ openToWork: z.boolean().optional(), availabilityNote: z.string().trim().max(160).optional() }))
      .mutation(async ({ input }) => {
        const s = await db.updateSettings(input);
        return { openToWork: s.openToWork, availabilityNote: s.availabilityNote };
      }),
  }),

  projects: router({
    list: publicProcedure.query(() => db.listProjects()),
    bySlug: publicProcedure.input(z.object({ slug: z.string().min(1).max(80) })).query(async ({ input }) => {
      const list = await db.listProjects();
      const index = list.findIndex(p => p.slug === input.slug);
      if (index === -1) return null;
      const next = list.length > 1 ? list[(index + 1) % list.length] : null;
      return {
        project: list[index],
        next: next
          ? { slug: next.slug, title: next.title, category: next.category, coverImage: next.coverImage, art: next.art, color: next.color }
          : null,
      };
    }),

    adminList: adminProcedure.query(() => db.listProjects({ includeHidden: true })),
    save: adminProcedure
      .input(projectInput.extend({ id: z.number().int().positive().optional() }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        if (await db.slugTaken(data.slug, id)) {
          throw new TRPCError({ code: "CONFLICT", message: "Another project already uses this link name." });
        }
        if (id) {
          await db.updateProject(id, data);
          return db.getProjectBySlug(data.slug);
        }
        return db.createProject(data);
      }),
    setPublished: adminProcedure
      .input(z.object({ id: z.number().int().positive(), published: z.boolean() }))
      .mutation(async ({ input }) => {
        await db.updateProject(input.id, { published: input.published });
        return { ok: true } as const;
      }),
    remove: adminProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input }) => {
      await db.deleteProject(input.id);
      return { ok: true } as const;
    }),
    reorder: adminProcedure
      .input(z.object({ ids: z.array(z.number().int().positive()).min(1).max(100) }))
      .mutation(async ({ input }) => {
        await db.reorderProjects(input.ids);
        return { ok: true } as const;
      }),
    upload: adminProcedure
      .input(
        z.object({
          fileName: z.string().trim().min(1).max(160),
          contentType: z.enum(["image/png", "image/jpeg", "image/webp", "image/gif"]),
          base64: z.string().min(10).max(14_000_000),
        }),
      )
      .mutation(async ({ input }) => {
        const safe = input.fileName.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "") || "image";
        const { url } = await storagePut(`work/${nanoid(8)}-${safe}`, Buffer.from(input.base64, "base64"), input.contentType);
        return { url };
      }),
  }),

  calls: router({
    takenSlots: publicProcedure.query(() => db.takenSlots()),
    create: publicProcedure
      .input(
        z.object({
          name: z.string().trim().min(2).max(120),
          company: z.string().trim().min(1).max(160),
          email: z.string().trim().email().max(320),
          hiringFor: z.string().trim().max(160).default(""),
          note: z.string().trim().max(1000).optional(),
          slotStart: z.date(),
        }),
      )
      .mutation(async ({ input }) => {
        const token = nanoid(24);
        const created = await withSlotLock(async () => {
          await assertSlotFree(input.slotStart);
          return db.createCallRequest({
            token,
            name: input.name,
            company: input.company,
            email: input.email,
            hiringFor: input.hiringFor,
            note: input.note || null,
            slotStart: input.slotStart,
            status: "requested",
          });
        });
        tellOwner(
          `New 15-min call request: ${input.name}, ${input.company}`,
          [
            `${input.name} (${input.email}) from ${input.company} asked for a ${brand.call.minutes}-minute call.`,
            `Time: ${ownerTime(input.slotStart)}`,
            input.hiringFor ? `Hiring for: ${input.hiringFor}` : "",
            input.note ? `Note: ${input.note}` : "",
            "Confirm, move or decline it in /admin.",
          ]
            .filter(Boolean)
            .join("\n"),
        );
        return { token: created?.token ?? token };
      }),
    status: publicProcedure.input(z.object({ token: z.string().min(8).max(40) })).query(async ({ input }) => {
      const c = await db.getCallByToken(input.token);
      return c ? publicCall(c) : null;
    }),
    cancel: publicProcedure.input(z.object({ token: z.string().min(8).max(40) })).mutation(async ({ input }) => {
      const c = await db.getCallByToken(input.token);
      if (!c) throw new TRPCError({ code: "NOT_FOUND", message: "Request not found" });
      if (c.status !== "requested" && c.status !== "confirmed") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "This call can no longer be cancelled." });
      }
      const updated = await db.updateCall(c.id, { status: "cancelled" });
      tellOwner(
        `Call cancelled: ${c.name}, ${c.company}`,
        `${c.name} cancelled the call on ${ownerTime(c.confirmedStart ?? c.slotStart)}.`,
      );
      return publicCall(updated!);
    }),
    reschedule: publicProcedure
      .input(z.object({ token: z.string().min(8).max(40), slotStart: z.date() }))
      .mutation(async ({ input }) => {
        const c = await db.getCallByToken(input.token);
        if (!c) throw new TRPCError({ code: "NOT_FOUND", message: "Request not found" });
        if (c.status !== "requested" && c.status !== "confirmed") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "This call can no longer be moved." });
        }
        const updated = await withSlotLock(async () => {
          await assertSlotFree(input.slotStart, input.token);
          return db.updateCall(c.id, {
            slotStart: input.slotStart,
            status: "requested",
            confirmedStart: null,
          });
        });
        tellOwner(
          `Call moved: ${c.name}, ${c.company}`,
          `${c.name} asked to move the call from ${ownerTime(c.confirmedStart ?? c.slotStart)} to ${ownerTime(input.slotStart)}. Confirm it in /admin.`,
        );
        return publicCall(updated!);
      }),

    adminList: adminProcedure.query(() => db.listCalls()),
    update: adminProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          status: z.enum(["requested", "confirmed", "done", "declined", "cancelled"]).optional(),
          confirmedStart: z.date().nullable().optional(),
          ownerMessage: z.string().trim().max(600).nullable().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        const { id, ...patch } = input;
        const current = await db.getCallById(id);
        if (!current) throw new TRPCError({ code: "NOT_FOUND", message: "Request not found" });
        const next: Parameters<typeof db.updateCall>[1] = {};
        if (patch.status) next.status = patch.status;
        if (patch.confirmedStart !== undefined) next.confirmedStart = patch.confirmedStart;
        if (patch.status === "confirmed" && !patch.confirmedStart && !current.confirmedStart) {
          next.confirmedStart = current.slotStart;
        }
        if (patch.ownerMessage !== undefined) next.ownerMessage = patch.ownerMessage || null;
        const status = next.status ?? current.status;
        const start = next.confirmedStart !== undefined ? next.confirmedStart : current.confirmedStart;
        const moved = start && start.getTime() !== (current.confirmedStart ?? current.slotStart).getTime();
        if ((status === "requested" || status === "confirmed") && moved) {
          return withSlotLock(async () => {
            await assertSlotFree(start, current.token, { offeredOnly: false });
            return db.updateCall(id, next);
          });
        }
        return db.updateCall(id, next);
      }),
  }),

  /* Owner access: the project owner becomes admin with a one-time code sent as a Manus owner notification. */
  owner: router({
    state: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role === "admin") return { isAdmin: true, canClaim: false, codeSent: false };
      const admins = await db.countAdmins();
      const s = await db.getSettings();
      const codeSent = Boolean(s.claimExpiresAt && s.claimExpiresAt.getTime() > Date.now());
      return { isAdmin: false, canClaim: admins === 0, codeSent };
    }),
    sendCode: protectedProcedure.mutation(async ({ ctx }) => {
      if (ctx.user.role === "admin") return { sent: true };
      if ((await db.countAdmins()) > 0) {
        throw new TRPCError({ code: "FORBIDDEN", message: "This site already has an owner." });
      }
      const s = await db.getSettings();
      if (s.claimSentAt && Date.now() - s.claimSentAt.getTime() < CLAIM_RESEND_MS) {
        throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "A code was just sent. Wait a minute and try again." });
      }
      const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
      const sent = await notifyOwner({
        title: `${brand.name} site: your owner code is ${code}`,
        content: `Someone signed in as ${ctx.user.name || ctx.user.email || "a Manus user"} asked to open the ${brand.name} dashboard.\nCode: ${code}\nIt works for 15 minutes, for that signed-in account only. If this was not you, ignore this message.`,
      }).catch(() => false);
      if (!sent) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "The code could not be sent. Try again in a minute." });
      }
      await db.updateSettings({
        claimCodeHash: hashCode(ctx.user.id, code),
        claimExpiresAt: new Date(Date.now() + CLAIM_TTL_MS),
        claimAttempts: 0,
        claimSentAt: new Date(),
      });
      return { sent: true };
    }),
    claim: protectedProcedure
      .input(z.object({ code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code") }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role === "admin") return { ok: true };
        if ((await db.countAdmins()) > 0) {
          throw new TRPCError({ code: "FORBIDDEN", message: "This site already has an owner." });
        }
        const s = await db.getSettings();
        if (!s.claimCodeHash || !s.claimExpiresAt || s.claimExpiresAt.getTime() < Date.now()) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "The code has expired. Send a new one." });
        }
        if (s.claimAttempts >= CLAIM_MAX_ATTEMPTS) {
          throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Too many tries. Send a new code." });
        }
        if (hashCode(ctx.user.id, input.code) !== s.claimCodeHash) {
          await db.updateSettings({ claimAttempts: s.claimAttempts + 1 });
          throw new TRPCError({ code: "BAD_REQUEST", message: "That code is not right." });
        }
        await db.makeAdmin(ctx.user.id);
        await db.updateSettings({ claimCodeHash: null, claimExpiresAt: null, claimAttempts: 0 });
        return { ok: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
