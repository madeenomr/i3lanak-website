import type { CardColor } from "@shared/brand.config";
import { useId } from "react";

const COLORS: CardColor[] = ["paper", "mustard", "mint", "tomato", "sky"];

export function cardColorClass(color: string) {
  return `card-${COLORS.includes(color as CardColor) ? color : "paper"}`;
}

/** Colour of the drawn mark on a navy plate: the card's own colour (paper cards use tomato). */
export function artFill(color: string) {
  switch (color) {
    case "mustard":
      return "var(--c-mustard)";
    case "mint":
      return "var(--c-mint)";
    case "sky":
      return "var(--c-sky)";
    default:
      return "var(--c-tomato)";
  }
}

/** The folded 3D tea box from the cover. */
export function TeaBox({ className, style }: { className?: string; style?: React.CSSProperties }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 150 180"
      className={className}
      style={{ filter: "drop-shadow(8px 12px 9px rgba(189,68,42,.18))", overflow: "visible", ...style }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}f`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--c-tomato), white 22%)" }} />
          <stop offset=".3" style={{ stopColor: "var(--c-tomato)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--c-tomato), black 7%)" }} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--c-tomato), black 24%)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--c-tomato), black 10%)" }} />
        </linearGradient>
        <linearGradient id={`${id}t`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--c-tomato), #ffd9a8 55%)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--c-tomato), #ffc0a0 30%)" }} />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--c-mustard), white 40%)" }} />
          <stop offset="1" style={{ stopColor: "var(--c-mustard)" }} />
        </linearGradient>
      </defs>
      <polygon points="0,12 120,12 148,1.8 28,1.8" fill={`url(#${id}t)`} />
      <polygon points="120,12 148,1.8 148,167.8 120,178" fill={`url(#${id}s)`} />
      <rect x="0" y="12" width="120" height="166" rx="2" fill={`url(#${id}f)`} />
      <rect x="0.5" y="12.5" width="119" height="165" rx="2" fill="none" stroke="rgba(255,190,160,.7)" />
      <rect x="0" y="12" width="3" height="166" fill="rgba(255,190,148,.3)" />
      <rect x="0" y="175" width="120" height="3" fill="rgba(169,33,18,.22)" />
      <g transform="translate(24 39) rotate(-9 35.5 47.5)">
        <path
          d="M60.35 0 L65.32 0 A5.68 7.6 0 0 1 71 7.6 L71 14.25 A60.35 80.75 0 0 1 10.65 95 L5.68 95 A5.68 7.6 0 0 1 0 87.4 L0 80.75 A60.35 80.75 0 0 1 60.35 0 Z"
          fill={`url(#${id}l)`}
        />
        <line
          x1="60.3"
          y1="14.3"
          x2="12.7"
          y2="84.7"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ stroke: "color-mix(in srgb, var(--c-mustard), var(--c-tomato) 55%)" }}
        />
      </g>
    </svg>
  );
}

/** A navy printing plate carrying one code-drawn mark. */
export function Plate({ kind, color, className }: { kind: string; color: string; className?: string }) {
  const fill = artFill(color);
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 160 146" className={className} aria-hidden="true" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: `color-mix(in srgb, ${fill}, white 35%)` }} />
          <stop offset="1" style={{ stopColor: fill }} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="160" height="146" rx="5" style={{ fill: "var(--c-navy)" }} />
      <rect x="1" y="1" width="158" height="144" rx="4.5" fill="none" stroke="rgba(0,14,56,.35)" strokeWidth="2" />
      {kind === "grid" && (
        <polygon
          points="23,16 80,16 80,53.6 137,53.6 137,110.6 99.4,110.6 99.4,130 42.4,130 42.4,73 23,73"
          style={{ fill }}
        />
      )}
      {kind === "cloud" && (
        <g transform="rotate(-5 80 72.5)">
          <path
            d="M48 23 H138 A6 6 0 0 1 144 29 V91 A31 31 0 0 1 113 122 H23 A6 6 0 0 1 17 116 V54 A31 31 0 0 1 48 23 Z"
            fill={`url(#${id}g)`}
          />
          <ellipse cx="56" cy="72" rx="14" ry="24" style={{ fill: "var(--c-navy)" }} />
          <ellipse cx="105" cy="72" rx="14" ry="24" style={{ fill: "var(--c-navy)" }} />
        </g>
      )}
      {kind === "wave" && (
        <g>
          <path d="M18 62 C40 38 58 38 80 62 S120 86 142 62 V84 C120 108 102 108 80 84 S40 60 18 84 Z" style={{ fill }} />
          <path
            d="M18 98 C40 74 58 74 80 98 S120 122 142 98 V112 C120 136 102 136 80 112 S40 88 18 112 Z"
            style={{ fill: `color-mix(in srgb, ${fill}, white 55%)` }}
          />
          <circle cx="118" cy="34" r="12" style={{ fill: "var(--c-mustard)" }} />
        </g>
      )}
      {kind === "arch" && (
        <g>
          <path d="M42 128 V66 A38 38 0 0 1 118 66 V128 Z" style={{ fill }} />
          <path d="M62 128 V78 A18 18 0 0 1 98 78 V128 Z" style={{ fill: "var(--c-navy)" }} />
          <rect x="30" y="126" width="100" height="6" rx="3" style={{ fill: `color-mix(in srgb, ${fill}, white 40%)` }} />
        </g>
      )}
      {kind === "calendar" && (
        <g>
          {[0, 1, 2].flatMap(r =>
            [0, 1, 2].map(c => {
              const on = r === 1 && c === 2;
              const soft = r === 2 && c === 0;
              return (
                <rect
                  key={`${r}${c}`}
                  x={26 + c * 39}
                  y={19 + r * 39}
                  width="30"
                  height="30"
                  rx="6"
                  style={{ fill: on ? fill : soft ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.16)" }}
                />
              );
            }),
          )}
        </g>
      )}
      {kind === "tea" && (
        <g transform="translate(46 22) scale(.68)">
          <path
            d="M60.35 0 L65.32 0 A5.68 7.6 0 0 1 71 7.6 L71 14.25 A60.35 80.75 0 0 1 10.65 95 L5.68 95 A5.68 7.6 0 0 1 0 87.4 L0 80.75 A60.35 80.75 0 0 1 60.35 0 Z"
            style={{ fill }}
          />
        </g>
      )}
    </svg>
  );
}

/** The art for a project card: the tea box object, or a plate. */
export function CardArt({ kind, color, className }: { kind: string; color: string; className?: string }) {
  if (kind === "tea") return <TeaBox className={className} />;
  return <Plate kind={kind} color={color} className={className} />;
}

/** A coloured paper panel with the project's art, used where a photo is missing. */
export function ArtPanel({ kind, color, className = "" }: { kind: string; color: string; className?: string }) {
  return (
    <div className={`paper-card on-paper ${cardColorClass(color)} flex items-center justify-center overflow-hidden ${className}`}>
      <CardArt kind={kind} color={color} className="relative h-[46%] w-auto" />
    </div>
  );
}
