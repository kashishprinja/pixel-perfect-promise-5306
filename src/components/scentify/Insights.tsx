import {useEffect,useState} from "react";
import {Button} from "@/components/ui/button";
import {readInsights,type InsightEvent} from "@/lib/analytics";
import {useScentify,useHydrated} from "@/lib/store";
import {formatINR} from "@/lib/creation";
import {NOTES,BOTTLES,PACKAGING,CONCENTRATIONS,CAPS,FAMILIES} from "@/lib/catalog";
import {DEFAULT_CREATION,DISCOVERY_CREATION,priceCreation} from "@/lib/creation";
import type {Creation} from "@/lib/creation";
import type {Order} from "@/lib/store";


function Bars({rows}:{rows:{label:string;value:number}[]}){
 const max=Math.max(1,...rows.map(r=>r.value));
 return <div className="space-y-4">{rows.length?rows.map(r=><div key={r.label}><div className="mb-1 flex justify-between gap-3 text-sm"><span>{r.label}</span><strong>{r.value}</strong></div><div className="h-2 rounded bg-muted"><div className="h-full rounded bg-gold" style={{width:r.value/max*100+"%"}}/></div></div>):<p className="text-sm text-muted-foreground">No activity recorded for this period.</p>}</div>;
}
function demoData(now:number){
 const orders:Order[]=Array.from({length:36},(_,i)=>{
  const family=FAMILIES[i%FAMILIES.length]!;
  const creation:Creation=i%5===0?DISCOVERY_CREATION:{...DEFAULT_CREATION,...family.recipe,name:family.name,bottle:BOTTLES[i%BOTTLES.length]!.id,packaging:PACKAGING[i%PACKAGING.length]!.id,concentration:CONCENTRATIONS[i%CONCENTRATIONS.length]!.id,size:([30,50,100] as const)[i%3]!};
  const qty=1+i%3,unitPrice=priceCreation(creation).total,subtotal=qty*unitPrice;
  return {id:"DEMO-"+String(i+1).padStart(3,"0"),createdAt:new Date(now-(i%28)*86400000).toISOString(),lines:[{creation,qty,unitPrice}],subtotal,delivery:0,total:subtotal,method:"standard",address:{fullName:"",email:"",phone:"",address:"",city:"",postcode:"",country:""},giftNote:"",cardLast4:""};
 });
 const events:InsightEvent[]=Array.from({length:180},(_,i)=>{
  const at=now-(i%28)*86400000,session="demo-"+i;
  const result:InsightEvent[]=[{at,session,type:"page",label:"/"}];
  if(i%3!==0)result.push({at,session,type:"page",label:"/studio"});
  if(i%2===0)result.push({at,session,type:"quiz_complete",label:""});
  if(i%2===0)result.push({at,session,type:"add_to_cart",label:""});
  if(i%3===0)result.push({at,session,type:"page",label:"/checkout"});
  if(i%5===0)result.push({at,session,type:"order",label:""});
  return result;
 }).flat();
 return {orders,events};
}
export function Insights(){
 const hydrated=useHydrated();
 const {orders:localOrders,library,discoveryCoupons}=useScentify();
 const [demo,setDemo]=useState(false);
 const [tab,setTab]=useState("Overview");
 const [localEvents,setEvents]=useState<InsightEvent[]>([]);
 const [days,setDays]=useState(30);
 const [now,setNow]=useState(0);
 useEffect(()=>{const refresh=()=>{setEvents(readInsights());setNow(Date.now());};refresh();window.addEventListener("scentify-insights",refresh);window.addEventListener("storage",refresh);return()=>{window.removeEventListener("scentify-insights",refresh);window.removeEventListener("storage",refresh);};},[]);
 const example=demo&&now?demoData(now):null;
 const orders=example?.orders??localOrders;
 const events=example?.events??localEvents;
 const cutoff=days?now-days*86400000:0;
 const rows=events.filter(e=>e.at>=cutoff);
 const sales=orders.filter(o=>Date.parse(o.createdAt)>=cutoff);
 const pages=rows.filter(e=>e.type==="page");
 const sessions=new Set(rows.map(e=>e.session));
 const count=(type:string)=>rows.filter(e=>e.type===type).length;
 const revenue=sales.reduce((s,o)=>s+o.subtotal-(o.discoveryDiscount??0),0);
 const sampleCount=sales.reduce((s,o)=>s+o.lines.filter(l=>l.creation.discoverySet).reduce((n,l)=>n+l.qty,0),0);
 const completed=new Set(rows.filter(e=>e.type==="order").map(e=>e.session)).size;
 const conversion=sessions.size?100*completed/sessions.size:0;
 const redeemed=sales.filter(o=>o.redeemedCoupon).length;
 const pageNames:Record<string,string>={"/":"Homepage","/studio":"Perfume Studio","/quiz":"Scent Quiz","/preview":"Bottle Preview","/cart":"Cart","/checkout":"Checkout","/account":"My Atelier","/discover":"Discover","/confirmation":"Order Confirmation"};
 const topPages=Object.entries(pages.reduce<Record<string,number>>((acc,e)=>{const label=pageNames[e.label]??e.label;acc[label]=(acc[label]??0)+1;return acc;},{})).map(([label,value])=>({label,value})).sort((a,b)=>b.value-a.value);
 const items=sales.flatMap(o=>o.lines).filter(l=>!l.creation.discoverySet);
 const notes=NOTES.map(n=>({label:n.name,value:items.reduce((sum,l)=>sum+([...l.creation.top,...l.creation.heart,...l.creation.base].includes(n.id)?l.qty:0),0)})).filter(n=>n.value>0).sort((a,b)=>b.value-a.value).slice(0,6);
 const sizes=[30,50,100].map(n=>({label:n+" ml",value:items.filter(l=>l.creation.size===n).reduce((s,l)=>s+l.qty,0)}));
 const funnel=[{label:"Tracked sessions",value:sessions.size},{label:"Studio visits (sessions)",value:new Set(pages.filter(e=>e.label==="/studio").map(e=>e.session)).size},{label:"Added to cart (sessions)",value:new Set(rows.filter(e=>e.type==="add_to_cart").map(e=>e.session)).size},{label:"Checkout visits (sessions)",value:new Set(pages.filter(e=>e.label==="/checkout").map(e=>e.session)).size},{label:"Completed orders (sessions)",value:completed}];
 const trend=Array.from({length:7},(_,i)=>{const d=new Date(now-(6-i)*86400000);const start=new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime();const end=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime();return {label:d.toLocaleDateString("en-IN",{day:"numeric",month:"short"}),value:pages.filter(e=>e.at>=start&&e.at<end).length};});
 const ranked=(options:{id:string;name:string}[],key:"bottle"|"packaging"|"cap"|"concentration")=>options.map(x=>({label:x.name,value:items.filter(l=>l.creation[key]===x.id).reduce((s,l)=>s+l.qty,0)})).sort((a,b)=>b.value-a.value);
 const bottles=ranked(BOTTLES,"bottle"),packs=ranked(PACKAGING,"packaging"),caps=ranked(CAPS,"cap"),concentrations=ranked(CONCENTRATIONS.map(x=>({id:x.id,name:x.label})),"concentration");
 const units=items.reduce((s,l)=>s+l.qty,0);
 const inventory=[...bottles.map(x=>({...x,label:x.label+" bottles"})),...packs.map(x=>({...x,label:x.label+" packaging"})),...caps.map(x=>({...x,label:x.label+" caps"}))].filter(x=>x.value>0);
 const exportCSV=()=>{const cell=(v:string|number)=>'"'+String(v).replace(/"/g,'""')+'"';const data=[["Metric","Value"],["Data source",demo?"Synthetic demo":"Local browser"],["Period days",days||"All"],["Sessions",sessions.size],["Page views",pages.length],["Preview orders",sales.length],["Simulated product revenue INR",revenue],["Conversion %",conversion.toFixed(2)],["Discovery sets",sampleCount],["Credits redeemed",redeemed],...topPages.map(r=>["Page: "+r.label,r.value]),...notes.map(r=>["Note: "+r.label,r.value])].map(r=>r.map(cell).join(",")).join("\n");const url=URL.createObjectURL(new Blob([data],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=demo?"scentify-demo-insights.csv":"scentify-insights.csv";a.click();URL.revokeObjectURL(url);};
 const metrics=[["Tracked sessions",sessions.size],["Page views",pages.length],["Preview orders",sales.length],["Simulated product revenue",formatINR(revenue)],["Order session conversion",conversion.toFixed(1)+"%"],["Average product order value",formatINR(sales.length?revenue/sales.length:0)],["Discovery sets ordered",sampleCount],["Discovery credits redeemed",redeemed]];
 if(!hydrated)return <div className="min-h-[70vh]"/>;
 return <div className="container-luxe py-12 md:py-16"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">SCENTIFY · Business intelligence</p><h1 className="mt-3 text-5xl">Website <em>Insights.</em></h1><p className="mt-3 max-w-2xl text-sm text-muted-foreground">Sales, demand, customer engagement and operational planning in one place.</p></div><div className="flex flex-wrap gap-2"><select aria-label="Analytics date range" className="border border-border bg-card px-3 py-2" value={days} onChange={e=>setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={0}>All time</option></select><Button variant="outlineLuxe" onClick={()=>setDemo(v=>!v)}>{demo?"Switch to local activity":"Load sample business data"}</Button><Button variant="outlineLuxe" onClick={exportCSV}>Export CSV</Button></div></div>
 <p className="mt-6 border border-gold/40 bg-card p-4 text-sm">{demo?"DEMONSTRATION MODE — all figures are synthetic and separate from customer activity.":"LOCAL ACTIVITY — data from this browser only, including simulated checkout orders. No real payments or cross-device analytics. Sessions are browser-tab sessions, not unique people."}</p>
 <nav aria-label="Business sections" className="mt-8 flex flex-wrap gap-2 border-b border-border pb-4">{["Overview","Customer insights","Product demand","Operations","Orders"].map(t=><button type="button" key={t} aria-pressed={tab===t} onClick={()=>setTab(t)} className={tab===t?"border border-gold bg-champagne-gradient px-5 py-3 text-sm":"border border-border px-5 py-3 text-sm hover:border-gold"}>{t}</button>)}</nav>
 {tab==="Overview"&&<><div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">{metrics.map(([label,value])=><div key={label} className="border border-border bg-card p-4 md:p-6"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-3 font-display text-3xl">{value}</p></div>)}</div>
 <div className="mt-8 grid gap-5 lg:grid-cols-2"><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Page views · last 7 days</h2><div className="flex h-44 items-end gap-2">{trend.map(d=><div key={d.label} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center"><span className="text-xs">{d.value}</span><div className="mx-auto mt-1 w-3/4 bg-gold/80" style={{height:Math.max(2,d.value/Math.max(1,...trend.map(t=>t.value))*110)+"px"}}/><span className="mt-2 text-[10px]">{d.label}</span></div>)}</div></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Customer journey</h2><Bars rows={funnel}/><p className="mt-4 text-xs text-muted-foreground">Independent stage reach, not a strict sequential funnel.</p></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Most visited pages</h2><Bars rows={topPages.slice(0,8)}/></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Popular ordered notes</h2><Bars rows={notes}/></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Full-size bottle demand</h2><Bars rows={sizes}/></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Engagement & retention</h2><Bars rows={[{label:"Quiz completions",value:count("quiz_complete")},{label:"Add to cart actions",value:count("add_to_cart")},{label:"Save creation actions",value:count("save_creation")}]}/><p className="mt-5 text-sm">Saved fragrances (all time): {library.length} · Available credits (all time): {discoveryCoupons.filter(c=>!c.used).length}</p></section></div>
 </>}
 {tab==="Customer insights"&&<div className="mt-8 grid gap-5 lg:grid-cols-2"><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Customer journey</h2><Bars rows={funnel}/><p className="mt-4 text-xs">Independent stage reach, not a sequential funnel.</p></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Engagement</h2><Bars rows={[{label:"Quiz completions",value:count("quiz_complete")},{label:"Cart actions",value:count("add_to_cart")},{label:"Saved creations",value:count("save_creation")}]}/></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Popular pages</h2><Bars rows={topPages}/></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Discovery programme</h2><Bars rows={[{label:"Sample sets purchased",value:sampleCount},{label:"Credits redeemed",value:redeemed}]}/><p className="mt-4 text-sm text-muted-foreground">Monitor trial demand and coupon usage separately; this is not a cohort conversion rate.</p></section></div>}
 {tab==="Product demand"&&<div className="mt-8 grid gap-5 lg:grid-cols-2">{[{title:"Most ordered fragrance notes",rows:notes},{title:"Bottle shapes",rows:bottles},{title:"Bottle sizes",rows:sizes},{title:"Concentration preference",rows:concentrations},{title:"Cap finishes",rows:caps},{title:"Packaging preference",rows:packs}].map(x=><section key={x.title} className="border border-border p-6"><h2 className="mb-5 text-2xl">{x.title}</h2><Bars rows={x.rows}/></section>)}</div>}
 {tab==="Operations"&&<div className="mt-8 space-y-5"><section className="border border-border bg-card p-6"><h2 className="text-3xl">Materials demand</h2><p className="mt-3 text-sm text-muted-foreground">Recorded units required by orders in the selected period. These are demand figures, not available inventory or future forecasts.</p><p className="mt-4 font-display text-2xl">{units} full-size bottles · {sampleCount*4} sample vials</p></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Component requirements</h2><Bars rows={inventory}/></section><section className="border border-border p-6"><h2 className="text-2xl">Business actions</h2><p className="mt-3 text-sm">{bottles[0]?.value?"Prioritise replenishment planning for "+bottles[0].label+" bottles.":"Collect orders to identify the most requested bottle."}</p><p className="mt-3 text-sm">{notes[0]?"Review supplier availability for "+notes[0].label+", the most ordered note.":"Collect fragrance orders to identify ingredient demand."}</p><p className="mt-3 text-sm">Confirm on-hand stock and supplier lead times before purchasing materials.</p></section></div>}
 {tab==="Orders"&&<section className="mt-8 overflow-x-auto border border-border p-6"><h2 className="mb-5 text-2xl">Order register</h2><table className="w-full text-left text-sm"><thead><tr className="border-b border-border"><th className="p-3">Order ID</th><th className="p-3">Date</th><th className="p-3">Units</th><th className="p-3">Total</th><th className="p-3">Status</th></tr></thead><tbody>{sales.map(o=><tr key={o.id} className="border-b border-border"><td className="p-3">{o.id}</td><td className="p-3">{new Date(o.createdAt).toLocaleDateString("en-IN")}</td><td className="p-3">{o.lines.reduce((s,l)=>s+l.qty,0)}</td><td className="p-3">{formatINR(o.total)}</td><td className="p-3">{demo?"Sample order":"Simulated checkout"}</td></tr>)}</tbody></table>{!sales.length&&<p className="mt-4 text-sm text-muted-foreground">No orders in this period.</p>}</section>}
 <p className="mt-8 text-xs text-muted-foreground">For site-wide visitor metrics, connect a consent-aware analytics service and authenticated reporting backend. This local dashboard does not transmit data.</p></div>;
}
