import {useEffect,useState} from "react";
import {Link} from "@tanstack/react-router";
import {Play,Pause,RotateCcw,ArrowRight} from "lucide-react";
import hero from "@/assets/hero-perfume.jpg";
import packaging from "@/assets/packaging.jpg";
import atelier from "@/assets/story-atelier.jpg";
import collection from "@/assets/collection-trio.jpg";
import {FAMILIES,noteById} from "@/lib/catalog";
import {DEFAULT_CREATION,DISCOVERY_CREATION,type Creation} from "@/lib/creation";
import {PerfumeBottle} from "./PerfumeBottle";
import {Button} from "@/components/ui/button";
import {trackInsight} from "@/lib/analytics";

const scenes=[
 {start:0,end:4,kicker:"01 / A new day",title:"Every moment is different.",caption:"From your morning routine to the moments you celebrate.",image:hero},
 {start:4,end:9,kicker:"02 / Your occasions",title:"Every moment deserves its own scent.",caption:"College. Work. Birthdays. Weddings. Travel. Celebrations.",image:collection},
 {start:9,end:13,kicker:"03 / The discovery",title:"How do you choose a scent online?",caption:"Start with familiar ingredients, moods and experiences.",image:atelier},
 {start:13,end:17,kicker:"04 / Your fragrance",title:"Discover. Imagine. Blend.",caption:"Choose your top, heart and base notes.",image:atelier},
 {start:17,end:23,kicker:"05 / Your design",title:"A bottle designed by you.",caption:"Choose the shape, glass finish, cap and personal label.",image:hero},
 {start:23,end:27,kicker:"06 / Your keepsake",title:"Make it truly yours.",caption:"Engrave your name, select a gift box or explore four miniature scents first.",image:packaging},
 {start:27,end:30,kicker:"07 / Your signature",title:"Your scent. Your story.",caption:"SCENTIFY — a fragrance as individual as you.",image:hero},
];
const occasions=[{name:"College & everyday",id:"fresh"},{name:"Work & meetings",id:"woody"},{name:"Birthdays",id:"floral"},{name:"Weddings & festivities",id:"oriental"},{name:"Travel",id:"citrus"},{name:"Quiet weekends",id:"gourmand"}];
const designs:Creation[]=[
 {...DEFAULT_CREATION,name:"My Signature",bottle:"monolith",cap:"gold",glassFinish:"clear"},
 {...DEFAULT_CREATION,name:"My Signature",bottle:"orb",cap:"rose",glassFinish:"blush",heart:["rose","jasmine"]},
 {...DEFAULT_CREATION,name:"My Signature",bottle:"facette",cap:"silver",glassFinish:"emerald",top:["lemon"],base:["sandalwood"]},
 {...DEFAULT_CREATION,name:"My Signature",bottle:"oval",cap:"walnut",glassFinish:"amber",base:["amber","vanilla"]},
 {...DEFAULT_CREATION,name:"My Signature",bottle:"tall",cap:"black",glassFinish:"smoke",engraving:"Created by me"},
];
export function CustomerStory(){
 const [time,setTime]=useState(0);
 const [playing,setPlaying]=useState(false);
 useEffect(()=>{
  if(!playing)return;
  let previous=performance.now();
  let frame=0;
  const tick=(now:number)=>{const delta=(now-previous)/1000;previous=now;setTime(t=>Math.min(30,t+delta));frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);
  return()=>cancelAnimationFrame(frame);
 },[playing]);
 useEffect(()=>{if(time>=30)setPlaying(false);},[time]);
 const scene=scenes.find(s=>time>=s.start&&time<s.end)??scenes[6]!;
 const index=scenes.indexOf(scene);
 const design=designs[Math.min(4,Math.floor(Math.max(0,time-17)/1.2))]!;
 const play=()=>{if(playing){setPlaying(false);return;}if(time>=30)setTime(0);setPlaying(true);trackInsight("story_play");};
 return <section className="container-luxe py-12 md:py-20" aria-label="Scentify customer story">
  <div className="mb-7 text-center"><p className="eyebrow">The Scentify experience · 30 seconds</p><h2 className="mt-3 text-4xl md:text-5xl">Every scent begins with <em>a story.</em></h2><p className="mt-3 text-sm text-muted-foreground">See how a familiar moment becomes a fragrance of your own.</p></div>
  <div className="mx-auto max-w-5xl overflow-hidden border border-gold/40 bg-card shadow-soft">
   <div className="relative isolate min-h-[380px] overflow-hidden bg-champagne-gradient sm:min-h-[460px]">
    <img key={scene.image} src={scene.image} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25 motion-safe:animate-slow-zoom" loading="lazy"/>
    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ivory via-ivory/90 to-ivory/30"/>
    <div key={index} className="relative grid min-h-[380px] items-center gap-4 p-6 motion-safe:animate-fade-up sm:min-h-[460px] md:grid-cols-[1fr_1fr] md:p-12">
     <div><p className="eyebrow">{scene.kicker}</p><h3 className="mt-4 text-4xl leading-tight md:text-6xl">{scene.title}</h3><p className="mt-4 max-w-md text-sm leading-relaxed text-foreground md:text-lg">{scene.caption}</p>
     {index===0&&time===0&&!playing&&<Button variant="gold" className="mt-6" onClick={play}><Play className="size-4"/> Play our story</Button>}
     {index===6&&<Button asChild variant="gold" className="mt-6"><Link to="/studio">Create My Perfume <ArrowRight/></Link></Button>}</div>
     {index===1?<div className="grid grid-cols-2 gap-2">{occasions.map(o=><div key={o.id} className="overflow-hidden border border-border bg-card"><img src={FAMILIES.find(f=>f.id===o.id)?.image} alt="" className="h-16 w-full object-cover sm:h-24"/><p className="p-2 text-xs font-medium">{o.name}</p></div>)}</div>
     :index===2||index===3?<div className="grid grid-cols-2 gap-2">{(index===2?FAMILIES:FAMILIES.filter(f=>["floral","citrus","woody","gourmand"].includes(f.id))).map(f=><div key={f.id} className="overflow-hidden border border-border bg-card"><img src={f.image} alt="" className="h-16 w-full object-cover sm:h-24"/><p className="p-2 text-xs font-medium">{f.name}</p>{index===3&&<p className="px-2 pb-2 text-[10px]">{[...f.recipe.top,...f.recipe.heart,...f.recipe.base].map(id=>noteById(id)?.name).join(" · ")}</p>}</div>)}</div>
     :index===4?<div className="text-center"><div className="mx-auto w-36 md:w-60"><PerfumeBottle creation={design}/></div><p className="mt-2 text-xs uppercase tracking-widest">Live design preview</p><div className="mt-3 flex justify-center gap-2">{designs.map((d,i)=><span key={d.bottle} className={"h-2 w-8 rounded "+(d.bottle===design.bottle?"bg-gold":"bg-border")}/>)}</div></div>
     :index===5?<div className="grid grid-cols-2 items-center gap-2"><img src={packaging} alt="Signature gift packaging" className="aspect-square w-full object-cover"/><PerfumeBottle creation={DISCOVERY_CREATION}/></div>
     :<div className="mx-auto w-36 md:w-60"><PerfumeBottle creation={{...DEFAULT_CREATION,name:"My Signature",engraving:"Created by me",bottle:"facette",cap:"gold"}}/></div>}
    </div>
   </div>
   <div className="flex items-center gap-3 border-t border-border p-3 md:p-4">
    <button type="button" onClick={play} aria-label={playing?"Pause story":"Play story"} className="rounded-full border border-gold p-2">{playing?<Pause className="size-5"/>:<Play className="size-5"/>}</button>
    <input type="range" aria-label="Story playback position" min={0} max={30} step={0.1} value={time} onChange={e=>setTime(Number(e.target.value))} className="min-w-0 flex-1 accent-amber-700"/>
    <span className="whitespace-nowrap text-xs tabular-nums">0:{String(Math.floor(time)).padStart(2,"0")} / 0:30</span>
    <button type="button" onClick={()=>{setTime(0);setPlaying(false);}} aria-label="Restart story" className="p-2"><RotateCcw className="size-4"/></button>
   </div>
  </div>
  <div className="mt-7 text-center"><Button asChild variant="gold"><Link to="/studio">Start my fragrance journey <ArrowRight/></Link></Button></div>
 </section>;
}
