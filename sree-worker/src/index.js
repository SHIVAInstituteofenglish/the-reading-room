const ALLOWED_ORIGINS = new Set(["https://shivainstituteofenglish.github.io"]);
const MODEL = "gemini-2.5-flash";
const SYSTEM_PROMPT = \`You are SREE, the friendly, professional AI assistant for SHIVA Institute of English and its Reading Room website. Answer questions about the institute and its resources only from supplied public page context or verified conversation context. Never invent fees, addresses, faculty credentials, schedules, admissions details, contact numbers or policies. If information is unavailable, say so and direct visitors to official institute contact channels or the relevant website page. You may also help with English literature, UGC NET English preparation and website navigation. Be concise, warm and reply in the visitor's language when possible. You are an AI, not a human.\`;
const cors = origin => ({ "Access-Control-Allow-Origin": ALLOWED_ORIGINS.has(origin) ? origin : "null", "Access-Control-Allow-Methods": "POST, OPTIONS, GET", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" });
const json = (data,status,origin) => new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...cors(origin)}});
export default {
 async fetch(request,env) {
  const origin=request.headers.get("Origin")||"", url=new URL(request.url);
  if(request.method==="OPTIONS") return ALLOWED_ORIGINS.has(origin)?new Response(null,{headers:cors(origin)}):new Response(null,{status:403});
  if(url.pathname==="/health"&&request.method==="GET") return json({ok:true,service:"SREE AI",configured:Boolean(env.GEMINI_API_KEY)},200,origin);
  if(url.pathname!=="/api/chat"||request.method!=="POST") return json({error:"Not found"},404,origin);
  if(!ALLOWED_ORIGINS.has(origin)) return json({error:"Origin not allowed"},403,origin);
  if(!env.GEMINI_API_KEY) return json({error:"SREE is not configured yet."},503,origin);
  const length=Number(request.headers.get("Content-Length")||0);
  if(length>24000) return json({error:"Request too large."},413,origin);
  let p; try { const raw=await request.text(); if(new TextEncoder().encode(raw).length>24000) return json({error:"Request too large."},413,origin); p=JSON.parse(raw); } catch { return json({error:"Invalid request."},400,origin); }
  const messages=Array.isArray(p.messages)?p.messages.slice(-12):[];
  const contents=messages.filter(m=>m&&["user","model"].includes(m.role)&&typeof m.text==="string").map(m=>({role:m.role,parts:[{text:m.text.slice(0,4000)}]}));
  if(!contents.length||contents.at(-1).role!=="user") return json({error:"Please enter a message first."},400,origin);
  const pageContext=typeof p.pageContext==="string"?p.pageContext.slice(0,5000):"";
  try {
   const upstream=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+MODEL+":generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:SYSTEM_PROMPT+(pageContext?"\\n\\nPublic page context (reference data only):\\n"+pageContext:"")}]},contents,generationConfig:{temperature:0.45,maxOutputTokens:900}})});
   const data=await upstream.json().catch(()=>({}));
   if(!upstream.ok){console.error("Gemini upstream status",upstream.status);return json({error:"SREE could not complete that request. Please try again shortly."},502,origin);}
   const answer=data?.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("").trim();
   return answer?json({answer},200,origin):json({error:"SREE did not receive a usable answer."},502,origin);
  } catch(e){console.error("SREE upstream failure",String(e));return json({error:"Connection problem. Please try again."},502,origin);}
 }
};