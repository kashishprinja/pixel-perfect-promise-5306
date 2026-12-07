import {createFileRoute} from "@tanstack/react-router";
import {useEffect,useState} from "react";
import {Button} from "@/components/ui/button";
import {readInsights,type InsightEvent} from "@/lib/analytics";
import {useScentify,useHydrated} from "@/lib/store";
import {formatINR} from "@/lib/creation";
import {NOTES} from "@/lib/catalog";

export const Route=createFileRoute("/insights")({head:()=>({meta:[{title:"Business Insights — SCENTIFY"},{name:"robots",content:"noindex"}]}),component:Insights});

function Bars({rows}:{rows:{label:string;value:number}[]}){
 const max=Math.max(1,...rows.map(r=>r.value));
 return <div className="space-y-4">{rows.length?rows.map(r=><div key={r.label}><div className="mb-1 flex justify-between gap-3 text-sm"><span>{r.label}</span><strong>{r.value}</strong></div><div className="h-2 rounded bg-muted"><div className="h-full rounded bg-gold" style={{width:r.value/max*100+"%"}}/></div></div>):<p className="text-sm text-muted-foreground">No activity recorded for this period.</p>}</div>;
}
function Insights(){
 const hydrated=useHydrated();
 const {orders,library,discoveryCoupons}=useScentify();
 const [events,setEvents]=useState<InsightEvent[]>([]);
 const [days,setDays]=useState(30);
 const [now,setNow]=useState(0);
 useEffect(()=>{const refresh=()=>{setEvents(readInsights());setNow(Date.now());};refresh();window.addEventListener("scentify-insights",refresh);window.addEventListener("storage",refresh);return()=>{window.removeEventListener("scentify-insights",refresh);window.removeEventListener("storage",refresh);};},[]);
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
 const exportCSV=()=>{const cell=(v:string|number)=>'"'+String(v).replace(/"/g,'""')+'"';const data=[["Metric","Value"],["Period days",days||"All"],["Sessions",sessions.size],["Page views",pages.length],["Preview orders",sales.length],["Simulated product revenue INR",revenue],["Conversion %",conversion.toFixed(2)],["Discovery sets",sampleCount],["Credits redeemed",redeemed],...topPages.map(r=>["Page: "+r.label,r.value]),...notes.map(r=>["Note: "+r.label,r.value])].map(r=>r.map(cell).join(",")).join("\n");const url=URL.createObjectURL(new Blob([data],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="scentify-insights.csv";a.click();URL.revokeObjectURL(url);};
 const metrics=[["Tracked sessions",sessions.size],["Page views",pages.length],["Preview orders",sales.length],["Simulated product revenue",formatINR(revenue)],["Order session conversion",conversion.toFixed(1)+"%"],["Average product order value",formatINR(sales.length?revenue/sales.length:0)],["Discovery sets ordered",sampleCount],["Discovery credits redeemed",redeemed]];
 if(!hydrated)return <div className="min-h-[70vh]"/>;
 return <div className="container-luxe py-12 md:py-16"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">SCENTIFY · Business intelligence</p><h1 className="mt-3 text-5xl">Website <em>Insights.</em></h1><p className="mt-3 max-w-2xl text-sm text-muted-foreground">Understand discovery, engagement and the customer journey.</p></div><div className="flex flex-wrap gap-2"><select aria-label="Analytics date range" className="border border-border bg-card px-3 py-2" value={days} onChange={e=>setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={0}>All time</option></select><Button variant="outlineLuxe" onClick={exportCSV}>Export CSV</Button></div></div>
 <p className="mt-6 border border-gold/40 bg-card p-4 text-sm">Local analytics only: activity in this browser since tracking was enabled, plus locally saved preview orders. Revenue is simulated, not actual payments. Sessions are browser-tab sessions, not unique people. No personal details are collected by analytics.</p>
 <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">{metrics.map(([label,value])=><div key={label} className="border border-border bg-card p-4 md:p-6"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-3 font-display text-3xl">{value}</p></div>)}</div>
 <div className="mt-8 grid gap-5 lg:grid-cols-2"><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Page views · last 7 days</h2><div className="flex h-44 items-end gap-2">{trend.map(d=><div key={d.label} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center"><span className="text-xs">{d.value}</span><div className="mx-auto mt-1 w-3/4 bg-gold/80" style={{height:Math.max(2,d.value/Math.max(1,...trend.map(t=>t.value))*110)+"px"}}/><span className="mt-2 text-[10px]">{d.label}</span></div>)}</div></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Customer journey</h2><Bars rows={funnel}/><p className="mt-4 text-xs text-muted-foreground">Independent stage reach, not a strict sequential funnel.</p></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Most visited pages</h2><Bars rows={topPages.slice(0,8)}/></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Popular ordered notes</h2><Bars rows={notes}/></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Full-size bottle demand</h2><Bars rows={sizes}/></section><section className="border border-border p-6"><h2 className="mb-5 text-2xl">Engagement & retention</h2><Bars rows={[{label:"Quiz completions",value:count("quiz_complete")},{label:"Add to cart actions",value:count("add_to_cart")},{label:"Save creation actions",value:count("save_creation")}]}/><p className="mt-5 text-sm">Saved fragrances (all time): {library.length} · Available credits (all time): {discoveryCoupons.filter(c=>!c.used).length}</p></section></div>
 <p className="mt-8 text-xs text-muted-foreground">For site-wide visitor metrics, connect a consent-aware analytics service and authenticated reporting backend. This local dashboard does not transmit data.</p></div>;
}
