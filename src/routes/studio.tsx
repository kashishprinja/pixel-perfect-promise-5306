import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Bookmark, Sparkles, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import packagingPhoto from "@/assets/packaging.jpg";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JourneySteps } from "@/components/scentify/JourneySteps";
import { OptionCard } from "@/components/scentify/OptionCard";
import { PerfumeBottle, BottlePhoto } from "@/components/scentify/PerfumeBottle";
import { CompositionBar } from "@/components/scentify/CompositionBar";
import {
  BOTTLES,
  GLASS_FINISHES,
  FAMILIES,
  CAPS,
  CAP_SHAPES,
  CONCENTRATIONS,
  ENGRAVING_MAX,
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
function PackagingVisual({ kind }: { kind: string }) {
  const essential = kind === "essential";
  return <div className="w-full overflow-hidden bg-champagne-gradient">
    {essential ? <img src="https://www.packamor.com/cdn/shop/files/perfumeboxesvertex50ml-2_3ea95245-4602-4d27-a3ed-ed002317b036.jpg?v=1762416528" alt="White folding carton with protective bottle insert — supplier reference" className="aspect-[4/5] w-full object-cover" loading="lazy" referrerPolicy="no-referrer" /> : <svg viewBox={kind === "signature" ? "35 145 635 865" : "555 145 620 985"} className="aspect-[4/5] w-full" role="img" aria-label={kind === "signature" ? "Linen presentation box with satin ribbon" : "Open wooden presentation case with fitted lining"} preserveAspectRatio="xMidYMid slice"><image href={packagingPhoto} width="1200" height="1200"/></svg>}
  </div>;
}
function Studio() {
  const { draft } = useScentify();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);
  const [stage,setStage]=useState(0);
  const stageNames=["Fragrance notes","Concentration","Bottle size","Bottle design","Packaging","Name & engraving"];
  const moveStage=(next:number)=>{setStage(Math.max(0,Math.min(5,next)));requestAnimationFrame(()=>document.getElementById("studio-stage")?.scrollIntoView({block:"start",behavior:"smooth"}));};
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [request, setRequest] = useState("");
  const [budget, setBudget] = useState(3000);
  const [advice, setAdvice] = useState("");
  const price = priceCreation(draft);
  const issue = textIssue(draft.name) || textIssue(draft.engraving);
  const selectedNotes = NOTES.filter(n => draft[n.tier].includes(n.id));

  const compatibleFamilies=FAMILIES.map(f=>({name:f.name,score:Math.round(100*["top","heart","base"].reduce((sum,t)=>{const tier=t as Tier;const current=draft[tier];const reference=f.recipe[tier];return sum+current.filter(n=>reference.includes(n)).length/Math.max(current.length,reference.length,1);},0)/3)})).sort((a,b)=>b.score-a.score);
  const closest=compatibleFamilies[0];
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
      if(!draft.top.length||!draft.heart.length||!draft.base.length) moveStage(0);else moveStage(5);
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
        <p className="mt-4 border border-gold/40 bg-champagne-gradient p-3 text-sm">Bespoke fragrances from ₹1,990 · Complimentary signature engraving and essential packaging.</p>
        <Button type="button" variant="outlineLuxe" className="mt-4" onClick={()=>setAssistantOpen(true)}><Sparkles className="size-4"/> Need help? Ask Scentify</Button>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        {/* Live preview */}
        <aside className="sticky top-16 z-20 self-start lg:top-24">
          <div className="bg-champagne-gradient border border-border p-3 md:p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Live preview</p>
              <p className="text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">{draft.size} ml · {draft.concentration.toUpperCase()}</p>
            </div>
            <div className="mx-auto mt-1 w-24 sm:w-32 lg:w-56 xl:w-64">
              <BottlePhoto bottle={draft.bottle} className="rounded-sm" />
            </div>
            <p className="mt-2 text-center text-xs text-muted-foreground">Selected bottle photograph</p>
            <details className="mt-2 text-center"><summary className="cursor-pointer text-xs underline">View live customisation</summary><div className="mx-auto w-32"><PerfumeBottle creation={draft}/></div></details>
            <p className="mt-1 text-center font-display text-lg lg:text-2xl italic">{issue ? "Your Signature" : draft.name.trim() || "Your Signature"}</p>
            <p className="text-center text-xs text-muted-foreground">{CONCENTRATIONS.find(c=>c.id===draft.concentration)?.oil} · {CAPS.find(c=>c.id===draft.cap)?.name}</p>
            <div className="mt-3 hidden lg:block">
              <CompositionBar creation={draft} />
            </div>
            <details className="mt-3 hidden lg:block"><summary className="cursor-pointer text-xs text-muted-foreground">View fragrance story & profile</summary>            <div className="mt-6 border-t border-border pt-4">
              <p className="eyebrow">Your evolving scent story</p>
              <div className="mt-3 flex flex-wrap gap-2">{selectedNotes.map(n => <span key={n.id} className="border border-gold/40 px-2 py-1 text-xs">{n.name}</span>)}</div>
              <p className="mt-3 text-sm leading-relaxed">{selectedNotes.map(n => associations[n.id]?.[1]).filter(Boolean).join(" ")}</p>
              <div className="mt-4 grid grid-cols-3 gap-2">{Array.from(new Set(selectedNotes.map(n=>associations[n.id]?.[0]))).filter(Boolean).map(family=>{const f=FAMILIES.find(x=>x.id===family);return f ? <figure key={f.id}><img src={f.image} alt={f.name+" inspiration"} className="h-24 w-full object-cover" /><figcaption className="mt-1 text-xs text-muted-foreground">{f.name}</figcaption></figure>:null;})}</div>
              <div className="mt-5 space-y-2">
                <p className="eyebrow">Illustrative scent profile</p>{closest&&<div className="border border-border bg-card p-3"><p className="text-xs">Closest signature recipe</p><p className="font-display text-xl">{closest.name} · {closest.score}% match</p><p className="mt-1 text-[11px] text-muted-foreground">Recipe overlap across top, heart and base notes. This is a guide to style, not a chemical compatibility or safety test.</p></div>}
                {([{name:"Freshness",ids:["bergamot","lemon","neroli","lavender","musk"]},{name:"Sweetness",ids:["vanilla","amber","rose","neroli"]},{name:"Floral",ids:["rose","jasmine","iris","lavender","neroli"]},{name:"Warmth",ids:["amber","vanilla","oud","sandalwood","pink-pepper"]},{name:"Woody",ids:["sandalwood","oud"]}]).map(m=>{const value=Math.round(100*selectedNotes.filter(n=>m.ids.includes(n.id)).length/Math.max(selectedNotes.length,1));return <div key={m.name} className="grid grid-cols-[80px_1fr_40px] items-center gap-2 text-xs"><span>{m.name}</span><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-gold transition-all" style={{width:value+"%"}}/></div><span>{value}%</span></div>;})}
                <p className="text-xs text-muted-foreground">Scores represent selected-note associations, not measured fragrance strength.</p>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Visual associations are illustrative, not a substitute for smelling a sample.</p>
            </div>
</details>
            <div className="mt-3 hidden items-end justify-between border-t border-border pt-3 lg:flex">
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
            <Button variant="gold" size="xl" className="mt-3 hidden w-full lg:flex" disabled={!!issue} onClick={goPreview}>
              Preview & add to cart <ArrowRight />
            </Button>
          </div>
        </aside>

        {/* Controls */}
        <div id="studio-stage" className="scroll-mt-28 space-y-6 pb-36">
          <nav aria-label="Perfume creation steps" className="border border-border bg-card p-4"><div className="flex justify-between text-xs"><span className="eyebrow">Step {stage+1} of 6</span><span>{Math.round((stage+1)/6*100)}%</span></div><div className="mt-3 h-1 bg-muted"><div className="h-full bg-gold transition-all" style={{width:(stage+1)/6*100+"%"}}/></div><div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">{stageNames.map((name,i)=><button type="button" key={name} aria-current={stage===i?"step":undefined} onClick={()=>moveStage(i)} className={stage===i?"border border-gold bg-champagne-gradient p-2 text-left text-xs":"border border-border p-2 text-left text-xs text-muted-foreground hover:border-gold"}>{i+1}. {name}</button>)}</div></nav>
          {stage===0 && <Block n="01" title="Fragrance notes" hint={`Choose one or two notes for each layer of your pyramid.`}>
            <div className="space-y-8">
              {(["top", "heart", "base"] as const).map((tier) => (
                <div key={tier}>
                  <div className="mb-3 flex items-baseline justify-between">
                    <p className="font-display text-xl">{TIER_META[tier].label}</p>
                    <p className="text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
                      {TIER_META[tier].subtitle}
                    </p>
                  </div>
                  <p className="mb-3 text-sm text-gold" aria-live="polite">Choose 1 or 2 of {NOTES.filter(n => n.tier === tier).length} available notes · {draft[tier].length}/2 selected {draft[tier].length === 2 ? "— limit reached; remove one to change" : ""}</p>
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
          </Block>}

          {stage===1 && <Block n="02" title="Concentration" hint="Choose your fragrance oil concentration. The live bottle uses a lighter or deeper colour to illustrate the selected strength.">
            <div className="grid gap-3 sm:grid-cols-3">
              {CONCENTRATIONS.map((c) => (
                <OptionCard
                  key={c.id}
                  selected={draft.concentration === c.id}
                  onClick={() => actions.updateDraft({ concentration: c.id })}
                  title={c.label}
                  subtitle={`${c.oil} · ${c.longevity}`}
                  meta={c.multiplier === 1 ? "Base" : `× ${c.multiplier}`}
                ><div className="mx-auto w-14"><PerfumeBottle creation={{...draft,concentration:c.id}} showLabel={false}/></div></OptionCard>
              ))}
            </div>
          </Block>}

          {stage===2 && <Block n="03" title="Bottle size">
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
          </Block>}

          {stage===3 && <Block n="04" title="Bottle design" hint="Photographic design references; your live preview reflects the selected customisation.">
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
                  <div className="mx-auto mb-2 w-full">
                    <img src={"/bottle-"+(({tall:"column",oval:"petal"} as Record<string,string>)[b.id]??b.id)+".png"} alt={b.name+" product concept"} className="aspect-square w-full object-cover" loading="lazy" />
                  </div>
                </OptionCard>
              ))}
            </div>
            <p className="mb-3 mt-8 font-display text-xl">Glass colour & finish</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{GLASS_FINISHES.map(f=><OptionCard key={f.id} selected={(draft.glassFinish??"clear")===f.id} onClick={()=>actions.updateDraft({glassFinish:f.id})} title={f.name} meta={f.price?"+ "+formatINR(f.price):"Complimentary"}><div className="mx-auto w-20"><PerfumeBottle creation={{...draft,glassFinish:f.id}}/></div></OptionCard>)}</div>
            <p className="mb-3 mt-8 font-display text-xl">Label design · Complimentary</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{(["classic","minimal","botanical","noir"] as const).map(style=><OptionCard key={style} selected={(draft.labelStyle??"classic")===style} onClick={()=>actions.updateDraft({labelStyle:style})} title={style[0]?.toUpperCase()+style.slice(1)} meta="Free"><div className="mx-auto w-16"><PerfumeBottle creation={{...draft,labelStyle:style}}/></div></OptionCard>)}</div>
            <p className="mb-3 mt-8 font-display text-xl">Cap finish</p>
            <p className="mb-3 text-xs text-muted-foreground">Choose a finish and see it on your bottle immediately.</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {CAPS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={draft.cap === c.id}
                  onClick={() => actions.updateDraft({ cap: c.id })}
                  className={cn(
                    "flex flex-col items-center gap-2 border bg-card px-3 py-3 text-sm transition-all",
                    draft.cap === c.id ? "border-gold ring-1 ring-gold/40" : "border-border hover:border-gold-soft",
                  )}
                >
                  <div className="w-16"><PerfumeBottle creation={{...draft,cap:c.id}} showLabel={false}/></div>
                  <span
                    className="size-5 rounded-full border border-border"
                    style={{ background: `linear-gradient(120deg, var(--cap-${c.id}-a), var(--cap-${c.id}-b), var(--cap-${c.id}-a))` }}
                  />
                  {c.name}
                  {c.price > 0 && <span className="text-xs text-gold">+ {formatINR(c.price)}</span>}
                </button>
              ))}
            </div>
            <p className="mb-3 mt-8 font-display text-xl">Cap shape</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{CAP_SHAPES.map(c=><OptionCard key={c.id} selected={(draft.capShape??"classic")===c.id} onClick={()=>actions.updateDraft({capShape:c.id})} title={c.name} meta={c.price?`+ ${formatINR(c.price)}`:"Included"}><div className="mx-auto w-20"><PerfumeBottle creation={{...draft,capShape:c.id}} showLabel={false}/></div></OptionCard>)}</div>
          </Block>}

          {stage===4 && <Block n="05" title="Packaging" hint="Choose your presentation from three product-style reference images. Final supplier samples may vary.">
            <div className="grid gap-3 sm:grid-cols-3">
              {PACKAGING.map((p) => (
                <OptionCard
                  key={p.id}
                  selected={draft.packaging === p.id}
                  onClick={() => actions.updateDraft({ packaging: p.id })}
                  title={p.name}
                  subtitle={p.description}
                  meta={p.price ? `+ ${formatINR(p.price)}` : "Included"}
                ><PackagingVisual kind={p.id}/></OptionCard>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Essential carton image: Packamor supplier reference. Signature and Heirloom: Scentify concept photography.</p>
          </Block>}

          {stage===5 && <Block n="06" title="Name & engraving">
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
                <span className="eyebrow">Engraving (optional) · FREE</span>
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
            <label className="mt-4 block">
              <span className="eyebrow">Need inspiration? Choose a perfume name</span>
              <select value="" onChange={e=>{if(e.target.value) actions.updateDraft({name:e.target.value});}} className="mt-2 h-12 w-full border border-border bg-card px-3 text-sm text-foreground" aria-label="Suggested perfume names">
                <option value="">Explore signature names</option>
                <optgroup label="Inspired by your selected notes">{Array.from(new Set(selectedNotes.flatMap(n=>[n.name+" Essence",n.name+" Mist"]).filter(n=>n.length<=NAME_MAX))).map(n=><option key={n} value={n}>{n}</option>)}</optgroup>
                <optgroup label="Fresh & uplifting">{["Morning Dew","Citrus Haze","Ocean Mist","Fresh Horizon","Alpine Air"].map(n=><option key={n} value={n}>{n}</option>)}</optgroup>
                <optgroup label="Floral & elegant">{["Ivory Bloom","Petal Poetry","Jasmine Veil","Botanical Muse","Garden Mist"].map(n=><option key={n} value={n}>{n}</option>)}</optgroup>
                <optgroup label="Warm & comforting">{["Golden Hour","Vanilla Cloud","Amber Glow","Café Essence","Sandalwood Silk"].map(n=><option key={n} value={n}>{n}</option>)}</optgroup>
                <optgroup label="Luxury & signature">{["Noor","Velvet Dusk","Quiet Luxury","Lumière","Midnight Muse","Aurelia","Scent of Success"].map(n=><option key={n} value={n}>{n}</option>)}</optgroup>
              </select>
              <span className="mt-1 block text-xs text-muted-foreground">Choose a suggestion or type your own name above. Your bottle updates instantly.</span>
            </label>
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

              </div>
            </div>
          </Block>}

          <div className="flex flex-wrap justify-between gap-3 border-t border-border pt-5"><Button type="button" variant="outlineLuxe" disabled={stage===0} onClick={()=>moveStage(stage-1)}>Back</Button><Button type="button" variant="gold" onClick={()=>{if(stage===0&&(!draft.top.length||!draft.heart.length||!draft.base.length)){toast.error("Select at least one note in each layer.");return;}if(stage===5)goPreview();else moveStage(stage+1);}}>{stage===5?"Preview & add to cart":"Continue"} <ArrowRight/></Button></div>
        </div>
      </div>

      {/* Dedicated assistant, separate from manual controls */}
      {!assistantOpen && <button type="button" onClick={()=>setAssistantOpen(true)} className="fixed bottom-24 right-4 z-50 flex items-center gap-2 rounded-full border border-gold/50 bg-espresso px-4 py-3 text-sm text-espresso-foreground shadow-lg" aria-label="Open Scentify smart assistant"><Sparkles className="size-4"/> Ask Scentify</button>}
      {assistantOpen && <aside role="dialog" aria-label="Scentify smart recommendations" className="fixed bottom-24 right-3 z-50 flex max-h-[calc(100dvh-8rem)] w-[calc(100%-1.5rem)] max-w-[420px] flex-col overflow-hidden border border-gold/50 bg-background shadow-2xl sm:right-5">
        <div className="flex items-center justify-between border-b border-border bg-champagne-gradient p-4"><div><p className="eyebrow">SCENTIFY · Your scent guide</p><h2 className="text-2xl">Your Scent Concierge</h2><p className="text-xs text-muted-foreground">Personalised guidance based on your preferences</p></div><button type="button" aria-label="Close assistant" onClick={()=>setAssistantOpen(false)} className="p-2"><X className="size-5"/></button></div>
        <div className="space-y-6 overflow-y-auto p-4">
          <section className="border-b border-border pb-6">
            <p className="eyebrow">Scent Concierge</p>
            <h2 className="mt-2 text-3xl">Describe your ideal fragrance</h2>
            <p className="mt-2 text-sm text-muted-foreground">Try “fresh for college”, “warm vanilla for winter”, or “office meetings”.</p>
            <Input className="mt-4" value={request} onChange={e=>setRequest(e.target.value)} placeholder="Describe an occasion or feeling" />
            <label className="mt-4 block text-sm">Maximum product budget (₹)<Input type="number" min={0} value={budget} onChange={e=>setBudget(Number(e.target.value))}/></label>
            <Button variant="gold" className="mt-4" onClick={()=>{
              const q=request.toLowerCase();
              const family=/vanilla|sweet|cafe|café|winter|cozy|cosy/.test(q)?"gourmand":/festival|festive|celebration|gift|flower/.test(q)?"floral":/office|meeting|wood|formal/.test(q)?"woody":/amber|bold|spice/.test(q)?"oriental":/beach|summer|citrus|college/.test(q)?"citrus":"fresh";
              const f=FAMILIES.find(x=>x.id===family)!;
              const candidate={...draft,...f.recipe};
              const options=SIZES.map(x=>({...candidate,size:x.id,packaging:"essential" as const})).reverse();
              const fit=options.find(x=>priceCreation(x).total<=budget);
              if(fit){actions.updateDraft(fit);setAdvice(f.name+" notes suit your request. "+f.mood+". Recommended "+fit.size+" ml at "+formatINR(priceCreation(fit).total)+" (delivery excluded).");}
              else {setAdvice("Suggested family: "+f.name+". No available size fits this budget with your current bottle and cap. Try a higher budget or simpler options.");}
            }}>Find my scent</Button>
            {advice && <p role="status" className="mt-4 border-t border-border pt-3 text-sm">{advice}</p>}
          </section>          <section className="border-b border-border pb-6">
            <p className="eyebrow">Discover by experience</p>
            <h2 className="mt-2 text-3xl">What should your scent feel like?</h2>
            <p className="mt-2 text-sm text-muted-foreground">Choose a familiar moment. We will preselect matching fragrance notes from our catalogue.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {scenarios.map(m => {
                const f = FAMILIES.find(x => x.id === m.family)!;
                return <button type="button" key={m.family} className="overflow-hidden border border-border text-left transition hover:border-gold" onClick={() => {actions.updateDraft(f.recipe); toast.success("Fragrance notes updated"); setAssistantOpen(false);}}>
                  <img src={f.image} alt={f.name + " fragrance inspiration"} className="h-28 w-full object-cover" />
                  <span className="block p-3"><span className="block font-display text-xl">{m.title}</span><span className="text-xs text-muted-foreground">{m.hint}</span></span>
                </button>;
              })}
            </div>
          </section>

          <section className="border-b border-border pb-6">
            <p className="eyebrow">Fragrance compatibility guide</p>{closest&&<p className="mt-2 text-sm">Your current notes have a {closest.score}% recipe match with our {closest.name} signature. This is a comparison of selected notes, not a prediction of real-world scent performance or safety.</p>}<p className="eyebrow mt-5">Signature Styling</p><h2 className="mt-2 text-3xl">Style my entire bottle</h2><p className="mt-2 text-sm text-muted-foreground">Choose a coordinated design inspired by your selected notes, with coordinated design options.</p>
            <Button variant="gold" className="mt-3" onClick={()=>{const warm=draft.base.some(n=>["vanilla","amber","oud","sandalwood"].includes(n));const floral=draft.heart.some(n=>["rose","jasmine","iris"].includes(n));actions.updateDraft(warm?{glassFinish:"amber",cap:"gold",labelStyle:"classic",font:"Cinzel",packaging:"essential"}:floral?{glassFinish:"blush",cap:"ivory",labelStyle:"botanical",font:"Great Vibes",packaging:"essential"}:{glassFinish:"frosted",cap:"ivory",labelStyle:"minimal",font:"Montserrat",packaging:"essential"});toast.success("Coordinated styling applied");setAssistantOpen(false);}}>Suggest bottle styling</Button>
          </section>
          <section className="border-b border-border pb-6">
            <p className="eyebrow">The Gift Atelier</p>
            <h2 className="mt-2 text-3xl">Find a thoughtful gift</h2>
            <p className="mt-2 text-sm text-muted-foreground">Pick an occasion to create a coordinated, affordable fragrance gift. Personal engraving is complimentary.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">{([{title:"Graduation",family:"citrus",name:"New Horizons"},{title:"Birthday",family:"gourmand",name:"Golden Wishes"},{title:"Festive gift",family:"floral",name:"Festive Bloom"},{title:"Thank you",family:"fresh",name:"Little Joys"}] as const).map(g=>{const f=FAMILIES.find(x=>x.id===g.family)!;return <button type="button" key={g.title} className="overflow-hidden border border-border bg-card text-left hover:border-gold" onClick={()=>{actions.updateDraft({...f.recipe,name:g.name,engraving:g.title,size:30,concentration:"edt",bottle:"monolith",glassFinish:"clear",cap:"gold",capShape:"classic",packaging:"signature",labelStyle:"classic",font:"Playfair Display"});toast.success("Gift design applied. Review your live preview and price.");setAssistantOpen(false);}}><img src={f.image} alt={g.title+" fragrance inspiration"} className="h-24 w-full object-cover"/><span className="block p-3"><span className="block font-display text-xl">{g.title}</span><span className="text-xs text-muted-foreground">{g.name}</span></span></button>;})}</div>
          </section>


        </div>
      </aside>}
      {/* Persistent live preview on every screen */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/40 bg-background/95 shadow-lg backdrop-blur-md">
        {expanded && <div className="mx-auto flex max-w-xl items-center gap-4 border-b border-border p-3"><div className="w-32 shrink-0"><PerfumeBottle creation={draft}/></div><div className="w-40"><PackagingVisual kind={draft.packaging}/><p className="text-xs">{PACKAGING.find(p=>p.id===draft.packaging)?.name}</p></div><div className="text-xs"><p>{draft.size} ml</p><p>{CAPS.find(c=>c.id===draft.cap)?.name}</p><p>{draft.font ?? FONTS[0]}</p></div></div>}
        <div className="container-luxe flex items-center justify-between gap-2 py-2">
          <button type="button" onClick={()=>setExpanded(v=>!v)} aria-expanded={expanded} className="flex items-center gap-2 text-left"><div className="w-12 shrink-0"><PerfumeBottle creation={draft}/></div><span className="text-xs"><strong className="block">Live bottle</strong>{expanded?"Hide details":"Expand preview"}</span></button>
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
