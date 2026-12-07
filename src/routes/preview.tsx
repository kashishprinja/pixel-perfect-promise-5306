import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Minus, Plus, ShoppingBag, Download, Share2, Bookmark } from "lucide-react";
import { useState, useRef } from "react";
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
  const bottleRef = useRef<HTMLDivElement>(null);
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

  const downloadPassport = () => {
    const canvas = document.createElement("canvas");canvas.width=1000;canvas.height=1250;
    const ctx=canvas.getContext("2d");if(!ctx)return;
    const render=(img?:HTMLImageElement)=>{
      ctx.fillStyle="#f5eddf";ctx.fillRect(0,0,1000,1250);ctx.strokeStyle="#b49a66";ctx.lineWidth=2;ctx.strokeRect(34,34,932,1182);
      ctx.textAlign="center";ctx.fillStyle="#8c7041";ctx.font="24px Georgia";ctx.fillText("S C E N T I F Y",500,100);ctx.font="18px Arial";ctx.fillText("YOUR PERSONAL FRAGRANCE PASSPORT",500,145);
      ctx.fillStyle="#3b2c22";ctx.font="54px Georgia";ctx.fillText(draft.name,500,215,850);ctx.font="22px Arial";ctx.fillText((conc?.label??"")+" · "+draft.size+" ml",500,255);
      if(img)ctx.drawImage(img,350,270,300,435);
      let y=750;for(const tier of ["top","heart","base"] as const){ctx.fillStyle="#8c7041";ctx.font="19px Arial";ctx.fillText(tier.toUpperCase()+" NOTES",500,y);ctx.fillStyle="#3b2c22";ctx.font="27px Georgia";ctx.fillText(draft[tier].map(n=>noteById(n)?.name??n).join(" · "),500,y+38,850);y+=92;}
      ctx.font="20px Arial";ctx.fillText("Packaging: "+(pack?.name??""),500,1065,850);ctx.fillText("Your scent. Your story.",500,1150);
      const link=document.createElement("a");link.download="Scentify-Fragrance-Passport.png";link.href=canvas.toDataURL("image/png");link.click();
    };
    const original=bottleRef.current?.querySelector("svg");if(!original){render();return;}
    const clone=original.cloneNode(true) as SVGSVGElement;
    const sourceNodes=[original,...Array.from(original.querySelectorAll("*"))];const targetNodes=[clone,...Array.from(clone.querySelectorAll("*"))];
    sourceNodes.forEach((node,i)=>{const computed=getComputedStyle(node);const target=targetNodes[i] as SVGElement;for(const prop of ["fill","fill-opacity","stroke","stroke-width","stop-color","stop-opacity","opacity","font-family","font-size","letter-spacing","transform","transform-origin"]){let val=computed.getPropertyValue(prop);if(val.includes("url(")){const hash=val.match(/#([^)"']+)/);if(hash)val="url(#"+hash[1]+")";}if(val)target.style.setProperty(prop,val);}});
    clone.setAttribute("xmlns","http://www.w3.org/2000/svg");clone.setAttribute("width","300");clone.setAttribute("height","435");
    const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)],{type:"image/svg+xml;charset=utf-8"}));const img=new Image();img.onload=()=>{URL.revokeObjectURL(url);try{render(img);}catch{render();}};img.onerror=()=>{URL.revokeObjectURL(url);render();};img.src=url;
  };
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
          <div ref={bottleRef} className="w-64 animate-float md:w-96">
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

          <div className="mt-8 border border-gold/40 bg-champagne-gradient p-5"><p className="eyebrow">A little keepsake</p><h2 className="mt-2 text-2xl">Your fragrance passport</h2><p className="mt-2 text-sm text-muted-foreground">Keep your personalised bottle and fragrance formula as a digital souvenir.</p><div className="mt-4 flex flex-wrap gap-2"><Button variant="outlineLuxe" onClick={downloadPassport}><Download className="size-4"/> Download passport</Button><Button variant="outlineLuxe" onClick={()=>void shareCreation()}><Share2 className="size-4"/> Share fragrance</Button><Button variant="outlineLuxe" onClick={()=>{actions.saveToLibrary(draft);toast.success("Saved to your collection");}}><Bookmark className="size-4"/> Save</Button></div></div>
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
