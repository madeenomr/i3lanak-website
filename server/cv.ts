/**
 * GET /api/cv.pdf — one-page A4 CV, built from shared/brand.config.ts and the live projects.
 */
import path from "node:path";
import type { Express } from "express";
import PDFDocument from "pdfkit";
import { brand, categoryLabel } from "../shared/brand.config";
import * as db from "./db";

const FONT_DIR = path.resolve(process.cwd(), "server/assets/fonts");
const C = brand.theme.colors;

export function registerCvRoute(app: Express) {
  app.get("/api/cv.pdf", async (_req, res) => {
    try {
      const [settings, projectRows] = await Promise.all([
        db.getSettings().catch(() => null),
        db.listProjects().catch(() => []),
      ]);

      const doc = new PDFDocument({ size: "A4", margin: 0, info: { Title: `${brand.name} — CV`, Author: brand.name } });
      doc.registerFont("body", path.join(FONT_DIR, "Inter-Regular.ttf"));
      doc.registerFont("semi", path.join(FONT_DIR, "Inter-SemiBold.ttf"));
      doc.registerFont("bold", path.join(FONT_DIR, "Inter-Bold.ttf"));
      doc.registerFont("display", path.join(FONT_DIR, "Unbounded-Bold.ttf"));

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${brand.cvFileName}"`);
      res.setHeader("Cache-Control", "no-store");
      doc.pipe(res);

      const W = 595.28;
      const L = 40;
      const LW = 318;
      const R = 384;
      const RW = W - R - 36;

      /* header band */
      doc.rect(0, 0, W, 150).fill(C.cobalt);
      doc.rect(0, 146, W, 4).fill(C.cobaltDeep);
      doc.font("display").fontSize(28).fillColor("#FFFFFF").text(brand.name, L, 40, { characterSpacing: -0.8 });
      doc.font("semi").fontSize(13).fillColor("#FFFFFF").text(brand.role, L, 82);
      doc.font("body").fontSize(10.5).fillColor("#DCE4FF").text(`${brand.city} · ${brand.workMode}`, L, 102);

      if (settings?.openToWork) {
        const label = "Open to work";
        doc.font("semi").fontSize(10);
        const w = doc.widthOfString(label) + 30;
        doc.roundedRect(L, 120, w, 20, 10).fill(C.mint);
        doc.circle(L + 11, 130, 3).fill("#098d51");
        doc.fillColor(C.navy).text(label, L + 19, 125);
        if (settings.availabilityNote) {
          doc.font("body").fontSize(10).fillColor("#FFFFFF").text(settings.availabilityNote, L + w + 10, 125);
        }
      }

      const contact = [brand.contact.email, brand.contact.phone, brand.contact.linkedin.replace(/^https?:\/\/(www\.)?/, "")];
      doc.font("body").fontSize(10).fillColor("#FFFFFF");
      contact.forEach((line, i) => doc.text(line, R, 46 + i * 17, { width: RW + 10, align: "left" }));

      /* section heading helper */
      const heading = (label: string, x: number, y: number, width: number) => {
        doc.font("bold").fontSize(10).fillColor(C.cobalt).text(label.toUpperCase(), x, y, { characterSpacing: 1.2 });
        doc.rect(x, y + 15, width, 1).fill("#D9DEF0");
        return y + 24;
      };

      /* left column */
      let y = heading("Profile", L, 176, LW);
      doc.font("body").fontSize(10.5).fillColor(C.navy).text(brand.about, L, y, { width: LW, lineGap: 2.5 });
      y = doc.y + 18;

      y = heading("Experience", L, y, LW);
      for (const job of brand.experience) {
        doc.font("bold").fontSize(11).fillColor(C.navy).text(job.role, L, y, { width: LW - 90, continued: false });
        doc.font("body").fontSize(9.5).fillColor("#5B6389").text(job.years, L + LW - 90, y + 1, { width: 90, align: "right" });
        doc.font("semi").fontSize(10).fillColor("#3A4475").text(`${job.company} · ${job.place}`, L, doc.y + 2, { width: LW });
        let py = doc.y + 4;
        for (const p of job.points) {
          doc.circle(L + 3, py + 6, 1.6).fill(C.tomato);
          doc.font("body").fontSize(10).fillColor(C.navy).text(p, L + 12, py, { width: LW - 12, lineGap: 1.5 });
          py = doc.y + 3;
        }
        y = py + 10;
      }

      y = heading("Education", L, y, LW);
      for (const e of brand.education) {
        doc.font("bold").fontSize(11).fillColor(C.navy).text(e.title, L, y, { width: LW - 90 });
        doc.font("body").fontSize(9.5).fillColor("#5B6389").text(e.years, L + LW - 90, y + 1, { width: 90, align: "right" });
        doc.font("body").fontSize(10).fillColor("#3A4475").text(e.school, L, doc.y + 2, { width: LW });
        y = doc.y + 10;
      }

      /* right column */
      let ry = heading("Selected work", R, 176, RW);
      for (const p of projectRows.slice(0, 4)) {
        const top = p.results?.[0];
        doc.font("bold").fontSize(11).fillColor(C.navy).text(p.title, R, ry, { width: RW });
        doc.font("body").fontSize(9.5).fillColor("#5B6389").text(`${categoryLabel(p.category)} · ${p.year}`, R, doc.y + 1, { width: RW });
        if (top) {
          doc.font("bold").fontSize(10.5).fillColor(C.tomato).text(`${top.value} ${top.label}`, R, doc.y + 2, { width: RW });
        }
        ry = doc.y + 10;
      }

      const list = (label: string, items: readonly string[]) => {
        ry = heading(label, R, ry + 4, RW);
        doc.font("body").fontSize(10).fillColor(C.navy).text(items.join(" · "), R, ry, { width: RW, lineGap: 2.5 });
        ry = doc.y + 12;
      };
      list("Skills", brand.skills);
      list("Tools", brand.tools);
      list("Languages", brand.languages);

      /* footer */
      doc.rect(0, 806, W, 36).fill(C.paper);
      doc.font("body").fontSize(9.5).fillColor("#5B6389").text(
        `Portfolio and 15-minute call: ${brand.contact.email}`,
        L,
        819,
        { width: W - L * 2 },
      );

      doc.end();
    } catch (error) {
      console.error("[CV] Failed to build PDF", error);
      if (!res.headersSent) res.status(500).json({ error: "CV unavailable" });
    }
  });
}
