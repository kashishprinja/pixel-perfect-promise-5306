import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Insights } from "@/components/scentify/Insights";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { CreationSummary } from "@/components/scentify/CreationSummary";
import { DEFAULT_CREATION, formatINR, priceCreation } from "@/lib/creation";
import { FAMILIES, type FamilyId } from "@/lib/catalog";
import { QUIZ, profileTitle } from "@/lib/quiz";
import { actions, useHydrated, useScentify } from "@/lib/store";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account — SCENTIFY" },
      { name: "description", content: "Your fragrance profile, saved creations and order history." },
      { property: "og:title", content: "My Account — SCENTIFY" },
      { property: "og:description", content: "Your fragrance profile, saved creations and order history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Account,
});

const journalScents = [{id:"floral",name:"Ivory Bloom"},{id:"fresh",name:"Ocean Mist"},{id:"woody",name:"Silent Woods"},{id:"citrus",name:"Sunlit Citrus"}] as const;
type JournalEntry = {rating:number;freshness:number;sweetness:number;longevity:number;occasion:string;comments:string};
const blankEntry:JournalEntry={rating:3,freshness:3,sweetness:3,longevity:3,occasion:"Everyday",comments:""};
function ScentJournal(){
  const navigate=useNavigate();
  const [selected,setSelected]=useState<FamilyId>("floral");
  const [entries,setEntries]=useState<Partial<Record<FamilyId,JournalEntry>>>({});
  const [ready,setReady]=useState(false);
  useEffect(()=>{try{const raw=localStorage.getItem("scentify-journal-v1");if(raw)setEntries(JSON.parse(raw));}catch{}setReady(true);},[]);
  const entry=entries[selected]??blankEntry;
  const change=(patch:Partial<JournalEntry>)=>{const next={...entries,[selected]:{...entry,...patch}};setEntries(next);try{localStorage.setItem("scentify-journal-v1",JSON.stringify(next));}catch{}};
  const ranked=journalScents.filter(s=>entries[s.id]).sort((a,b)=>(entries[b.id]?.rating??0)-(entries[a.id]?.rating??0));
  const best=ranked[0];
  return <section id="journal" className="mt-16 scroll-mt-24 border-t border-border pt-10"><p className="eyebrow">Your discovery ritual</p><h2 className="mt-2 text-3xl">My Scent Journal</h2><p className="mt-2 text-sm text-muted-foreground">After wearing a sample, record how it feels on your skin. Your notes stay on this device.</p><div className="mt-6 grid gap-6 lg:grid-cols-2"><div className="border border-border bg-card p-5"><label className="block text-sm">Fragrance tried<select className="mt-2 block w-full border border-border bg-background p-3" value={selected} onChange={e=>setSelected(e.target.value as FamilyId)}>{journalScents.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label><fieldset disabled={!ready} className="mt-4 space-y-4">{(["rating","freshness","sweetness","longevity"] as const).map(k=><label key={k} className="block text-sm"><span className="flex justify-between"><span className="capitalize">{k==="rating"?"Overall enjoyment":k}</span><span>{entry[k]}/5</span></span><input className="mt-2 w-full accent-gold" type="range" min="1" max="5" value={entry[k]} onChange={e=>change({[k]:Number(e.target.value)})}/></label>)}<label className="block text-sm">Preferred occasion<select className="mt-2 block w-full border border-border bg-background p-3" value={entry.occasion} onChange={e=>change({occasion:e.target.value})}>{["Everyday","Work","Travel","Celebration","Weekend"].map(o=><option key={o}>{o}</option>)}</select></label><label className="block text-sm">Personal impressions<textarea className="mt-2 w-full border border-border bg-background p-3" maxLength={300} value={entry.comments} onChange={e=>change({comments:e.target.value})}/></label><Button type="button" variant="outlineLuxe" onClick={()=>{change({});toast.success("Fragrance impressions saved");}}>Save impressions</Button></fieldset></div><div className="border border-gold/40 bg-champagne-gradient p-6"><p className="eyebrow">Your fragrance direction</p>{best?<><h3 className="mt-3 text-3xl italic">{best.name}</h3><p className="mt-3 text-sm">Your highest-rated recorded sample is {best.name} ({entries[best.id]?.rating}/5). Start with its fragrance recipe and refine it in the Studio.</p><Button variant="gold" className="mt-5" onClick={()=>{const f=FAMILIES.find(x=>x.id===best.id)!;actions.setDraft({...DEFAULT_CREATION,...f.recipe,name:best.name});navigate({to:"/studio"});}}>Create my favourite</Button></>:<p className="mt-3 text-sm">Rate a sample to discover your preferred direction.</p>}<div className="mt-6 space-y-2">{ranked.map(s=><p key={s.id} className="flex justify-between text-sm"><span>{s.name}</span><span>{entries[s.id]?.rating}/5</span></p>)}</div></div></div></section>;
}

function Account() {
  const { profile, quiz, library, orders } = useScentify();
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [showInsights,setShowInsights]=useState(false);
  useEffect(()=>{if(window.location.hash==="#business-insights")setShowInsights(true);},[]);
  const [wardrobe,setWardrobe]=useState<Record<string,string>>({});
  const [wardrobeFilter,setWardrobeFilter]=useState("All");
  useEffect(()=>{try{const saved=localStorage.getItem("scentify-wardrobe-v1");if(saved)setWardrobe(JSON.parse(saved));}catch{}},[]);
  const tagScent=(id:string,tag:string)=>{const next={...wardrobe,[id]:tag};setWardrobe(next);try{localStorage.setItem("scentify-wardrobe-v1",JSON.stringify(next));}catch{}};
  const wardrobeTags=["Everyday","Work","Travel","Celebration","Weekend","Gift"];

  if (!hydrated) return <div className="min-h-[70vh]" />;

  return (
    <div className="container-luxe pt-12 md:pt-16">
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="eyebrow">Account</p><a href="#business-insights" className="border border-border px-4 py-2 text-xs uppercase tracking-widest hover:border-gold" onClick={()=>setShowInsights(true)}>Business insights ↗</a></div>
      <h1 className="mt-4 text-5xl md:text-6xl">
        {profile ? (
          <>
            Welcome back, <em>{profile.name.split(" ")[0]}</em>
          </>
        ) : (
          <>
            Your <em>atelier</em>
          </>
        )}
      </h1>

      {!profile ? (
        <form
          className="mt-10 max-w-xl border border-border bg-card p-6 md:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
              toast.error("Please enter your name and a valid email.");
              return;
            }
            actions.setProfile({ name: name.trim(), email: email.trim() });
            toast.success("Your profile is saved on this device");
          }}
        >
          <p className="font-display text-2xl">Create your profile</p>
          <p className="mt-1 text-sm text-muted-foreground">We'll pre-fill checkout and keep your creations together on this device.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-none bg-background" />
            <Input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-none bg-background" />
          </div>
          <Button type="submit" variant="luxe" size="lg" className="mt-6">
            Save profile
          </Button>
        </form>
      ) : (
        <div className="mt-4 flex items-center gap-6 text-sm text-muted-foreground">
          <span>{profile.email}</span>
          <button className="underline underline-offset-4 hover:text-foreground" onClick={() => actions.setProfile(null)}>
            Sign out
          </button>
        </div>
      )}

      {/* Profile */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-3xl">Fragrance profile</h2>
        {quiz.completed ? (
          <div className="mt-6 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="font-display text-4xl italic text-gold">{profileTitle(quiz.answers)}</p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                {QUIZ.map((q) => (
                  <span key={q.key}>
                    {q.eyebrow}: <span className="text-foreground">{q.options.find((o) => o.value === quiz.answers[q.key])?.label}</span>
                  </span>
                ))}
              </div>
            </div>
            <Button asChild variant="outlineLuxe" size="lg">
              <Link to="/quiz" onClick={() => actions.resetQuiz()}>Retake quiz</Link>
            </Button>
          </div>
        ) : (
          <p className="mt-4 text-muted-foreground">
            You haven't taken the quiz yet.{" "}
            <Link to="/quiz" className="text-foreground underline underline-offset-4">Discover your profile</Link>
          </p>
        )}
      </section>

      <section id="business-insights" className="mt-12 scroll-mt-24 border-t border-border pt-6"><Button type="button" variant="outlineLuxe" onClick={()=>setShowInsights(v=>!v)}>{showInsights?"Hide business insights":"Open business insights"}</Button>{showInsights&&<Insights/>}</section>
      <ScentJournal />
      {/* Library */}
      <section className="mt-16 border-t border-border pt-10">
        <p className="eyebrow">Your personal collection</p><h2 className="mt-2 text-3xl">My Fragrance Wardrobe</h2><p className="mt-2 text-sm text-muted-foreground">Curate a signature fragrance for each part of your life. Saved formulas can be refined or ordered again.</p><div className="mt-4 flex flex-wrap gap-2">{["All",...wardrobeTags].map(tag=><button key={tag} type="button" aria-pressed={wardrobeFilter===tag} onClick={()=>setWardrobeFilter(tag)} className={wardrobeFilter===tag?"border border-gold bg-champagne-gradient px-3 py-2 text-xs":"border border-border px-3 py-2 text-xs"}>{tag}</button>)}</div>
        {library.length === 0 ? (
          <p className="mt-4 text-muted-foreground">
            Save perfumes from the <Link to="/studio" className="text-foreground underline underline-offset-4">Studio</Link> to find them here.
          </p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {library.filter(s=>wardrobeFilter==="All"||(wardrobe[s.id]??"Everyday")===wardrobeFilter).map((s) => (
              <div key={s.id} className="flex gap-4 border border-border bg-card p-5">
                <div className="w-16 shrink-0">
                  <PerfumeBottle creation={s.creation} showLabel={false} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-2xl italic">{s.creation.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatINR(priceCreation(s.creation).total)} · {format(new Date(s.savedAt), "d MMM yyyy")}
                  </p>
                  <label className="mt-3 block text-xs text-muted-foreground">Wear for<select className="mt-1 block w-full border border-border bg-background p-2 text-foreground" value={wardrobe[s.id]??"Everyday"} onChange={e=>tagScent(s.id,e.target.value)}>{wardrobeTags.map(tag=><option key={tag}>{tag}</option>)}</select></label><div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.64rem] uppercase tracking-[0.16em]">
                    <button
                      className="hover:text-gold"
                      onClick={() => {
                        actions.setDraft(s.creation);
                        navigate({ to: "/studio" });
                      }}
                    >
                      Open
                    </button>
                    <button
                      className="hover:text-gold"
                      onClick={() => {
                        actions.addToCart(s.creation);
                        toast.success(`${s.creation.name} added to your cart`);
                      }}
                    >
                      Add to cart
                    </button>
                    <button className="text-muted-foreground hover:text-destructive" onClick={() => actions.removeFromLibrary(s.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {library.length>0&&wardrobeFilter!=="All"&&!library.some(s=>(wardrobe[s.id]??"Everyday")===wardrobeFilter)&&<p className="mt-4 text-sm text-muted-foreground">No saved fragrance for this occasion yet.</p>}
      {/* Orders */}
      <section className="mt-16 border-t border-border pt-10">
        <h2 className="text-3xl">Order history</h2>
        {orders.length === 0 ? (
          <p className="mt-4 text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="mt-6 space-y-6">
            {orders.map((o) => (
              <details key={o.id} className="group border border-border bg-card p-5">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
                  <span>
                    <span className="font-display text-xl">{o.id}</span>
                    <span className="ml-3 text-xs text-muted-foreground">{format(new Date(o.createdAt), "d MMM yyyy")}</span>
                  </span>
                  <span className="text-sm">
                    {o.lines.reduce((n, l) => n + l.qty, 0)} items · <span className="font-display text-xl">{formatINR(o.total)}</span>
                  </span>
                </summary>
                <div className="mt-5 space-y-6">
                  {o.lines.map((l, i) => (
                    <div key={i}>
                      <p className="mb-2 font-display text-lg italic">
                        {l.creation.name} <span className="text-sm not-italic text-muted-foreground">× {l.qty}</span>
                      </p>
                      <CreationSummary creation={l.creation} />
                    </div>
                  ))}
                  <Button
                    variant="outlineLuxe"
                    size="sm"
                    onClick={() => {
                      o.lines.forEach((l) => actions.addToCart(l.creation, l.qty));
                      toast.success("Order added to your cart");
                    }}
                  >
                    Reorder
                  </Button>
                </div>
              </details>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
