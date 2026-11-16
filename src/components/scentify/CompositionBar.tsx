import { TIER_META } from "@/lib/catalog";
import { composition, type Creation } from "@/lib/creation";

export function CompositionBar({ creation, detailed = false }: { creation: Creation; detailed?: boolean }) {
  const items = composition(creation);
  return (
    <div>
      <div className="flex h-2 w-full overflow-hidden bg-muted">
        {items.map((it) => (
          <div
            key={it.id}
            title={`${it.name} ${it.percent}%`}
            className="h-full transition-all duration-700"
            style={{ width: `${it.percent}%`, background: `var(${it.colorVar})` }}
          />
        ))}
      </div>
      {detailed ? (
        <ul className="mt-5 space-y-3">
          {items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 text-sm">
              <span className="size-3 rounded-full border border-border" style={{ background: `var(${it.colorVar})` }} />
              <span className="font-display text-lg">{it.name}</span>
              <span className="text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">{TIER_META[it.tier].label}</span>
              <span className="ml-auto tabular-nums text-muted-foreground">{it.percent}%</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
          {items.map((it) => (
            <span key={it.id} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: `var(${it.colorVar})` }} />
              {it.name} {Math.round(it.percent)}%
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
