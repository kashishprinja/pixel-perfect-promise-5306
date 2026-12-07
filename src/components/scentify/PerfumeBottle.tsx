import { useId } from "react";
import { CONCENTRATIONS, noteById } from "@/lib/catalog";
import type { Creation } from "@/lib/creation";
import { cn } from "@/lib/utils";
import { bottleColor, labelColor, labelFont } from "@/lib/personalisation";

const SCALE: Record<number, number> = { 30: 0.8, 50: 0.9, 100: 1 };

const SHAPES = {
  monolith: {
    body: "M55 120 H165 Q175 120 175 130 V290 Q175 300 165 300 H55 Q45 300 45 290 V130 Q45 120 55 120 Z",
    top: 120,
    neck: { x: 95, y: 102, w: 30, h: 20 },
    label: { x: 70, y: 172, w: 80, h: 74, r: 1 },
  },
  facette: {
    body: "M72 120 L148 120 L180 158 L180 266 L148 300 L72 300 L40 266 L40 158 Z",
    top: 120,
    neck: { x: 97, y: 104, w: 26, h: 18 },
    label: { x: 72, y: 176, w: 76, h: 70, r: 0 },
  },
  orb: {
    body: "M110 130 A85 85 0 1 1 109.9 130 Z",
    top: 130,
    neck: { x: 96, y: 112, w: 28, h: 22 },
    label: { x: 74, y: 186, w: 72, h: 58, r: 29 },
  },
} as const;

function Cap({ bottle, gradId }: { bottle: Creation["bottle"]; gradId: string }) {
  const fill = `url(#${gradId})`;
  if (bottle === "orb") return <circle cx="110" cy="80" r="34" style={{ fill }} />;
  if (bottle === "facette")
    return <polygon points="86,48 134,48 146,68 146,94 134,106 86,106 74,94 74,68" style={{ fill }} />;
  return <rect x="80" y="38" width="60" height="66" rx="2" style={{ fill }} />;
}

export function PerfumeBottle({
  creation,
  className,
  showLabel = true,
}: {
  creation: Creation;
  className?: string;
  showLabel?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const shape = SHAPES[creation.bottle];
  const scale = SCALE[creation.size] ?? 0.9;
  const conc = CONCENTRATIONS.find((c) => c.id === creation.concentration);
  const color = (ids: string[], fallback: string) =>
    `var(${noteById(ids[0] ?? "")?.colorVar ?? fallback})`;
  const color2 = (ids: string[], fallback: string) =>
    `var(${noteById(ids[1] ?? ids[0] ?? "")?.colorVar ?? fallback})`;
  const name = creation.name.trim() || "Your Signature";
  const nameSize = creation.labelFontSize ?? 12;
  const capA = `var(--cap-${creation.cap}-a)`;
  const capB = `var(--cap-${creation.cap}-b)`;
  const l = shape.label;
  const glass = bottleColor(creation.bottleColor ?? "clear");
  const font = labelFont(creation.labelFont ?? "cormorant").family;
  const ink = labelColor(creation.labelColor ?? "espresso").value;
  const align = creation.labelAlign ?? "center";
  const nameX = align === "left" ? l.x + 6 : align === "right" ? l.x + l.w - 6 : l.x + l.w / 2;
  const textAnchor = align === "left" ? "start" : align === "right" ? "end" : "middle";
  const placementOffset = creation.labelPlacement === "high" ? -10 : creation.labelPlacement === "low" ? 7 : 0;
  const nameY = l.y + l.h / 2 + 4 + placementOffset;
  const maxNameWidth = l.w - 12;

  return (
    <svg
      viewBox="0 0 220 320"
      className={cn("bottle-anim h-auto w-full", className)}
      role="img"
      aria-label={`${name} perfume bottle preview`}
    >
      <defs>
        <clipPath id={`body-${id}`}>
          <path d={shape.body} />
        </clipPath>
        <clipPath id={`label-${id}`}>
          <rect x={l.x} y={l.y} width={l.w} height={l.h} rx={l.r} />
        </clipPath>
        <linearGradient id={`liquid-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: color(creation.top, "--note-bergamot") }} />
          <stop offset="22%" style={{ stopColor: color2(creation.top, "--note-bergamot") }} />
          <stop offset="50%" style={{ stopColor: color(creation.heart, "--note-rose") }} />
          <stop offset="68%" style={{ stopColor: color2(creation.heart, "--note-rose") }} />
          <stop offset="88%" style={{ stopColor: color(creation.base, "--note-vanilla") }} />
          <stop offset="100%" style={{ stopColor: color2(creation.base, "--note-vanilla") }} />
        </linearGradient>
        <linearGradient id={`cap-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" style={{ stopColor: capA }} />
          <stop offset="45%" style={{ stopColor: capB }} />
          <stop offset="100%" style={{ stopColor: capA }} />
        </linearGradient>
        <radialGradient id={`floor-${id}`}>
          <stop offset="0%" style={{ stopColor: "var(--floor-shadow)" }} />
          <stop offset="100%" style={{ stopColor: "transparent" }} />
        </radialGradient>
      </defs>

      <ellipse cx="110" cy="304" rx="88" ry="9" style={{ fill: `url(#floor-${id})` }} />

      <g style={{ transform: `scale(${scale})`, transformOrigin: "110px 304px" }}>
        {/* neck & cap */}
        <rect
          x={shape.neck.x}
          y={shape.neck.y}
          width={shape.neck.w}
          height={shape.neck.h}
          style={{ fill: glass.glass, stroke: glass.edge, strokeWidth: 1.5 }}
        />
        <Cap bottle={creation.bottle} gradId={`cap-${id}`} />

        {/* liquid */}
        <g clipPath={`url(#body-${id})`}>
          <rect x="0" y={shape.top + 16} width="220" height="200" style={{ fill: `url(#liquid-${id})`, opacity: 0.82 }} />
          <rect x="0" y={shape.top + 14} width="220" height="4" style={{ fill: "var(--glass-highlight)", opacity: 0.5 }} />
          {creation.bottle !== "orb" && (
            <rect x="0" y="284" width="220" height="20" style={{ fill: "var(--glass-highlight)", opacity: 0.35 }} />
          )}
          <rect x="56" y={shape.top + 14} width="7" height="150" rx="3.5" style={{ fill: "var(--glass-highlight)", opacity: 0.7 }} />
          <rect x="68" y={shape.top + 20} width="3" height="120" rx="1.5" style={{ fill: "var(--glass-highlight)", opacity: 0.45 }} />
        </g>
        <path d={shape.body} style={{ fill: glass.glass, fillOpacity: 0.3, stroke: glass.edge, strokeWidth: 2 }} />

        {showLabel && (
          <g>
            <rect
              x={l.x}
              y={l.y}
              width={l.w}
              height={l.h}
              rx={l.r}
              style={{ fill: "var(--label-paper)", stroke: "var(--gold)", strokeWidth: 0.6 }}
            />
            <text x="110" y={l.y + 15} textAnchor="middle" style={{ fill: "var(--gold)", fontFamily: "var(--font-sans)", fontSize: 5.5, letterSpacing: 2.2 }}>
              SCENTIFY
            </text>
            <g clipPath={`url(#label-${id})`}>
              <text
                x={nameX}
                y={nameY}
                textAnchor={textAnchor}
                textLength={name.length > 12 ? maxNameWidth : undefined}
                lengthAdjust={name.length > 12 ? "spacingAndGlyphs" : undefined}
                style={{ fill: ink, fontFamily: font, fontSize: nameSize }}
              >
                {name}
              </text>
            </g>
            <text x="110" y={l.y + l.h - 10} textAnchor="middle" style={{ fill: "var(--muted-foreground)", fontFamily: "var(--font-sans)", fontSize: 4.6, letterSpacing: 1.4 }}>
              {(conc?.label ?? "").toUpperCase()} · {creation.size} ML
            </text>
          </g>
        )}

        {creation.engraving.trim() && (
          <text x="110" y={creation.bottle === "orb" ? 280 : 295} textAnchor="middle" style={{ fill: ink, fontFamily: font, fontSize: Math.max(7, nameSize * 0.65), letterSpacing: 0.3 }}>
            {creation.engraving.trim()}
          </text>
        )}
      </g>
    </svg>
  );
}
