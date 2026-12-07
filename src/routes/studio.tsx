import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Bookmark } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JourneySteps } from "@/components/scentify/JourneySteps";
import { OptionCard } from "@/components/scentify/OptionCard";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { CompositionBar } from "@/components/scentify/CompositionBar";
import {
  BOTTLES,
  FAMILIES,
  CAPS,
  CONCENTRATIONS,
  ENGRAVING_MAX,
  ENGRAVING_PRICE,
  MAX_NOTES_PER_TIER,
  NAME_MAX,
  NOTES,
  PACKAGING,
  SIZES,
  TIER_META,
  type Tier,
} from "@/lib/catalog";
import { FONTS, textIssue, formatINR, priceCreation, validateCreation } from "@/lib/creation";
import { actions, useScentify } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Perfume Studio — Compose Your Scent | SCENTIFY" },
      { name: "description", content: "Blend top, heart and base notes, choose your size, bottle, packaging and engraving — and watch your perfume come to life." },
      { property: "og:title", content: "Perfume Studio — Compose Your Scent | SCENTIFY" },
      { property: "og:description", content: "Blend your notes and design your bottle with a live preview." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Studio,
});

function Block({ n, title, hint, children }: { n: string; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="border-t border-border pt-10">
      <div className="mb-6 flex items-baseline gap-4">
        <span className="font-display text-2xl text-gold">{n}</span>
        <div>
          <h2 className="text-3xl">{title}</h2>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

const associations: Record<string, [string, string]> = {
  bergamot: ["citrus", "A sunny morning with freshly peeled citrus."],
  lemon: ["citrus", "Fresh lemonade on a summer afternoon."],
  "pink-pepper": ["oriental", "A lively spice market with warm aromas."],
  neroli: ["fresh", "A walk through an orange blossom garden."],
  rose: ["floral", "A freshly arranged bouquet at a celebration."],
  jasmine: ["floral", "A garden filled with white flowers."],
  iris: ["floral", "A quiet boutique with soft powdery aromas."],
  lavender: ["fresh", "A peaceful garden after a busy day."],
  vanilla: ["gourmand", "A cozy café serving warm vanilla desserts."],
  musk: ["fresh", "Freshly washed linen on a bright morning."],
  sandalwood: ["woody", "A peaceful forest with smooth, warm wood."],
  amber: ["oriental", "A golden sunset on a cool evening."],
  oud: ["woody", "A polished wooden interior with deep smoky warmth."],
};
const scenarios = [
  { title: "Fresh start", family: "citrus", hint: "College, summer mornings and vacations" },
  { title: "Everyday calm", family: "fresh", hint: "Office and daily wear" },
  { title: "Festive elegance", family: "floral", hint: "Celebrations and gifting" },
  { title: "Quiet confidence", family: "woody", hint: "Meetings and formal events" },
  { title: "Cozy café", family: "gourmand", hint: "Relaxed weekends and cool weather" },
  { title: "Golden evening", family: "oriental", hint: "Festivals and special events" },
];
function Studio() {
  const { draft } = useScentify();
  const navigate = useNavigate();
  const price = priceCreation(draft);
  const issue = textIssue(draft.name) || textIssue(draft.engraving);
  const selectedNotes = NOTES.filter(n => draft[n.tier].includes(n.id));

  const toggleNote = (tier: Tier, id: string) => {
    const current = draft[tier];
    if (current.includes(id)) {
      actions.updateDraft({ [tier]: current.filter((x) => x !== id) });
    } else if (current.length < MAX_NOTES_PER_TIER) {
      actions.updateDraft({ [tier]: [...current, id] });
    } else {
      toast(`Up to ${MAX_NOTES_PER_TIER} ${TIER_META[tier].label.toLowerCase()}`, { description: "Remove one to add another." });
    }
  };

  const goPreview = () => {
    const errors = validateCreation(draft);
    if (errors.length) {
      toast.error(errors[0]);
      if (!draft.name.trim()) document.getElementById("perfume-name")?.focus();
      return;
    }
    navigate({ to: "/preview" });
  };

  return (
    <div className="container-luxe pt-8 md:pt-12">
      <JourneySteps current="/studio" />
      <header className="mt-10 max-w-2xl">
        <p className="eyebrow">Perfume Studio</p>
        <h1 className="mt-4 text-5xl leading-[1.02] md:text-6xl">
          Compose your <em>signature</em>
        </h1>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        {/* Live preview */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="bg-champagne-gradient border border-border p-6 md:p-10">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Live preview</p>
              <p className="text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">{draft.size} ml</p>
            </div>
            <div className="mx-auto mt-4 w-52 md:w-72">
              <PerfumeBottle creation={draft} />
            </div>
            <p className="mt-2 text-center font-display text-3xl italic">{issue ? "Your Signature" : draft.name.trim() || "Your Signature"}</p>
            <div className="mt-6">
              <CompositionBar creation={draft} />
            </div>
            <div className="mt-6 flex items-end justify-between border-t border-border pt-5">
              <div>
                <p className="eyebrow">Your price</p>
                <p className="font-display text-4xl">{formatINR(price.total)}</p>
              </div>
              <button
                className="flex items-center gap-1.5 text-[0.66rem] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
                onClick={() => {
                  if (validateCreation(draft).length) { toast.error(validateCreation(draft)[0]!); return; }
                  actions.saveToLibrary(draft);
                  toast.success("Saved to your account");
                }}
              >
                <Bookmark className="size-3.5" /> Save
              </button>
            </div>
            <Button variant="gold" size="xl" className="mt-6 hidden w-full lg:flex" disabled={!!issue} onClick={goPreview}>
              Preview & add to cart <ArrowRight />
            </Button>
          </div>
        </aside>

        {/* Controls */}
        <div className="space-y-12 pb-28 lg:pb-0">
          <section className="border border-border bg-card p-5 md:p-7">
            <p className="eyebrow">Discover by experience</p>
            <h2 className="mt-2 text-3xl">What should your scent feel like?</h2>
            <p className="mt-2 text-sm text-muted-foreground">Choose a familiar moment. We will preselect matching fragrance notes from our catalogue.</p>
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {scenarios.map(m => {
                const f = FAMILIES.find(x => x.id === m.family)!;
                return <button type="button" key={m.family} className="overflow-hidden border border-border text-left transition hover:border-gold" onClick={() => {actions.updateDraft(f.recipe); toast.success("Fragrance notes updated");}}>
                  <img src={f.image} alt={f.name + " fragrance inspiration"} className="h-28 w-full object-cover" />
                  <span className="block p-3"><span className="block font-display text-xl">{m.title}</span><span className="text-xs text-muted-foreground">{m.hint}</span></span>
                </button>;
              })}
            </div>
            <div className="mt-6 border-t border-border pt-4">
              <p className="eyebrow">Your evolving scent story</p>
              <div className="mt-3 flex flex-wrap gap-2">{selectedNotes.map(n => <span key={n.id} className="border border-gold/40 px-2 py-1 text-xs">{n.name}</span>)}</div>
              <p className="mt-3 text-sm leading-relaxed">{selectedNotes.map(n => associations[n.id]?.[1]).filter(Boolean).join(" ")}</p>
              <p className="mt-2 text-xs text-muted-foreground">Visual associations are illustrative, not a substitute for smelling a sample.</p>
            </div>
          </section>
          <Block n="01" title="Fragrance notes" hint={`Choose one or two notes for each layer of your pyramid.`}>
            <div className="space-y-8">
              {(["top", "heart", "base"] as const).map((tier) => (
                <div key={tier}>
                  <div className="mb-3 flex items-baseline justify-between">
                    <p className="font-display text-xl">{TIER_META[tier].label}</p>
                    <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
                      {TIER_META[tier].subtitle}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {NOTES.filter((n) => n.tier === tier).map((n) => {
                      const selected = draft[tier].includes(n.id);
                      return (
                        <OptionCard
                          key={n.id}
                          selected={selected}
                          disabled={!selected && draft[tier].length >= MAX_NOTES_PER_TIER}
                          onClick={() => toggleNote(tier, n.id)}
                          title={
                            <span className="flex items-center gap-2">
                              <span className="size-3 rounded-full border border-border" style={{ background: `var(${n.colorVar})` }} />
                              {n.name}
                            </span>
                          }
                          subtitle={<>{n.description}<span className="mt-2 block text-foreground">{associations[n.id]?.[1]}</span></>}
                          meta={n.price ? `+ ${formatINR(n.price)}` : "Included"}
                        >
                          <img src={FAMILIES.find(f => f.id === associations[n.id]?.[0])?.image} alt={`${n.name} scent family inspiration`} loading="lazy" className="mb-2 h-24 w-full object-cover" />
                        </OptionCard>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Block>

          <Block n="02" title="Concentration" hint="Higher concentration means richer projection and longer wear.">
            <div className="grid gap-3 sm:grid-cols-3">
              {CONCENTRATIONS.map((c) => (
                <OptionCard
                  key={c.id}
                  selected={draft.concentration === c.id}
                  onClick={() => actions.updateDraft({ concentration: c.id })}
                  title={c.label}
                  subtitle={`${c.oil} · ${c.longevity}`}
                  meta={c.multiplier === 1 ? "Base" : `× ${c.multiplier}`}
                />
              ))}
            </div>
          </Block>

          <Block n="03" title="Bottle size">
            <div className="grid grid-cols-3 gap-3">
              {SIZES.map((s) => (
                <OptionCard
                  key={s.id}
                  selected={draft.size === s.id}
                  onClick={() => actions.updateDraft({ size: s.id })}
                  title={s.label}
                  meta={formatINR(priceCreation({ ...draft, size: s.id }).total)}
                />
              ))}
            </div>
          </Block>

          <Block n="04" title="Bottle design">
            <div className="grid grid-cols-3 gap-3">
              {BOTTLES.map((b) => (
                <OptionCard
                  key={b.id}
                  selected={draft.bottle === b.id}
                  onClick={() => actions.updateDraft({ bottle: b.id })}
                  title={b.name}
                  subtitle={<span className="hidden sm:inline">{b.description}</span>}
                  meta={b.price ? `+ ${formatINR(b.price)}` : "Included"}
                >
                  <div className="mx-auto mb-2 w-16 md:w-20">
                    <PerfumeBottle creation={{ ...draft, bottle: b.id, size: 100 }} showLabel={false} />
                  </div>
                </OptionCard>
              ))}
            </div>
            <p className="mb-3 mt-8 font-display text-xl">Cap finish</p>
            <div className="flex flex-wrap gap-3">
              {CAPS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={draft.cap === c.id}
                  onClick={() => actions.updateDraft({ cap: c.id })}
                  className={cn(
                    "flex items-center gap-3 border bg-card px-4 py-3 text-sm transition-all",
                    draft.cap === c.id ? "border-gold ring-1 ring-gold/40" : "border-border hover:border-gold-soft",
                  )}
                >
                  <span
                    className="size-5 rounded-full border border-border"
                    style={{ background: `linear-gradient(120deg, var(--cap-${c.id}-a), var(--cap-${c.id}-b), var(--cap-${c.id}-a))` }}
                  />
                  {c.name}
                  {c.price > 0 && <span className="text-xs text-gold">+ {formatINR(c.price)}</span>}
                </button>
              ))}
            </div>
          </Block>

          <Block n="05" title="Packaging">
            <div className="grid gap-3 sm:grid-cols-3">
              {PACKAGING.map((p) => (
                <OptionCard
                  key={p.id}
                  selected={draft.packaging === p.id}
                  onClick={() => actions.updateDraft({ packaging: p.id })}
                  title={p.name}
                  subtitle={p.description}
                  meta={p.price ? `+ ${formatINR(p.price)}` : "Included"}
                />
              ))}
            </div>
          </Block>

          <Block n="06" title="Name & engraving">
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow">Perfume name *</span>
                <Input
                  id="perfume-name"
                  value={draft.name}
                  maxLength={NAME_MAX}
                  placeholder="e.g. Velvet Dusk"
                  onChange={(e) => actions.updateDraft({ name: e.target.value })}
                  className="mt-2 h-12 rounded-none bg-card font-display text-xl"
                />
                <span className="mt-1 block text-right text-[0.62rem] text-muted-foreground">
                  {draft.name.length}/{NAME_MAX}
                </span>
              </label>
              <label className="block">
                <span className="eyebrow">Engraving (optional) · + {formatINR(ENGRAVING_PRICE)}</span>
                <Input
                  value={draft.engraving}
                  maxLength={ENGRAVING_MAX}
                  placeholder="e.g. Graduation 2027"
                  onChange={(e) => actions.updateDraft({ engraving: e.target.value })}
                  className="mt-2 h-12 rounded-none bg-card font-display text-xl italic"
                />
                <span className="mt-1 block text-right text-[0.62rem] text-muted-foreground">
                  {draft.engraving.length}/{ENGRAVING_MAX}
                </span>
              </label>
            </div>
            {issue && <p role="alert" className="mt-3 text-sm text-destructive">{issue}</p>}
            <div className="mt-6">
              <p className="eyebrow">Choose your typography</p>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {FONTS.map(font => <button key={font} type="button" aria-pressed={(draft.font ?? FONTS[0]) === font} onClick={() => actions.updateDraft({ font })} className={cn("min-w-0 border bg-card p-3 text-center", (draft.font ?? FONTS[0]) === font ? "border-gold ring-1 ring-gold/40" : "border-border")}>
                  <span className="block truncate text-xl" style={{fontFamily: font}}>{issue ? "Your Name" : draft.name.trim() || "Your Name"}</span><span className="text-[10px] text-muted-foreground">{font}</span>
                </button>)}
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <label className="text-xs">Text size <input type="range" min={7} max={12} value={draft.fontSize ?? 12} onChange={e => actions.updateDraft({fontSize: Number(e.target.value)})} /></label>
                <label className="text-xs">Text colour <input type="color" value={draft.ink ?? "#30251d"} onChange={e => actions.updateDraft({ink:e.target.value})} /></label>
                <button type="button" className="text-xs underline" onClick={() => {const names = selectedNotes.map(n=>n.name); const name = (names[0] ?? "Golden") + " " + (draft.base.includes("vanilla") ? "Cloud" : "Essence"); actions.updateDraft({name:name.slice(0,NAME_MAX)});}}>Suggest a name</button>
              </div>
            </div>
          </Block>

          <Button variant="gold" size="xl" className="hidden w-full lg:flex" disabled={!!issue} onClick={goPreview}>
            Preview & add to cart <ArrowRight />
          </Button>
        </div>
      </div>

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur-md lg:hidden">
        <div className="container-luxe flex items-center justify-between gap-4 py-3">
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground">Total</p>
            <p className="font-display text-2xl leading-none">{formatINR(price.total)}</p>
          </div>
          <Button variant="gold" size="lg" disabled={!!issue} onClick={goPreview}>
            Preview <ArrowRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
