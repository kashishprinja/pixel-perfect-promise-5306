import { useId } from "react";
import { CONCENTRATIONS, GLASS_FINISHES, noteById } from "@/lib/catalog";
import { textIssue, type Creation } from "@/lib/creation";
import { cn } from "@/lib/utils";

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
  tall: {body:"M76 120 H144 Q153 120 153 130 V290 Q153 300 144 300 H76 Q67 300 67 290 V130 Q67 120 76 120Z",top:120,neck:{x:95,y:102,w:30,h:20},label:{x:75,y:172,w:70,h:74,r:1}},
  oval: {body:"M110 120 C167 120 184 168 175 222 C168 276 148 300 110 300 C72 300 52 276 45 222 C36 168 53 120 110 120Z",top:120,neck:{x:95,y:102,w:30,h:20},label:{x:72,y:170,w:76,h:75,r:15}},
  orb: {
    body: "M110 130 A85 85 0 1 1 109.9 130 Z",
    top: 130,
    neck: { x: 96, y: 112, w: 28, h: 22 },
    label: { x: 74, y: 186, w: 72, h: 58, r: 29 },
  },
} as const;

function Cap({ bottle, gradId, design }: { bottle: Creation["bottle"]; gradId: string; design: NonNullable<Creation["capShape"]> }) {
  const fill = `url(#${gradId})`;
  if (design === "cylinder") return <g><rect x="80" y="43" width="60" height="65" rx="6" style={{fill}}/><ellipse cx="110" cy="44" rx="30" ry="6" style={{fill}} stroke="#ffffff" strokeOpacity=".4"/></g>;
  if (design === "sphere") return <circle cx="110" cy="77" r="33" style={{fill}}/>;
  if (design === "faceted") return <g><polygon points="86,40 134,40 149,66 139,108 81,108 71,66" style={{fill}}/><path d="M86 40L95 66L81 108M134 40L125 66L139 108M71 66H149" fill="none" stroke="#fff" strokeOpacity=".35"/></g>;
  if (design === "square") return <rect x="75" y="48" width="70" height="60" rx="2" style={{fill}}/>;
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
  const strength = creation.concentration === "edt" ? 0.47 : creation.concentration === "edp" ? 0.79 : 1;
  const deepening = creation.concentration === "edt" ? 0 : creation.concentration === "edp" ? 0.08 : 0.24;
  const color = (ids: string[], fallback: string) =>
    `var(${noteById(ids[0] ?? "")?.colorVar ?? fallback})`;
  const color2 = (ids: string[], fallback: string) =>
    `var(${noteById(ids[1] ?? ids[0] ?? "")?.colorVar ?? fallback})`;
  const name = textIssue(creation.name) ? "Your Signature" : creation.name.trim() || "Your Signature";
  const nameSize = name.length > 14 ? 8.5 : name.length > 10 ? 10 : 12;
  const capA = `var(--cap-${creation.cap}-a)`;
  const capB = `var(--cap-${creation.cap}-b)`;
  const l = shape.label;
  const glass = GLASS_FINISHES.find(f=>f.id===creation.glassFinish);
  const labelStyle = creation.labelStyle ?? "classic";
  const paper = labelStyle === "noir" ? "#252322" : labelStyle === "botanical" ? "#e5ebda" : labelStyle === "minimal" ? "#fffdfa" : "var(--label-paper)";

  if(creation.discoverySet)return <svg viewBox="0 0 220 320" className={cn("h-auto w-full",className)} role="img" aria-label="Four miniature fragrance bottles in a discovery box"><rect x="12" y="48" width="196" height="224" rx="6" fill="#e8dcc6" stroke="#ac8e59"/><rect x="23" y="60" width="174" height="200" fill="#f8f1e5" stroke="#bda779"/><text x="110" y="85" textAnchor="middle" fontSize="10" letterSpacing="2" fill="#80643d">SCENTIFY</text>{["#e4aab7","#9fc6ba","#b48b62","#ecd47d"].map((color,i)=><g key={color} transform={"translate("+(31+i*42)+" 0)"}><rect x="6" y="105" width="24" height="35" rx="2" fill="#aa8c52"/><rect x="3" y="140" width="30" height="92" rx="4" fill={color} stroke="#b5a080"/><rect x="7" y="170" width="22" height="28" fill="#fff8e9"/><text x="18" y="187" textAnchor="middle" fontSize="5" fill="#765c3a">5 ML</text></g>)}<text x="110" y="248" textAnchor="middle" fontSize="8" fill="#80643d">THE DISCOVERY SET</text></svg>;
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
          style={{ fill: "var(--glass)", stroke: "var(--glass-edge)", strokeWidth: 1.5 }}
        />
        <Cap bottle={creation.bottle} gradId={`cap-${id}`} design={creation.capShape ?? "classic"} />

        {/* liquid */}
        <g clipPath={`url(#body-${id})`}>
          <rect x="0" y={shape.top + 16} width="220" height="200" style={{ fill: `url(#liquid-${id})`, opacity: strength, transition: "opacity .5s ease" }} />
          <rect x="0" y={shape.top + 16} width="220" height="200" style={{fill:"#9a541d",opacity:deepening, mixBlendMode:"multiply", transition:"opacity .5s ease"}} />
          <rect x="0" y={shape.top + 14} width="220" height="4" style={{ fill: "var(--glass-highlight)", opacity: 0.5 }} />
          {creation.bottle !== "orb" && (
            <rect x="0" y="284" width="220" height="20" style={{ fill: "var(--glass-highlight)", opacity: 0.35 }} />
          )}
          <rect x="56" y={shape.top + 14} width="7" height="150" rx="3.5" style={{ fill: "var(--glass-highlight)", opacity: 0.7 }} />
          <rect x="68" y={shape.top + 20} width="3" height="120" rx="1.5" style={{ fill: "var(--glass-highlight)", opacity: 0.45 }} />
        </g>
        {glass && glass.id!=="clear" && <path d={shape.body} fill={glass.tint} opacity={glass.id==="frosted"?.48:.26} />}
        <path d={shape.body} style={{ fill: "var(--glass)", fillOpacity: 0.18, stroke: "var(--glass-edge)", strokeWidth: 2 }} />

        {showLabel && (
          <g>
            <rect
              x={l.x}
              y={l.y}
              width={l.w}
              height={l.h}
              rx={l.r}
              style={{ fill: paper, stroke: labelStyle === "minimal" ? "transparent" : "var(--gold)", strokeWidth: 0.6 }}
            />
            <text x="110" y={l.y + 15} textAnchor="middle" style={{ fill: "var(--gold)", fontFamily: "var(--font-sans)", fontSize: 5.5, letterSpacing: 2.2 }}>
              SCENTIFY
            </text>
            <text x="110" y={l.y + l.h / 2 + 4} textAnchor="middle" style={{ fontFamily: creation.font ?? "Cormorant Garamond", fontSize: Math.min(nameSize, creation.fontSize ?? 12), fill: creation.ink ?? (labelStyle==="noir"?"#f5e4bc":"var(--foreground)") }}>
              {name}
            </text>
            <text x="110" y={l.y + l.h - 10} textAnchor="middle" style={{ fill: labelStyle==="noir"?"#e8d7bb":"var(--muted-foreground)", fontFamily: "var(--font-sans)", fontSize: 4.6, letterSpacing: 1.4 }}>
              {(conc?.label ?? "").toUpperCase()} · {creation.size} ML
            </text>
          </g>
        )}

        {creation.engraving.trim() && !textIssue(creation.engraving) && (
          <text x="110" y={creation.bottle === "orb" ? 280 : 295} textAnchor="middle" style={{ fill: "var(--gold)", fontFamily: creation.font ?? "Cormorant Garamond", fontSize: 8, letterSpacing: 0.6 }}>
            {creation.engraving.trim()}
          </text>
        )}
      </g>
    </svg>
  );
}
