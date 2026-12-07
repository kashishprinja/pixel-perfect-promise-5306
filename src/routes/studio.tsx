import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Bookmark, Loader2, ShieldCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JourneySteps } from "@/components/scentify/JourneySteps";
import { OptionCard } from "@/components/scentify/OptionCard";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { CompositionBar } from "@/components/scentify/CompositionBar";
import { NoteStory, ScentCharacterMeters, ScentMoodBoard, TierPyramid } from "@/components/scentify/ScentExperience";
import {
  BOTTLES,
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
import { formatINR, priceCreation, validateCreation } from "@/lib/creation";
import {
  BOTTLE_COLORS,
  LABEL_COLORS,
  LABEL_FONTS,
  validatePersonalisedText,
} from "@/lib/personalisation";
import { verifyPersonalisation } from "@/lib/personalisation.functions";
import { actions, useScentify } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Perfume Studio — Compose Your Scent | SCENTIFY" },
      { name: "description", content: "Explore visual scent stories, blend your notes and personalise your bottle with live typography and colour controls." },
      { property: "og:title", content: "Perfume Studio — Compose Your Scent | SCENTIFY" },
      { property: "og:description", content: "Discover your notes through everyday moments and design your bottle with a live preview." },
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

function Studio() {
  const { draft } = useScentify();
  const navigate = useNavigate();
  const verify = useServerFn(verifyPersonalisation);
  const [activeNote, setActiveNote] = useState("bergamot");
  const [checking, setChecking] = useState(false);
  const price = priceCreation(draft);
  const nameValidation = validatePersonalisedText(draft.name, true);
  const engravingValidation = validatePersonalisedText(draft.engraving);

  const toggleNote = (tier: Tier, id: string) => {
    setActiveNote(id);
    const current = draft[tier];
    if (current.includes(id)) {
      actions.updateDraft({ [tier]: current.filter((x) => x !== id) });
    } else if (current.length < MAX_NOTES_PER_TIER) {
      actions.updateDraft({ [tier]: [...current, id] });
    } else {
      toast(`Up to ${MAX_NOTES_PER_TIER} ${TIER_META[tier].label.toLowerCase()}`, { description: "Remove one to add another." });
    }
  };

  const goPreview = async () => {
    const errors = validateCreation(draft);
    if (errors.length) {
      toast.error(errors[0]);
      if (!nameValidation.valid) document.getElementById("perfume-name")?.focus();
      else if (!engravingValidation.valid) document.getElementById("perfume-engraving")?.focus();
      return;
    }
    setChecking(true);
    try {
      const result = await verify({ data: { name: draft.name, engraving: draft.engraving } });
      if (!result.valid) {
        toast.error(result.name.message ?? result.engraving.message ?? "Please update your personalised text.");
        return;
      }
      navigate({ to: "/preview" });
    } catch {
      toast.error("We couldn't verify your text. Please try again before continuing.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="container-luxe pt-8 md:pt-12">
      <JourneySteps current="/studio" />
      <header className="mt-10 max-w-2xl">
        <p className="eyebrow">Perfume Studio</p>
        <h1 className="mt-4 text-5xl leading-[1.02] md:text-6xl">
          Compose your <em>signature</em>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Choose notes through moments you know, then make the bottle unmistakably yours.
        </p>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="bg-champagne-gradient border border-border p-6 md:p-10">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Live preview</p>
              <p className="text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">{draft.size} ml</p>
            </div>
            <div className="mx-auto mt-4 w-52 md:w-64">
              <PerfumeBottle creation={draft} />
            </div>
            <p className="mt-2 text-center font-display text-3xl italic">{draft.name.trim() || "Your Signature"}</p>
            <div className="mt-6">
              <CompositionBar creation={draft} />
            </div>
            <div className="mx-auto mt-6 max-w-xs">
              <TierPyramid
                creation={draft}
                onSelect={(tier) => document.getElementById(`tier-${tier}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}
              />
            </div>
            <div className="mt-6 flex items-end justify-between border-t border-border pt-5">
              <div>
                <p className="eyebrow">Your price</p>
                <p className="font-display text-4xl">{formatINR(price.total)}</p>
              </div>
              <button
                className="flex items-center gap-1.5 text-[0.66rem] uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground"
                onClick={() => {
                  if (!nameValidation.valid || !engravingValidation.valid) {
                    toast.error("Please use valid, respectful personalised text before saving.");
                    return;
                  }
                  actions.saveToLibrary(draft);
                  toast.success("Saved to your account");
                }}
              >
                <Bookmark className="size-3.5" /> Save
              </button>
            </div>
            <Button variant="gold" size="xl" className="mt-6 hidden w-full lg:flex" onClick={goPreview} disabled={checking}>
              {checking ? <Loader2 className="animate-spin" /> : null}
              {checking ? "Verifying text…" : "Preview & add to cart"} {!checking && <ArrowRight />}
            </Button>
          </div>
        </aside>

        <div className="space-y-12 pb-28 lg:pb-0">
          <Block n="01" title="Fragrance notes" hint="Choose one or two notes for each layer. Select a note to see the moment it evokes.">
            <div className="space-y-8">
              {(["top", "heart", "base"] as const).map((tier) => (
                <div key={tier} id={`tier-${tier}`} className="scroll-mt-28">
                  <div className="mb-3 flex items-baseline justify-between">
                    <p className="font-display text-xl">{TIER_META[tier].label}</p>
                    <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">{TIER_META[tier].subtitle}</p>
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
                          subtitle={n.description}
                          meta={n.price ? `+ ${formatINR(n.price)}` : "Included"}
                        />
                      );
                    })}
                  </div>
                  {noteTier(activeNote) === tier && <NoteStory noteId={activeNote} />}
                </div>
              ))}
            </div>
            <ScentMoodBoard creation={draft} />
            <ScentCharacterMeters creation={draft} />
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

          <Block n="04" title="Bottle design" hint="Shape, glass colour and cap all update the live bottle.">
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

            <p className="mb-3 mt-8 font-display text-xl">Glass colour</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {BOTTLE_COLORS.map((color) => (
                <button
                  key={color.id}
                  type="button"
                  aria-pressed={draft.bottleColor === color.id}
                  onClick={() => actions.updateDraft({ bottleColor: color.id })}
                  className={cn(
                    "flex items-center gap-2 border bg-card p-3 text-left text-xs transition-all",
                    draft.bottleColor === color.id ? "border-gold ring-1 ring-gold/40" : "border-border hover:border-gold-soft",
                  )}
                >
                  <span className="size-5 shrink-0 rounded-full border border-border" style={{ background: color.swatch }} />
                  {color.name}
                </button>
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
                  <span className="size-5 rounded-full border border-border" style={{ background: `linear-gradient(120deg, var(--cap-${c.id}-a), var(--cap-${c.id}-b), var(--cap-${c.id}-a))` }} />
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

          <Block n="06" title="Name & engraving" hint="Up to 20 characters each. Respectful English, Hindi and Hinglish are welcome.">
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow">Perfume name *</span>
                <Input
                  id="perfume-name"
                  value={draft.name}
                  maxLength={NAME_MAX}
                  aria-invalid={!nameValidation.valid}
                  aria-describedby="perfume-name-feedback"
                  placeholder="e.g. Velvet Dusk"
                  onChange={(e) => actions.updateDraft({ name: e.target.value })}
                  className="mt-2 h-12 rounded-none bg-card font-display text-xl"
                />
                <span id="perfume-name-feedback" className={cn("mt-1 block text-xs", !nameValidation.valid && draft.name ? "text-destructive" : "text-muted-foreground")}>
                  {!nameValidation.valid && draft.name ? nameValidation.message : `${Array.from(draft.name).length}/${NAME_MAX} characters`}
                </span>
              </label>
              <label className="block">
                <span className="eyebrow">Engraving (optional) · + {formatINR(ENGRAVING_PRICE)}</span>
                <Input
                  id="perfume-engraving"
                  value={draft.engraving}
                  maxLength={ENGRAVING_MAX}
                  aria-invalid={!engravingValidation.valid}
                  aria-describedby="perfume-engraving-feedback"
                  placeholder="e.g. For A., with love"
                  onChange={(e) => actions.updateDraft({ engraving: e.target.value })}
                  className="mt-2 h-12 rounded-none bg-card font-display text-xl italic"
                />
                <span id="perfume-engraving-feedback" className={cn("mt-1 block text-xs", !engravingValidation.valid ? "text-destructive" : "text-muted-foreground")}>
                  {!engravingValidation.valid ? engravingValidation.message : `${Array.from(draft.engraving).length}/${ENGRAVING_MAX} characters`}
                </span>
              </label>
            </div>
            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold" />
              Offensive and disguised spellings are checked here and verified again securely before checkout.
            </p>
          </Block>

          <Block n="07" title="Label typography" hint="Every choice appears immediately on your actual bottle label.">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {LABEL_FONTS.map((font) => (
                <button
                  key={font.id}
                  type="button"
                  aria-pressed={draft.labelFont === font.id}
                  onClick={() => actions.updateDraft({ labelFont: font.id })}
                  className={cn(
                    "border bg-card p-3 text-left transition-all",
                    draft.labelFont === font.id ? "border-gold ring-1 ring-gold/40" : "border-border hover:border-gold-soft",
                  )}
                >
                  <span className="block truncate text-xl" style={{ fontFamily: font.family }}>Your Signature</span>
                  <span className="mt-1 block text-xs">{font.name}</span>
                  <span className="block text-[0.65rem] text-muted-foreground">{font.sample}</span>
                </button>
              ))}
            </div>

            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              <label className="block">
                <span className="flex justify-between text-sm">
                  <span>Font size</span>
                  <span className="tabular-nums text-muted-foreground">{draft.labelFontSize} px</span>
                </span>
                <input
                  type="range"
                  min="8"
                  max="16"
                  step="1"
                  value={draft.labelFontSize}
                  aria-label="Label font size"
                  onChange={(e) => actions.updateDraft({ labelFontSize: Number(e.target.value) })}
                  className="mt-4 w-full accent-gold"
                />
              </label>
              <div>
                <span className="text-sm">Text colour</span>
                <div className="mt-3 flex flex-wrap gap-2">
                  {LABEL_COLORS.map((color) => (
                    <button
                      key={color.id}
                      type="button"
                      title={color.name}
                      aria-label={`Label text ${color.name}`}
                      aria-pressed={draft.labelColor === color.id}
                      onClick={() => actions.updateDraft({ labelColor: color.id })}
                      className={cn("size-8 rounded-full border-2 transition-transform hover:scale-105", draft.labelColor === color.id ? "border-gold ring-2 ring-gold/25" : "border-border")}
                      style={{ background: color.swatch }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <ChoiceRow
                label="Alignment"
                value={draft.labelAlign}
                choices={[{ id: "left", label: "Left" }, { id: "center", label: "Centre" }, { id: "right", label: "Right" }]}
                onChange={(labelAlign) => actions.updateDraft({ labelAlign })}
              />
              <ChoiceRow
                label="Name placement"
                value={draft.labelPlacement}
                choices={[{ id: "high", label: "High" }, { id: "middle", label: "Middle" }, { id: "low", label: "Low" }]}
                onChange={(labelPlacement) => actions.updateDraft({ labelPlacement })}
              />
            </div>
          </Block>

          <Button variant="gold" size="xl" className="hidden w-full lg:flex" onClick={goPreview} disabled={checking}>
            {checking ? <Loader2 className="animate-spin" /> : null}
            {checking ? "Verifying text…" : "Preview & add to cart"} {!checking && <ArrowRight />}
          </Button>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur-md lg:hidden">
        <div className="container-luxe flex items-center justify-between gap-4 py-3">
          <div>
            <p className="text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground">Total</p>
            <p className="font-display text-2xl leading-none">{formatINR(price.total)}</p>
          </div>
          <Button variant="gold" size="lg" onClick={goPreview} disabled={checking}>
            {checking ? <Loader2 className="animate-spin" /> : null} {checking ? "Checking…" : "Preview"} {!checking && <ArrowRight />}
          </Button>
        </div>
      </div>
    </div>
  );
}

function noteTier(noteId: string): Tier | null {
  return NOTES.find((note) => note.id === noteId)?.tier ?? null;
}

function ChoiceRow<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string;
  value: T;
  choices: { id: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <span className="text-sm">{label}</span>
      <div className="mt-3 grid grid-cols-3">
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            aria-pressed={value === choice.id}
            onClick={() => onChange(choice.id)}
            className={cn(
              "border border-border bg-card px-2 py-2.5 text-xs transition-colors",
              value === choice.id ? "bg-secondary text-foreground ring-1 ring-gold" : "text-muted-foreground hover:border-gold-soft",
            )}
          >
            {choice.label}
          </button>
        ))}
      </div>
    </div>
  );
}
