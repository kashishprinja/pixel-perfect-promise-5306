import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";
import heroImg from "@/assets/hero-perfume.jpg";
import trioImg from "@/assets/collection-trio.jpg";
import packagingImg from "@/assets/packaging.jpg";
import atelierImg from "@/assets/story-atelier.jpg";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import discoveryImage from "../../scentify-discovery.png";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { CustomerStory } from "@/components/scentify/CustomerStory";
import { SectionTitle } from "@/components/scentify/OptionCard";
import { FAMILIES, NOTES, noteById, type FamilyId } from "@/lib/catalog";
import { FEATURED } from "@/lib/collections";
import { DEFAULT_CREATION, DISCOVERY_CREATION, DISCOVERY_PRICE, formatINR, priceCreation } from "@/lib/creation";
import { actions } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SCENTIFY — Your Scent. Your Story." },
      { name: "description", content: "Compose a bespoke perfume around your personality, mood and occasions. Take the quiz, blend your notes, engrave your bottle." },
      { property: "og:title", content: "SCENTIFY — Your Scent. Your Story." },
      { property: "og:description", content: "Compose a bespoke perfume around your personality, mood and occasions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const STEPS = [
  { n: "01", title: "Discover", text: "Explore six fragrance families and find the world you're drawn to." },
  { n: "02", title: "Take the quiz", text: "Six questions on personality, mood and moments shape your profile." },
  { n: "03", title: "Compose", text: "Blend top, heart and base notes in the Studio and watch your bottle come alive." },
  { n: "04", title: "Receive", text: "Hand-blended, engraved and delivered in your chosen keepsake packaging." },
];

function DiscoveryProductPhoto(){return <img src={discoveryImage} alt="Scentify Discovery Set — four miniature fragrance sprays" className="aspect-[4/3] w-full object-contain" width={1200} height={900} loading="eager" fetchPriority="high" decoding="async"/>;}
function Home() {
  const navigate = useNavigate();
  const [family,setFamily]=useState<FamilyId>("floral");
  const [discoveryOpen,setDiscoveryOpen]=useState(false);
  const [giftsOpen,setGiftsOpen]=useState(false);
  const [selectedGift,setSelectedGift]=useState<string|null>(null);
  useEffect(() => {
    // Warm the product image cache after the initial page load, before opening the dialog.
    const warm = () => { const image = new Image(); image.fetchPriority = "low"; image.src = discoveryImage; };
    if (document.readyState === "complete") warm();
    else window.addEventListener("load", warm, { once: true });
    return () => window.removeEventListener("load", warm);
  }, []);
  const names: Record<FamilyId,string>={floral:"Ivory Bloom",citrus:"Sunlit Citrus",woody:"Silent Woods",fresh:"Ocean Mist",oriental:"Golden Hour",gourmand:"Vanilla Cloud"};
  const chosen=FAMILIES.find(f=>f.id===family)!;
  const make=(id:FamilyId)=>({...DEFAULT_CREATION,...FAMILIES.find(f=>f.id===id)!.recipe,name:names[id],size:30 as const,concentration:"edt" as const});
  const openStudio=(id:FamilyId)=>{actions.setDraft(make(id));navigate({to:"/studio"});};
  const giftSets = [
    {title:"Birthday Bloom",occasion:"Birthdays",description:"A bright floral fragrance with a personalised birthday engraving, presented in a linen gift box.",creation:{...make("floral"),name:"Birthday Bloom",concentration:"edp",packaging:"signature",engraving:"Happy Birthday"},family:"floral"},
    {title:"Wedding Keepsake",occasion:"Wedding celebrations",description:"A warm amber-inspired fragrance in a premium walnut presentation case, with space for a name or special date.",creation:{...make("oriental"),name:"Wedding Keepsake",size:50,concentration:"edp",packaging:"heirloom",engraving:"Best Wishes"},family:"oriental"},
    {title:"Festive Glow",occasion:"Festivals & milestones",description:"A comforting vanilla-inspired fragrance with a signature gift box and complimentary engraving.",creation:{...make("gourmand"),name:"Festive Glow",concentration:"edp",packaging:"signature",engraving:"Celebrate"},family:"gourmand"},
    {title:"The Executive Edit",occasion:"Corporate gifting",description:"An elegant woody fragrance in a classic bottle and linen presentation box, ideal for professional appreciation.",creation:{...make("woody"),name:"The Executive Edit",concentration:"edp",packaging:"signature",engraving:"Thank You"},family:"woody"},
    {title:"New Horizons",occasion:"Graduation & achievements",description:"An energetic citrus fragrance to celebrate a new beginning, with a personalised signature box.",creation:{...make("citrus"),name:"New Horizons",concentration:"edp",packaging:"signature",engraving:"New Beginnings"},family:"citrus"},
    {title:"Little Joys",occasion:"Thank-you gifts",description:"A refreshing, everyday fragrance in a linen presentation box with a thoughtful engraved message.",creation:{...make("fresh"),name:"Little Joys",concentration:"edp",packaging:"signature",engraving:"Thank You"},family:"fresh"},
  ] as const;
  return (
    <>
    <Dialog open={discoveryOpen} onOpenChange={setDiscoveryOpen}>
    <div>
      {/* Hero */}
      <section className="relative isolate flex min-h-[calc(82svh-4rem)] items-end overflow-hidden md:min-h-[calc(82svh-5rem)] md:items-center">
        <img
          src={heroImg}
          alt="SCENTIFY signature perfume bottle on travertine in warm sunlight"
          width={1600}
          height={1104}
          className="absolute inset-0 h-full w-full animate-slow-zoom object-cover object-[72%_center]"
        />
        <div className="absolute inset-0 bg-veil" />
        <div className="container-luxe relative pb-14 pt-20 md:py-12">
          <div className="max-w-xl animate-fade-up">
            <p className="eyebrow">Maison de parfum personnalisé</p>
            <h1 className="mt-5 text-5xl leading-[0.98] sm:text-6xl md:text-7xl">
              Your Scent.
              <br />
              <em className="text-gold-gradient">Your Story.</em>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
              A perfume composed around who you are — your personality, your moods, the moments you want to remember.
            </p>
            <p className="mt-5 inline-block border border-gold/50 bg-background/80 px-4 py-2 text-sm">Bespoke fragrances from ₹1,990 · Complimentary signature engraving</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild variant="gold" size="xl">
                <Link to="/studio">
                  Create My Perfume <ArrowRight />
                </Link>
              </Button>
              <DialogTrigger asChild><Button variant="outlineLuxe" size="xl">Explore Discovery Set</Button></DialogTrigger>
              <Button variant="outlineLuxe" size="xl" onClick={()=>setGiftsOpen(true)}>Explore Gift Sets</Button>
            </div>
          </div>
        </div>
      </section>

      <CustomerStory />

      {/* Ribbon */}
      <div className="border-y border-border bg-secondary/60">
        <div className="container-luxe flex flex-wrap justify-center gap-x-10 gap-y-2 py-4 text-[0.66rem] uppercase tracking-[0.26em] text-muted-foreground">
          <span>Hand-blended to order</span>
          <span className="hidden md:inline">·</span>
          <button type="button" onClick={()=>setDiscoveryOpen(true)} className="uppercase tracking-[0.26em] hover:underline">Discovery Set · Redeem its full value</button>
          <span className="hidden md:inline">·</span>
          <span>Complimentary engraving & standard packaging</span>
          <span className="hidden md:inline">·</span>
          <span>Complimentary standard delivery from ₹3,990</span>
        </div>
      </div>

      <section className="container-luxe grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2">
        <div><p className="eyebrow">The art of personalisation</p><h2 className="mt-4 text-5xl md:text-6xl">One bottle. <em>Endless possibilities.</em></h2><p className="mt-4 max-w-md text-muted-foreground">Choose a fragrance family and watch your signature bottle change with the selected notes.</p>
        <div className="mt-6 flex flex-wrap gap-2">{FAMILIES.map(f=><button type="button" key={f.id} aria-pressed={family===f.id} onClick={()=>setFamily(f.id)} className={family===f.id?"border border-gold bg-champagne-gradient px-4 py-2 text-sm":"border border-border px-4 py-2 text-sm hover:border-gold"}>{f.name}</button>)}</div>
        <p className="mt-5 text-lg font-display">{chosen.tagline}</p><p className="mt-2 text-sm text-muted-foreground">{chosen.mood}</p><Button variant="gold" className="mt-6" size="xl" onClick={()=>openStudio(family)}>Make it mine <ArrowRight/></Button></div>
        <div className="relative isolate overflow-hidden border border-border bg-champagne-gradient p-6 text-center"><img src={chosen.image} alt={chosen.name+" inspiration"} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-20"/><p className="eyebrow">Interactive fragrance atelier</p><div className="mx-auto w-56 animate-float sm:w-72"><PerfumeBottle creation={make(family)}/></div><h3 className="text-3xl italic">{names[family]}</h3><p className="mt-2 text-sm">{formatINR(priceCreation(make(family)).total)} · 30 ml</p></div>
      </section>
      <section className="bg-champagne-gradient py-16 md:py-24"><div className="container-luxe"><SectionTitle eyebrow="The Experience Edit" title={<>What does your day <em>smell like?</em></>} center>Explore fragrances inspired by your everyday moments.</SectionTitle><div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">{([{name:"The Everyday Edit",desc:"College & everyday confidence",id:"fresh"},{name:"The Power Edit",desc:"Meetings & professional occasions",id:"woody"},{name:"The Escape Edit",desc:"Travel & summer mornings",id:"citrus"},{name:"The Comfort Edit",desc:"Café visits & quiet weekends",id:"gourmand"},{name:"The Celebration Edit",desc:"Festivities & milestones",id:"oriental"},{name:"The Gifting Edit",desc:"Thoughtful personalised gifts",id:"floral"}] as const).map(e=><button type="button" key={e.id} onClick={()=>e.id==="floral"?setGiftsOpen(true):openStudio(e.id)} className="group overflow-hidden border border-border bg-card text-left"><div className="overflow-hidden"><img src={FAMILIES.find(f=>f.id===e.id)!.image} alt={e.desc+" fragrance inspiration"} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"/></div><div className="p-4"><h3 className="text-2xl">{e.name}</h3><p className="mt-1 text-xs text-muted-foreground">{e.desc}</p><p className="mt-3 text-xs text-gold">Explore this scent →</p></div></button>)}</div></div></section>
      {/* How it works */}
      <section className="container-luxe py-16 md:py-24">
        <SectionTitle eyebrow="The Journey" title={<>From a feeling to <em>a flacon</em></>} center>
          Four quiet steps between you and a fragrance no one else in the world will wear.
        </SectionTitle>
        <div className="mt-10 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="bg-background p-8 transition-colors hover:bg-card">
              <p className="font-display text-4xl text-gold">{s.n}</p>
              <h3 className="mt-6 text-2xl">{s.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured collections */}
      <section className="bg-champagne-gradient py-24 md:py-32">
        <div className="container-luxe grid items-center gap-8 lg:gap-14 lg:grid-cols-2">
          <div className="relative">
            <img src={trioImg} alt="Three Scentify bottle designs: Monolith, Facette and Orb" width={1200} height={1200} loading="lazy" className="aspect-[4/5] w-full object-cover shadow-luxe" />
            <div className="absolute -bottom-6 -right-2 hidden bg-background px-6 py-4 shadow-soft md:block">
              <p className="eyebrow">Three silhouettes</p>
              <p className="font-display text-xl italic">Monolith · Facette · Orb</p>
            </div>
          </div>
          <div>
            <SectionTitle eyebrow="Featured Collection" title={<>The Atelier <em>Signatures</em></>}>
              Our perfumers' favourite compositions — wear them as they are, or open one in the Studio and make it yours.
            </SectionTitle>
            <div className="mt-10 divide-y divide-border border-y border-border">
              {FEATURED.map((f) => (
                <div key={f.id} className="flex items-center gap-5 py-6">
                  <div className="w-20 shrink-0">
                    <PerfumeBottle creation={f.creation}/>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="text-2xl">{f.title}</h3>
                      <span className="text-sm text-muted-foreground">{formatINR(priceCreation(f.creation).total)}</span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{f.story}</p>
                    <p className="mt-1 text-[0.66rem] uppercase tracking-[0.18em] text-gold">
                      {[...f.creation.top, ...f.creation.heart, ...f.creation.base].map((id) => noteById(id)?.name).join(" · ")}
                    </p>
                    <div className="mt-3 flex gap-5">
                      <button
                        className="text-[0.68rem] uppercase tracking-[0.2em] underline-offset-4 hover:underline"
                        onClick={() => {
                          actions.setDraft(f.creation);
                          navigate({ to: "/studio" });
                        }}
                      >
                        Personalise
                      </button>
                      <button
                        className="text-[0.68rem] uppercase tracking-[0.2em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                        onClick={() => {
                          actions.addToCart(f.creation);
                          toast.success(`${f.title} added to your cart`);
                        }}
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Families */}
      <section className="container-luxe py-24 md:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionTitle eyebrow="Fragrance Families" title={<>Six worlds of <em>scent</em></>} />
          <Button asChild variant="outlineLuxe" size="lg">
            <Link to="/discover">Discover all</Link>
          </Button>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {FAMILIES.map((f) => (
            <Link key={f.id} to="/discover" className="group relative block aspect-[3/4] overflow-hidden">
              <img src={f.image} alt={`${f.name} fragrance ingredients`} width={912} height={1104} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/70 to-transparent p-4 pt-16">
                <p className="font-display text-2xl text-espresso-foreground">{f.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-luxe pb-16 md:pb-24"><details className="border border-border p-5"><summary className="cursor-pointer font-display text-2xl">Explore the ingredient library</summary><SectionTitle eyebrow="The Ingredient Library" title={<>Meet the <em>notes</em></>}>Explore the character of each ingredient before you blend.</SectionTitle><div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{NOTES.map(n=><div key={n.id} className="border border-border bg-card p-4"><div className="mb-3 h-2 rounded-full" style={{background:"var("+n.colorVar+")"}}/><p className="eyebrow">{n.tier} note</p><h3 className="mt-2 text-xl">{n.name}</h3><p className="mt-2 text-xs text-muted-foreground">{n.description}</p><p className="mt-3 text-xs">{n.price?"+"+formatINR(n.price)+" at 50 ml":"Included"}</p></div>)}</div></details></section>
      {/* Packaging */}
      <section className="container-luxe grid items-center gap-14 pb-24 md:pb-32 lg:grid-cols-2">
        <div className="order-2 lg:order-1">
          <SectionTitle eyebrow="The Finishing Touch" title={<>Engraved, wrapped, <em>yours</em></>}>
            Choose your bottle, cap and keepsake packaging, then add a name, a date or a few words — engraved by hand
            in our atelier.
          </SectionTitle>
          <Button asChild variant="luxe" size="xl" className="mt-10">
            <Link to="/studio">Enter the Perfume Studio</Link>
          </Button>
        </div>
        <img src={packagingImg} alt="Ivory linen gift box and walnut heirloom case" width={1200} height={1200} loading="lazy" className="order-1 aspect-square w-full object-cover shadow-luxe lg:order-2" />
      </section>

      <section className="container-luxe pb-16 md:pb-24"><div className="border border-gold/40 bg-champagne-gradient p-8 text-center"><p className="eyebrow">Discover something unexpected</p><h2 className="mt-3 text-4xl">Surprise me.</h2><p className="mt-3 text-sm text-muted-foreground">Let our atelier pick a coordinated fragrance for you.</p><Button variant="gold" className="mt-5" onClick={()=>openStudio(FAMILIES[Math.floor(Math.random()*FAMILIES.length)]!.id)}>Reveal my fragrance <Sparkles/></Button></div><div className="mx-auto mt-12 max-w-3xl"><h2 className="mb-5 text-3xl">A few things to know</h2>{[["Can I personalise my bottle?","Yes. Choose the shape, glass finish, cap, label, font and engraving in the Studio."],["What is complimentary?","Signature engraving, classic bottle and essential protective packaging are included. Premium finishes and gift cases are available as upgrades."],["Can I smell the fragrance online?","Our descriptions and visual associations help you explore the notes, but cannot replace a physical sample."],["Can I save my creation?","Yes. Save your formula in the Studio or download a fragrance passport from the final preview." ]].map(([q,a])=><details key={q} className="border-t border-border py-4"><summary className="cursor-pointer font-display text-xl">{q}</summary><p className="mt-2 text-sm text-muted-foreground">{a}</p></details>)}</div></section>
      {/* Story */}
      <section className="relative overflow-hidden">
        <img src={atelierImg} alt="A perfumer blending essences in the Scentify atelier" width={1408} height={1008} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-espresso/60" />
        <div className="container-luxe relative py-28 text-center text-espresso-foreground md:py-40">
          <p className="eyebrow text-gold-soft">Our Story</p>
          <h2 className="mx-auto mt-6 max-w-3xl text-4xl leading-tight md:text-6xl">
            "A perfume should feel like a memory you haven't made yet."
          </h2>
          <Button asChild variant="gold" size="xl" className="mt-10">
            <Link to="/story">Read our story</Link>
          </Button>
        </div>
      </section>
    </div>
    <DialogContent className="max-h-[90dvh] w-[95vw] max-w-5xl overflow-y-auto p-5 md:p-8">
      <DialogTitle className="pr-8 font-display text-3xl md:text-4xl">The Discovery Set</DialogTitle>
      <DialogDescription>Explore four miniature fragrances before choosing your signature scent.</DialogDescription>
      <section className="grid items-center gap-6 pt-2 md:grid-cols-2">
        <figure className="overflow-hidden border border-border bg-card shadow-soft"><DiscoveryProductPhoto/><figcaption className="px-5 py-4 text-center"><p className="eyebrow">The discovery collection · 4 × 5 ml</p><p className="mt-2 font-display text-2xl italic">Four fragrances. One signature waiting.</p></figcaption></figure>
        <div><p className="eyebrow">Discover before you commit</p><p className="mt-4 font-display text-3xl italic">Four fragrances. One signature.</p><p className="mt-4 text-muted-foreground">Experience four 5 ml miniature Eau de Parfum sprays: Ivory Bloom, Ocean Mist, Silent Woods and Sunlit Citrus. Find your favourite before creating your signature bottle.</p><p className="mt-5 font-display text-4xl">{formatINR(DISCOVERY_PRICE)} <span className="text-sm text-muted-foreground">· 20 ml total</span></p><div className="mt-5 border border-gold/40 bg-card p-4"><p className="font-display text-xl">Your discovery becomes your credit.</p><p className="mt-2 text-sm">Receive a coupon for the entire set price after checkout. Redeem it once on a future 30, 50 or 100 ml perfume. One coupon per order; delivery excluded.</p></div></div>
      </section>
      <section className="mt-8 pb-4">
        <p className="eyebrow">Inside your discovery collection</p><h2 className="mt-3 text-4xl">Four distinct <em>signatures.</em></h2><p className="mt-3 max-w-xl text-sm text-muted-foreground">Four 5 ml Eau de Parfum sprays, 20 ml in total. Explore each composition before selecting your favourite.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{(["floral","fresh","woody","citrus"] as const).map(id=>{const f=FAMILIES.find(x=>x.id===id)!;return <article key={id} className="overflow-hidden border border-border bg-card"><img src={f.image} alt={f.name+" ingredient inspiration"} className="aspect-[4/3] w-full object-cover" loading="lazy"/><div className="p-5"><p className="eyebrow">{f.name} · 5 ml EDP</p><h3 className="mt-2 text-2xl">{names[id]}</h3><p className="mt-2 text-xs text-muted-foreground">{f.tagline}</p><details open className="mt-4 border-t border-border pt-3"><summary className="cursor-pointer text-sm">Explore the notes</summary><p className="mt-3 text-sm">{f.description}</p>{(["top","heart","base"] as const).map(t=><p key={t} className="mt-2 text-xs"><strong className="capitalize">{t}: </strong>{f.recipe[t].map(n=>noteById(n)?.name).join(" · ")}</p>)}<p className="mt-3 text-xs text-muted-foreground">Ideal for {f.mood.toLowerCase()}.</p></details><button type="button" className="mt-4 text-xs underline underline-offset-4" onClick={()=>{setDiscoveryOpen(false);actions.setDraft({...make(id),concentration:"edp"});navigate({to:"/studio"});}}>Personalise this scent →</button></div></article>;})}</div>
        <div className="mt-10 grid gap-6 border border-border bg-card p-6 md:grid-cols-2 md:p-8"><div><p className="eyebrow">Your scent trial</p><h3 className="mt-3 text-3xl">How to discover your favourite</h3><ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted-foreground"><li>Try one fragrance on clean skin.</li><li>Notice the opening notes, then let the fragrance settle.</li><li>Wear each sample on a different day to compare.</li><li>Choose your favourite or personalise it in the Studio.</li></ol></div><div className="border-t border-border pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0"><p className="eyebrow">What's included</p><h3 className="mt-3 text-3xl">4 × 5 ml Eau de Parfum</h3><p className="mt-3 text-sm text-muted-foreground">Four distinct scents, 20 ml in total. Receive a coupon for the full set price after checkout, redeemable once on a future 30, 50 or 100 ml perfume. Delivery excluded.</p><p className="mt-5 font-display text-4xl">{formatINR(DISCOVERY_PRICE)}</p><Button variant="gold" size="xl" className="mt-5" onClick={()=>{setDiscoveryOpen(false);actions.addToCart(DISCOVERY_CREATION);toast.success("Discovery Set added to your cart");navigate({to:"/cart"});}}>Add Discovery Set to Cart <ArrowRight/></Button></div></div>
        <p className="mt-4 text-xs text-muted-foreground">Ingredient imagery illustrates the fragrance character; the Discovery Set photograph illustrates the proposed product presentation.</p>
      </section>
    </DialogContent>
    </Dialog>
    <Dialog open={giftsOpen} onOpenChange={open=>{setGiftsOpen(open);setSelectedGift(null);}}>
      <DialogContent className="max-h-[90dvh] w-[95vw] max-w-5xl overflow-y-auto p-5 md:p-8">
        <DialogTitle className="pr-8 font-display text-4xl">{selectedGift??"The Gift Atelier"}</DialogTitle>
        <DialogDescription>{selectedGift?"Explore the fragrance, ingredients and gift packaging before choosing to purchase.":"Choose a gift to explore its fragrance and personalisation options."}</DialogDescription>
        {selectedGift===null?<><img src={packagingImg} alt="Scentify linen gift box and wooden keepsake case" className="max-h-52 w-full object-cover" loading="eager"/>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {giftSets.map(g=><button type="button" key={g.title} onClick={()=>setSelectedGift(g.title)} className="overflow-hidden border border-border bg-card text-left transition-colors hover:border-gold focus-visible:outline-2 focus-visible:outline-gold">
            <div className="relative isolate flex h-48 items-center justify-center overflow-hidden bg-champagne-gradient"><img src={FAMILIES.find(f=>f.id===g.family)!.image} alt={g.occasion+" fragrance inspiration"} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25" loading="lazy"/><div className="w-28"><PerfumeBottle creation={g.creation}/></div></div>
            <div className="p-4"><p className="eyebrow">{g.occasion}</p><h3 className="mt-2 text-2xl">{g.title}</h3><p className="mt-2 text-sm">{formatINR(priceCreation(g.creation).total)}</p><span className="mt-4 block text-sm font-medium underline underline-offset-4">View gift details →</span></div>
          </button>)}
        </div></>:<><button type="button" className="justify-self-start text-sm underline underline-offset-4" onClick={()=>setSelectedGift(null)}>← Back to all gift sets</button>
        {giftSets.filter(g=>g.title===selectedGift).map(g=><article key={g.title} className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4"><div className="relative isolate flex min-h-72 items-center justify-center overflow-hidden bg-champagne-gradient"><img src={FAMILIES.find(f=>f.id===g.family)!.image} alt={g.occasion+" inspiration"} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-25"/><div className="w-44"><PerfumeBottle creation={g.creation}/></div></div><img src={packagingImg} alt="Gift packaging options" className="max-h-48 w-full object-cover"/></div>
          <div><p className="eyebrow">{g.occasion}</p><h3 className="mt-2 text-3xl">{g.title}</h3><p className="mt-2 text-sm text-muted-foreground">{g.description}</p>
              <div className="mt-4 border-y border-border py-3">
                <p className="eyebrow">Fragrance notes · {FAMILIES.find(f=>f.id===g.family)?.name}</p>
                <dl className="mt-3 space-y-2 text-xs">
                  {([{tier:"top",label:"Top notes",hint:"First impression"},{tier:"heart",label:"Heart notes",hint:"Character of the fragrance"},{tier:"base",label:"Base notes",hint:"Lingering scent"}] as const).map(n=><div key={n.tier}><dt className="font-medium text-foreground">{n.label} <span className="font-normal text-muted-foreground">· {n.hint}</span></dt><dd className="mt-1 text-muted-foreground">{g.creation[n.tier].map(id=>noteById(id)?.name??id).join(" · ")}</dd></div>)}
                </dl>
                <details className="mt-3 text-xs"><summary className="cursor-pointer text-foreground underline underline-offset-4">Explore ingredient details</summary><p className="mt-2 text-muted-foreground">{FAMILIES.find(f=>f.id===g.family)?.description}</p>{[...new Set([...g.creation.top,...g.creation.heart,...g.creation.base])].map(id=>{const note=noteById(id);return note?<p key={id} className="mt-2 text-muted-foreground"><strong className="text-foreground">{note.name}:</strong> {note.description}</p>:null;})}</details>
              </div><p className="mt-3 text-xs">{g.creation.size} ml EDP · {g.creation.packaging==="heirloom"?"Walnut case":"Signature box"}</p><p className="mt-3 font-display text-2xl">{formatINR(priceCreation(g.creation).total)}</p>
            <div className="mt-4 flex flex-col gap-2"><Button variant="gold" onClick={()=>{setSelectedGift(null);setGiftsOpen(false);actions.setDraft({...g.creation});navigate({to:"/studio"});}}>Personalise gift <ArrowRight/></Button><Button variant="outlineLuxe" onClick={()=>{actions.addToCart({...g.creation});toast.success(g.title+" added to your cart");setSelectedGift(null);setGiftsOpen(false);navigate({to:"/cart"});}}>Add gift to cart</Button></div>
          </div></article>)}</>}
        <p className="text-xs text-muted-foreground">Prices reflect the selected fragrance, bottle and packaging. Delivery is calculated at checkout.</p>
      </DialogContent>
    </Dialog>
    </>
  );
}
