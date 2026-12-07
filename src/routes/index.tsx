import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { ArrowRight, Sparkles, Camera } from "lucide-react";
import { toast } from "sonner";
import heroImg from "@/assets/hero-perfume.jpg";
import trioImg from "@/assets/collection-trio.jpg";
import packagingImg from "@/assets/packaging.jpg";
import atelierImg from "@/assets/story-atelier.jpg";
import { Button } from "@/components/ui/button";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { SectionTitle } from "@/components/scentify/OptionCard";
import { FAMILIES, NOTES, noteById, type FamilyId } from "@/lib/catalog";
import { FEATURED } from "@/lib/collections";
import { DEFAULT_CREATION, formatINR, priceCreation } from "@/lib/creation";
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

function Home() {
  const navigate = useNavigate();
  const [family,setFamily]=useState<FamilyId>("floral");
  const [photo,setPhoto]=useState("");
  const [palette,setPalette]=useState<string[]>([]);
  const [photoFamily,setPhotoFamily]=useState<FamilyId|null>(null);
  const [photoError,setPhotoError]=useState("");
  const [busy,setBusy]=useState(false);
  const photoRun=useRef(0);
  const names: Record<FamilyId,string>={floral:"Ivory Bloom",citrus:"Sunlit Citrus",woody:"Silent Woods",fresh:"Ocean Mist",oriental:"Golden Hour",gourmand:"Vanilla Cloud"};
  const chosen=FAMILIES.find(f=>f.id===family)!;
  const make=(id:FamilyId)=>({...DEFAULT_CREATION,...FAMILIES.find(f=>f.id===id)!.recipe,name:names[id],size:30 as const,concentration:"edt" as const});
  const openStudio=(id:FamilyId)=>{actions.setDraft(make(id));navigate({to:"/studio"});};
  const readPhoto=async(file:Blob)=>{
    const run=++photoRun.current;
    setPhotoError("");setPhoto("");setPalette([]);setPhotoFamily(null);setBusy(true);
    if(!file.type.startsWith("image/")||file.size>10*1024*1024){setPhotoError("Choose an image under 10 MB.");setBusy(false);return;}
    try {
      const bitmap=await createImageBitmap(file);
      const canvas=document.createElement("canvas");canvas.width=80;canvas.height=80;
      const ctx=canvas.getContext("2d");if(!ctx){bitmap.close();throw Error("Canvas unavailable");}
      ctx.drawImage(bitmap,0,0,80,80);bitmap.close();
      const data=ctx.getImageData(0,0,80,80).data;
      const counts:Record<string,number>={};const votes:Record<FamilyId,number>={floral:0,citrus:0,woody:0,fresh:0,oriental:0,gourmand:0};
      for(let i=0;i<data.length;i+=4){if(data[i+3]<100)continue;const red=data[i],green=data[i+1],blue=data[i+2];const max=Math.max(red,green,blue),min=Math.min(red,green,blue);const key=[red,green,blue].map(v=>Math.min(255,Math.round(v/48)*48).toString(16).padStart(2,"0")).join("");counts[key]=(counts[key]??0)+1;
      const f:FamilyId=max-min<25?(max<100?"woody":"fresh"):blue>red&&blue>green?"fresh":green>red&&green>blue?"woody":red>green&&blue>green*.95?"floral":red>green&&green>blue*1.4?(max>180?"citrus":"oriental"):"gourmand";votes[f]++;}
      const ranked=(Object.keys(votes) as FamilyId[]).sort((a,b)=>votes[b]-votes[a]);
      if(run!==photoRun.current)return;
      setPalette(Object.keys(counts).sort((a,b)=>counts[b]-counts[a]).slice(0,5).map(x=>"#"+x));setPhotoFamily(ranked[0]??"fresh");setPhoto(canvas.toDataURL("image/png"));
    }catch{if(run===photoRun.current)setPhotoError("We couldn't read that image. Try a JPG or PNG.");}finally{if(run===photoRun.current)setBusy(false);}
  };

  const tryPhoto=async(url:string)=>{try{const response=await fetch(url);if(!response.ok)throw Error("Image unavailable");await readPhoto(await response.blob());}catch{setPhotoError("Could not open the inspiration image. Please upload a JPG or PNG.");}};
  return (
    <div>
      {/* Hero */}
      <section className="relative -mt-16 flex min-h-[92svh] items-end overflow-hidden md:-mt-20 md:items-center">
        <img
          src={heroImg}
          alt="SCENTIFY signature perfume bottle on travertine in warm sunlight"
          width={1600}
          height={1104}
          className="absolute inset-0 h-full w-full animate-slow-zoom object-cover object-[72%_center]"
        />
        <div className="absolute inset-0 bg-veil" />
        <div className="container-luxe relative pb-14 pt-32 md:py-0">
          <div className="max-w-xl animate-fade-up">
            <p className="eyebrow">Maison de parfum personnalisé</p>
            <h1 className="mt-5 text-6xl leading-[0.95] md:text-8xl">
              Your Scent.
              <br />
              <em className="text-gold-gradient">Your Story.</em>
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-muted-foreground md:text-lg">
              A perfume composed around who you are — your personality, your moods, the moments you want to remember.
            </p>
            <p className="mt-5 inline-block border border-gold/50 bg-background/80 px-4 py-2 text-sm">Bespoke fragrances from ₹1,990 · Complimentary signature engraving</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="gold" size="xl">
                <Link to="/quiz">
                  Find My Signature Scent <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outlineLuxe" size="xl">
                <Link to="/studio">Create My Perfume</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Ribbon */}
      <div className="border-y border-border bg-secondary/60">
        <div className="container-luxe flex flex-wrap justify-center gap-x-10 gap-y-2 py-4 text-[0.66rem] uppercase tracking-[0.26em] text-muted-foreground">
          <span>Hand-blended to order</span>
          <span className="hidden md:inline">·</span>
          <span>13 rare ingredients</span>
          <span className="hidden md:inline">·</span>
          <span>Complimentary engraving & standard packaging</span>
          <span className="hidden md:inline">·</span>
          <span>Complimentary standard delivery from ₹3,990</span>
        </div>
      </div>

      <section className="container-luxe grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2">
        <div><p className="eyebrow">The art of personalisation</p><h2 className="mt-4 text-5xl md:text-6xl">One bottle. <em>Endless possibilities.</em></h2><p className="mt-4 max-w-md text-muted-foreground">Choose a fragrance family and watch your signature bottle transform before your eyes.</p>
        <div className="mt-6 flex flex-wrap gap-2">{FAMILIES.map(f=><button type="button" key={f.id} aria-pressed={family===f.id} onClick={()=>setFamily(f.id)} className={family===f.id?"border border-gold bg-champagne-gradient px-4 py-2 text-sm":"border border-border px-4 py-2 text-sm hover:border-gold"}>{f.name}</button>)}</div>
        <p className="mt-5 text-lg font-display">{chosen.tagline}</p><p className="mt-2 text-sm text-muted-foreground">{chosen.mood}</p><Button variant="gold" className="mt-6" size="xl" onClick={()=>openStudio(family)}>Make it mine <ArrowRight/></Button></div>
        <div className="relative isolate overflow-hidden border border-border bg-champagne-gradient p-6 text-center"><img src={chosen.image} alt={chosen.name+" inspiration"} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-20"/><p className="eyebrow">Interactive fragrance atelier</p><div className="mx-auto w-56 animate-float sm:w-72"><PerfumeBottle creation={make(family)}/></div><h3 className="text-3xl italic">{names[family]}</h3><p className="mt-2 text-sm">{formatINR(priceCreation(make(family)).total)} · 30 ml</p></div>
      </section>
      <section className="bg-champagne-gradient py-16 md:py-24"><div className="container-luxe"><SectionTitle eyebrow="The Experience Edit" title={<>What does your day <em>smell like?</em></>} center>Explore fragrances inspired by your everyday moments.</SectionTitle><div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-3">{([{name:"The Everyday Edit",desc:"College & everyday confidence",id:"fresh"},{name:"The Power Edit",desc:"Meetings & professional occasions",id:"woody"},{name:"The Escape Edit",desc:"Travel & summer mornings",id:"citrus"},{name:"The Comfort Edit",desc:"Café visits & quiet weekends",id:"gourmand"},{name:"The Celebration Edit",desc:"Festivities & milestones",id:"oriental"},{name:"The Gifting Edit",desc:"Thoughtful personalised gifts",id:"floral"}] as const).map(e=><button type="button" key={e.id} onClick={()=>openStudio(e.id)} className="group overflow-hidden border border-border bg-card text-left"><div className="overflow-hidden"><img src={FAMILIES.find(f=>f.id===e.id)!.image} alt={e.desc+" fragrance inspiration"} loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"/></div><div className="p-4"><h3 className="text-2xl">{e.name}</h3><p className="mt-1 text-xs text-muted-foreground">{e.desc}</p><p className="mt-3 text-xs text-gold">Explore this scent →</p></div></button>)}</div></div></section>
      <section className="container-luxe grid items-center gap-10 py-16 md:py-24 lg:grid-cols-2">
        <div><p className="eyebrow">Scentify · Memory to fragrance</p><h2 className="mt-4 text-5xl">A picture worth <em>a thousand scents.</em></h2><p className="mt-4 text-muted-foreground">Upload a favourite landscape, flower or travel memory. Our colour-matching guide suggests a fragrance family inspired by its palette.</p><p className="mt-3 text-xs text-muted-foreground">Your image is processed on this device. This is colour-based inspiration, not recognition of objects or actual smells. Try a built-in photo below or upload your own.</p><label className="mt-6 block cursor-pointer border border-dashed border-gold p-5 text-center hover:bg-card"><Camera className="mx-auto size-6"/><span className="mt-2 block">Choose your inspiration photo</span><input type="file" accept="image/*" className="mt-3 block w-full text-xs" onChange={e=>{const file=e.target.files?.[0];if(file)void readPhoto(file);}}/></label><p className="eyebrow mt-5">Try an inspiration photo</p><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{FAMILIES.filter(f=>["floral","woody","fresh","citrus"].includes(f.id)).map(f=><button type="button" disabled={busy} key={f.id} onClick={()=>void tryPhoto(f.image)} className="overflow-hidden border border-border bg-card text-left hover:border-gold"><img src={f.image} alt={f.name+" inspiration photograph"} className="aspect-square w-full object-cover"/><span className="block p-2 text-xs">{f.name} inspiration</span></button>)}</div>{busy&&<p role="status" className="mt-3 text-sm">Reading your colour palette…</p>}{photoError&&<p role="alert" className="mt-3 text-sm text-destructive">{photoError}</p>}</div>
        <div className="border border-border bg-champagne-gradient p-5">{photo&&photoFamily?<><div className="grid grid-cols-2 items-center gap-4"><img src={photo} alt="Your uploaded inspiration" className="aspect-square w-full object-cover"/><PerfumeBottle creation={make(photoFamily)}/></div><div className="mt-4 flex gap-2">{palette.map(c=><span key={c} title={c} className="h-8 flex-1 border border-border" style={{background:c}}/>)}</div><h3 className="mt-4 text-3xl">{names[photoFamily]}</h3><p className="mt-2 text-sm">{FAMILIES.find(f=>f.id===photoFamily)?.description}</p><Button className="mt-4 w-full" variant="gold" onClick={()=>openStudio(photoFamily)}>Create this fragrance <Sparkles/></Button></>:<><img src={chosen.image} alt="Fragrance inspiration example" className="aspect-[4/3] w-full object-cover"/><p className="mt-4 text-center font-display text-xl italic">Your memory. Your palette. Your fragrance.</p></>}</div>
      </section>
      {/* How it works */}
      <section className="container-luxe py-24 md:py-32">
        <SectionTitle eyebrow="The Journey" title={<>From a feeling to <em>a flacon</em></>} center>
          Four quiet steps between you and a fragrance no one else in the world will wear.
        </SectionTitle>
        <div className="mt-16 grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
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
        <div className="container-luxe grid items-center gap-14 lg:grid-cols-2">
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
                    <PerfumeBottle creation={f.creation} showLabel={false} />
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

      <section className="container-luxe pb-16 md:pb-24"><SectionTitle eyebrow="The Ingredient Library" title={<>Meet the <em>notes</em></>}>Explore the character of each ingredient before you blend.</SectionTitle><div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{NOTES.map(n=><div key={n.id} className="border border-border bg-card p-4"><div className="mb-3 h-2 rounded-full" style={{background:"var("+n.colorVar+")"}}/><p className="eyebrow">{n.tier} note</p><h3 className="mt-2 text-xl">{n.name}</h3><p className="mt-2 text-xs text-muted-foreground">{n.description}</p><p className="mt-3 text-xs">{n.price?"+"+formatINR(n.price)+" at 50 ml":"Included"}</p></div>)}</div></section>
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
  );
}
