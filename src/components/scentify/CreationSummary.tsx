import { BOTTLES, CAPS, CAP_SHAPES, GLASS_FINISHES, CONCENTRATIONS, PACKAGING, noteById } from "@/lib/catalog";
import type { Creation } from "@/lib/creation";

export function creationDetails(c: Creation) {
  if(c.discoverySet)return [{label:"Discovery collection",value:"4 × 5 ml · Floral, Fresh, Woody, Citrus"},{label:"Discovery credit",value:"Full set price redeemable on a future full-size perfume"}];
  return [
    { label: "Top", value: c.top.map((id) => noteById(id)?.name).join(", ") },
    { label: "Heart", value: c.heart.map((id) => noteById(id)?.name).join(", ") },
    { label: "Base", value: c.base.map((id) => noteById(id)?.name).join(", ") },
    { label: "Concentration", value: CONCENTRATIONS.find((x) => x.id === c.concentration)?.label ?? "" },
    { label: "Size", value: `${c.size} ml` },
    { label: "Bottle", value: `${BOTTLES.find((b) => b.id === c.bottle)?.name} · ${CAPS.find((x) => x.id === c.cap)?.name} cap · ${CAP_SHAPES.find(x=>x.id===(c.capShape??"classic"))?.name ?? "Original"}` },
    {label:"Glass finish",value:GLASS_FINISHES.find(x=>x.id===(c.glassFinish??"clear"))?.name??"Crystal clear"},
    {label:"Label style",value:c.labelStyle??"classic"},
    { label: "Packaging", value: PACKAGING.find((p) => p.id === c.packaging)?.name ?? "" },
    ...(c.engraving.trim() ? [{ label: "Engraving", value: `“${c.engraving.trim()}”` }] : []),
  ];
}

export function CreationSummary({ creation, compact = false }: { creation: Creation; compact?: boolean }) {
  const rows = creationDetails(creation);
  if (compact) {
    return (
      <p className="text-xs leading-relaxed text-muted-foreground">
        {rows.map((r) => r.value).join(" · ")}
      </p>
    );
  }
  return (
    <dl className="divide-y divide-border border-y border-border">
      {rows.map((r) => (
        <div key={r.label} className="flex justify-between gap-6 py-3 text-sm">
          <dt className="eyebrow">{r.label}</dt>
          <dd className="text-right">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
