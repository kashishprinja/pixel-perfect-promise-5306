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
  const [authMode,setAuthMode]=useState<"login"|"signup">("signup");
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
        <div className="mt-10 max-w-xl border border-border bg-card p-6 md:p-8">
          <p className="eyebrow">Your personal atelier</p>
          <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Account options">
            <button type="button" aria-pressed={authMode==="login"} onClick={()=>setAuthMode("login")} className={authMode==="login"?"border border-gold bg-champagne-gradient p-3 text-sm":"border border-border p-3 text-sm"}>Log in</button>
            <button type="button" aria-pressed={authMode==="signup"} onClick={()=>setAuthMode("signup")} className={authMode==="signup"?"border border-gold bg-champagne-gradient p-3 text-sm":"border border-border p-3 text-sm"}>Sign up</button>
          </div>
          <h2 className="mt-6 font-display text-3xl">{authMode==="signup"?"Create your Scentify profile":"Welcome back"}</h2>
          <p className="mt-2 text-sm text-muted-foreground">Save your preferences, explore your fragrance wardrobe and pre-fill checkout.</p>
          <form className="mt-6 space-y-4" onSubmit={e=>{
            e.preventDefault();
            const address=email.trim().toLowerCase();
            if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)){toast.error("Enter a valid email address.");return;}
            try{
              const raw=localStorage.getItem("scentify-local-profile-v1");
              const saved=raw?JSON.parse(raw) as {name:string;email:string}:null;
              if(authMode==="login"){
                if(!saved||saved.email.toLowerCase()!==address){toast.error("No matching local profile. Sign up on this device first.");return;}
                actions.setProfile(saved);toast.success("Local profile reopened");return;
              }
              if(name.trim().length<2){toast.error("Enter your full name.");return;}
              if(saved&&saved.email.toLowerCase()!==address){toast.error("This device already has a local profile. Log in with its email.");return;}
              const next={name:name.trim(),email:address};localStorage.setItem("scentify-local-profile-v1",JSON.stringify(next));actions.setProfile(next);toast.success("Your local Scentify profile is ready");
            }catch{toast.error("Browser storage is unavailable. Please enable local storage.");}
          }}>
            {authMode==="signup"&&<label className="block text-sm">Full name<Input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" className="mt-2 h-12 rounded-none bg-background"/></label>}
            <label className="block text-sm">Email address<Input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="mt-2 h-12 rounded-none bg-background"/></label>
            <Button type="submit" variant="gold" size="xl" className="w-full">{authMode==="signup"?"Create my profile":"Log in to local profile"}</Button>
          </form>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Prototype account: one profile per browser. No password or identity verification is used; this is not secure authentication or private account storage. Use sample details.</p>
          <Link to="/studio" className="mt-4 inline-block text-xs underline underline-offset-4">Continue shopping as a guest</Link>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-6 text-sm text-muted-foreground">
          <span>{profile.email}</span>
          <button className="underline underline-offset-4 hover:text-foreground" onClick={() => {try{localStorage.setItem("scentify-local-profile-v1",JSON.stringify(profile));}catch{}actions.setProfile(null);setAuthMode("login");setEmail(profile.email);}}>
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
