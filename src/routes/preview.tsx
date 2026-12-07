import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus, ShoppingBag, Download, Share2, Bookmark } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import packagingImg from "@/assets/packaging.jpg";
import { Button } from "@/components/ui/button";
import { JourneySteps } from "@/components/scentify/JourneySteps";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { CompositionBar } from "@/components/scentify/CompositionBar";
import { CreationSummary } from "@/components/scentify/CreationSummary";
import { CONCENTRATIONS, PACKAGING, noteById } from "@/lib/catalog";
import { formatINR, priceCreation, validateCreation } from "@/lib/creation";
import { actions, useHydrated, useScentify } from "@/lib/store";

export const Route = createFileRoute("/preview")({
  head: () => ({
    meta: [
      { title: "Live Preview — Your Bespoke Perfume | SCENTIFY" },
      { name: "description", content: "Review your perfume's bottle, fragrance composition and price before adding it to your cart." },
      { property: "og:title", content: "Live Preview — Your Bespoke Perfume | SCENTIFY" },
      { property: "og:description", content: "Review your bottle, composition and price." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Preview,
});

function Preview() {
  const { draft } = useScentify();
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [passportOpen,setPassportOpen]=useState(false);
  const price = priceCreation(draft);
  const errors = validateCreation(draft);
  const conc = CONCENTRATIONS.find((c) => c.id === draft.concentration);
  const pack = PACKAGING.find((p) => p.id === draft.packaging);

  if (!hydrated) return <div className="min-h-[70vh]" />;

  if (errors.length) {
    return (
      <div className="container-luxe py-24 text-center">
        <h1 className="text-4xl">Your perfume isn't quite finished</h1>
        <ul className="mt-4 text-muted-foreground">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
        <Button asChild variant="luxe" size="xl" className="mt-8">
          <Link to="/studio">Back to the Studio</Link>
        </Button>
      </div>
    );
  }

  const passportText=["SCENTIFY — PERSONAL FRAGRANCE PASSPORT",draft.name,(conc?.label??"")+" · "+draft.size+" ml",...(["top","heart","base"] as const).map(t=>t.toUpperCase()+": "+draft[t].map(n=>noteById(n)?.name??n).join(", ")),"Bottle: "+draft.bottle,"Cap: "+draft.cap,"Packaging: "+(pack?.name??""),"Engraving: "+(draft.engraving||"None"),"Price: "+formatINR(price.total)].join("\n");
  const downloadPassport=()=>{setPassportOpen(true);};
  const copyPassport=async()=>{try{await navigator.clipboard.writeText(passportText);toast.success("Passport copied");}catch{toast.info("Select and copy the passport text below.");}};
  const shareCreation=async()=>{const message=draft.name+" · "+(conc?.label??"")+" · "+draft.size+" ml | "+[...draft.top,...draft.heart,...draft.base].map(n=>noteById(n)?.name??n).join(", ");try{if(navigator.share){await navigator.share({title:"My Scentify creation",text:message});}else if(navigator.clipboard){await navigator.clipboard.writeText(message);toast.success("Fragrance details copied");}else{toast.info(message);}}catch{toast.info("Sharing was cancelled or unavailable");}};
  const rows = [
    { label: `Essence · ${conc?.label} · ${draft.size} ml`, value: price.essence },
    { label: "Bottle design", value: price.bottle },
    { label: "Cap finish", value: price.cap },
    { label: `Packaging · ${pack?.name}`, value: price.packaging },
    { label: "Engraving (complimentary)", value: price.engraving },
  ];

  return (
    <div className="container-luxe pt-8 md:pt-12">
      <JourneySteps current="/preview" />

      <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="bg-champagne-gradient relative flex items-center justify-center border border-border px-6 py-14">
          <div className="w-64 animate-float md:w-96">
            <PerfumeBottle creation={draft} />
          </div>
          <span className="absolute left-6 top-6 eyebrow">Live preview</span>
        </div>

        <div className="animate-fade-up">
          <p className="eyebrow">Your creation</p>
          <h1 className="mt-3 text-5xl italic md:text-6xl">{draft.name}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {conc?.label} · {conc?.oil} · {conc?.longevity}
          </p>

          <div className="mt-10">
            <p className="mb-4 font-display text-2xl">Fragrance composition</p>
            <CompositionBar creation={draft} detailed />
          </div>

          <div className="mt-10">
            <p className="mb-4 font-display text-2xl">Details</p>
            <CreationSummary creation={draft} />
          </div>

          <div className="mt-10 border border-border bg-card p-6">
            <p className="mb-4 font-display text-2xl">Price</p>
            <dl className="space-y-2 text-sm">
              {rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{r.label}</dt>
                  <dd className="tabular-nums">{r.value ? formatINR(r.value) : "Included"}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex items-end justify-between border-t border-border pt-5">
              <span className="eyebrow">Per bottle</span>
              <span className="font-display text-4xl">{formatINR(price.total)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <div className="flex h-14 items-center border border-border">
              <button className="px-4" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                <Minus className="size-4" />
              </button>
              <span className="w-8 text-center tabular-nums">{qty}</span>
              <button className="px-4" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(10, q + 1))}>
                <Plus className="size-4" />
              </button>
            </div>
            <Button
              variant="gold"
              size="xl"
              className="flex-1"
              onClick={() => {
                actions.addToCart(draft, qty);
                toast.success(`${draft.name} added to your cart`);
                navigate({ to: "/cart" });
              }}
            >
              <ShoppingBag /> Add to cart · {formatINR(price.total * qty)}
            </Button>
          </div>
          <Button asChild variant="quiet" className="mt-4 px-0">
            <Link to="/studio">
              <ArrowLeft /> Keep refining in the Studio
            </Link>
          </Button>

          <div className="mt-8 border border-gold/40 bg-champagne-gradient p-5"><p className="eyebrow">A little keepsake</p><h2 className="mt-2 text-2xl">Your fragrance passport</h2><p className="mt-2 text-sm text-muted-foreground">Keep your personalised bottle and fragrance formula as a digital souvenir.</p><div className="mt-4 flex flex-wrap gap-2"><Button variant="outlineLuxe" onClick={downloadPassport}><Download className="size-4"/> View passport</Button><Button variant="outlineLuxe" onClick={()=>void shareCreation()}><Share2 className="size-4"/> Share fragrance</Button><Button variant="outlineLuxe" onClick={()=>{actions.saveToLibrary(draft);toast.success("Saved to your collection");}}><Bookmark className="size-4"/> Save</Button></div></div>
          {passportOpen&&<section className="mt-5 border border-gold/40 bg-card p-5"><div className="flex items-center justify-between gap-3"><p className="eyebrow">Personal fragrance passport</p><button type="button" className="text-xs underline" onClick={()=>setPassportOpen(false)}>Close</button></div><div className="mx-auto my-3 w-28"><PerfumeBottle creation={draft}/></div><pre className="whitespace-pre-wrap break-words font-sans text-sm leading-7">{passportText}</pre><div className="mt-4 flex flex-wrap gap-2"><Button variant="outlineLuxe" onClick={()=>void copyPassport()}>Copy passport</Button><Button asChild variant="gold"><a download="Scentify-Fragrance-Passport.txt" href={"data:text/plain;charset=utf-8,"+encodeURIComponent(passportText)}>Save text file</a></Button></div><p className="mt-3 text-xs text-muted-foreground">If downloads are blocked inside the embedded preview, open the published site or copy the details.</p></section>}
          <div className="mt-10 flex items-center gap-5 border-t border-border pt-8">
            <img src={packagingImg} alt="Scentify packaging options" width={1200} height={1200} loading="lazy" className="size-20 object-cover" />
            <p className="text-sm text-muted-foreground">
              Hand-blended to order in our atelier and dispatched in 3–5 working days, in your {pack?.name}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
