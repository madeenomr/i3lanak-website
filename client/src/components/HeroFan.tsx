import { categoryLabel } from "@shared/brand.config";
import type { CategoryId } from "@shared/brand.config";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { CardArt, Plate, cardColorClass } from "@/components/CardArt";
import type { ProjectItem } from "@/lib/types";

type Box = { x: number; y: number; w: number; h: number; rot: number; z: number };
type Layout = { w: number; h: number; left: Box; center: Box; right: Box };

/** Card positions taken from the approved cover (design pixels, scaled to fit). */
export const FAN_DESKTOP: Layout = {
  w: 940,
  h: 300,
  left: { x: 12, y: 13, w: 370, h: 260, rot: -9, z: 3 },
  center: { x: 235, y: 0, w: 470, h: 284, rot: 0, z: 8 },
  right: { x: 573, y: 20, w: 355, h: 260, rot: 9, z: 4 },
};
export const FAN_MOBILE: Layout = {
  w: 350,
  h: 166,
  left: { x: 7, y: 0, w: 163, h: 151, rot: -4, z: 3 },
  center: { x: 0, y: 50, w: 350, h: 114, rot: 0, z: 8 },
  right: { x: 180, y: 0, w: 163, h: 151, rot: 4, z: 4 },
};

type SlotName = "left" | "center" | "right";

/** Selected category in the middle, the other two keep category order left and right. */
export function arrangeFan(cards: ProjectItem[], selected: CategoryId) {
  const front = cards.find(c => c.category === selected) ?? cards[0];
  const rest = cards.filter(c => c !== front);
  const slots: [ProjectItem, SlotName][] = [];
  if (front) slots.push([front, "center"]);
  if (rest[0]) slots.push([rest[0], "left"]);
  if (rest[1]) slots.push([rest[1], "right"]);
  return slots;
}

const ease = [0.65, 0, 0.35, 1] as const;

export default function HeroFan({
  cards,
  selected,
  onSelect,
  layout,
  scale,
}: {
  cards: ProjectItem[];
  selected: CategoryId;
  onSelect: (c: CategoryId) => void;
  layout: Layout;
  scale: number;
}) {
  const mobile = layout === FAN_MOBILE;
  const placed = arrangeFan(cards, selected);

  return (
    <div style={{ width: layout.w * scale, height: layout.h * scale }} className="relative">
      <div
        className="absolute top-0 left-0"
        style={{ width: layout.w, height: layout.h, transform: `scale(${scale})`, transformOrigin: "0 0" }}
      >
        {placed.map(([p, slot]) => {
          const box = layout[slot];
          const front = slot === "center";
          const result = p.results[0];
          const underline = p.color === "mint" ? "var(--c-navy)" : "var(--c-mint)";
          const inner = front ? (
            <motion.div
              key="front"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.35 }}
              className="absolute inset-0"
            >
              <h3
                className="absolute font-bold tracking-[-0.03em]"
                style={mobile ? { top: 14, left: 18, fontSize: 24 } : { top: 24, left: 27, fontSize: 32 }}
              >
                {p.title}
              </h3>
              {result && (
                <p
                  className="absolute font-bold whitespace-nowrap"
                  style={
                    mobile
                      ? { top: 61, left: 18, fontSize: 28, letterSpacing: "-1.1px", lineHeight: 1.2 }
                      : { top: 123, left: 27, fontSize: 35, letterSpacing: "-1.5px", lineHeight: 1.2 }
                  }
                >
                  {result.value} {result.label}
                  <span
                    aria-hidden="true"
                    className="absolute left-[1px] rounded-[3px]"
                    style={{
                      top: mobile ? 38 : 58,
                      width: mobile ? 141 : 175,
                      height: mobile ? 5 : 7,
                      background: underline,
                    }}
                  />
                </p>
              )}
              {!mobile && (
                <span
                  aria-hidden="true"
                  className="absolute flex size-[48px] items-center justify-center rounded-full border border-navy/20 bg-white/60 transition-colors group-hover:bg-navy group-hover:text-white"
                  style={{ left: 27, bottom: 24 }}
                >
                  <ArrowUpRight className="size-6" />
                </span>
              )}
              <div
                className="absolute"
                style={
                  mobile
                    ? { right: 21, top: 9, width: p.art === "tea" ? 83 : 100, height: p.art === "tea" ? 98 : 92 }
                    : { right: 26, top: 72, width: p.art === "tea" ? 148 : 172, height: p.art === "tea" ? 177 : 157 }
                }
              >
                <CardArt kind={p.art} color={p.color} className="h-full w-full" />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="side"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.3 }}
              className="absolute inset-0"
            >
              <h3
                className="absolute font-bold whitespace-nowrap tracking-[-0.03em]"
                style={
                  mobile
                    ? { top: 9, fontSize: 18, ...(slot === "right" ? { right: 15 } : { left: 15 }) }
                    : { top: 22, fontSize: 29, ...(slot === "right" ? { right: 27 } : { left: 27 }) }
                }
              >
                {p.title}
              </h3>
              <div
                className="absolute"
                style={
                  mobile
                    ? { top: 45, width: 86, height: 78, ...(slot === "right" ? { right: 15 } : { left: 15 }) }
                    : { top: 81, width: 161, height: 147, ...(slot === "right" ? { right: 25 } : { left: 27 }) }
                }
              >
                <Plate kind={p.art} color={p.color} className="h-full w-full" />
              </div>
            </motion.div>
          );

          const common = `paper-card ${cardColorClass(p.color)} group absolute block overflow-hidden text-left text-navy`;
          return (
            <motion.div
              key={p.id}
              initial={false}
              animate={{ left: box.x, top: box.y, width: box.w, height: box.h, rotate: box.rot }}
              transition={{ duration: 0.6, ease }}
              style={{ zIndex: box.z, position: "absolute", borderRadius: mobile ? 12 : 14 }}
            >
              {front ? (
                <Link
                  href={`/work/${p.slug}`}
                  className={`${common} inset-0 transition-transform hover:-translate-y-1`}
                  style={{ borderRadius: "inherit" }}
                  aria-label={`${p.title}: ${result ? `${result.value} ${result.label}` : categoryLabel(p.category)}`}
                >
                  {inner}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelect(p.category)}
                  className={`${common} inset-0`}
                  style={{ borderRadius: "inherit" }}
                  aria-label={`Show ${categoryLabel(p.category)}: ${p.title}`}
                >
                  {inner}
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
