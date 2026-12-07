export type InsightEvent = {at:number; session:string; type:string; label:string};
const KEY="scentify-insights-v1";
let session="";
export function readInsights():InsightEvent[]{
  if(typeof window==="undefined")return [];
  try {const rows=JSON.parse(localStorage.getItem(KEY)??"[]");return Array.isArray(rows)?rows:[];}catch{return [];}
}
export function trackInsight(type:string,label=""){
  if(typeof window==="undefined")return;
  try{
    if(!session){session=sessionStorage.getItem("scentify-session")??crypto.randomUUID();sessionStorage.setItem("scentify-session",session);}
    const rows=readInsights();
    const last=rows[rows.length-1];
    if(type==="page"&&last?.session===session&&last.type===type&&last.label===label&&Date.now()-last.at<1000)return;
    rows.push({at:Date.now(),session,type,label});
    localStorage.setItem(KEY,JSON.stringify(rows.slice(-10000)));
    window.dispatchEvent(new Event("scentify-insights"));
  }catch{/* analytics must never interrupt shopping */}
}
