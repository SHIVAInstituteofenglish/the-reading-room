const fs=require("node:fs");
const path=require("node:path");
const OUT="facebook-new-questions.json";
const DIR="facebook-queue";
const PAGE="SHIVA INSTITUTE OF ENGLISH · THE READING ROOM";
function files(){fs.mkdirSync(DIR,{recursive:true});return fs.readdirSync(DIR).filter(x=>x.endsWith(".json")).sort().map(n=>path.join(DIR,n));}
function nextQuestionTime(){
  let latest=Date.now();
  for(const f of files()){try{const q=JSON.parse(fs.readFileSync(f,"utf8"));if(q.kind==="question"&&Number.isFinite(Date.parse(q.scheduledAt)))latest=Math.max(latest,Date.parse(q.scheduledAt));}catch{}}
  return latest>Date.now()?latest+30*60*1000:Date.now();
}
function letter(i){return String.fromCharCode(65+i);}
function questionText(q){return PAGE+"\n\nUGC NET ENGLISH CHALLENGE\n\n"+q.question+"\n\n"+q.options.map((v,i)=>letter(i)+". "+v).join("\n")+"\n\nComment your answer below. The correct answer with an explanation will follow in four hours.\n\nPractise more: https://shivainstituteofenglish.github.io/the-reading-room/"+q.file+"\n\n#UGCNETEnglish #EnglishLiterature #SHIVAInstitute";}
function answerText(q){return PAGE+"\n\nANSWER & EXPLANATION\n\n"+q.question+"\n\nCorrect answer: "+letter(q.answerIndex)+". "+q.options[q.answerIndex]+(q.explanation?"\n\nExplanation: "+q.explanation:"\n\nExplanation: The source question bank does not provide an explanation for this item.")+"\n\nRead and practise: https://shivainstituteofenglish.github.io/the-reading-room/"+q.file+"\n\n#UGCNETEnglish #EnglishLiterature #SHIVAInstitute";}
async function post(message){const id=process.env.FB_PAGE_ID,token=process.env.FB_PAGE_ACCESS_TOKEN;if(!id||!token)throw Error("Missing Facebook Page secrets.");const body=new URLSearchParams({message,access_token:token});const r=await fetch("https://graph.facebook.com/v27.0/"+encodeURIComponent(id)+"/feed",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});const data=await r.json();if(!r.ok||data.error)throw Error(JSON.stringify(data.error||data));console.log("Published Facebook post",data.id);}
(async()=>{
 const mode=process.argv[2];
 if(mode==="enqueue"){
  const qs=JSON.parse(fs.readFileSync(OUT,"utf8"));let at=nextQuestionTime(),added=0;
  for(const q of qs){const file=path.join(DIR,"question-"+q.id+".json");if(fs.existsSync(file))continue;fs.writeFileSync(file,JSON.stringify({...q,kind:"question",scheduledAt:new Date(at).toISOString()},null,2));added++;at+=30*60*1000;}
  console.log("Queued",added,"questions at 30-minute intervals. First scheduled:",added?new Date(nextQuestionTime()).toISOString():"none");return;
 }
 if(mode==="publish-due"){
  let count=0;
  for(const f of files()){
   const q=JSON.parse(fs.readFileSync(f,"utf8"));
   const due=Date.parse(q.kind==="question"?q.scheduledAt:q.dueAt);
   if(!Number.isFinite(due)||due>Date.now())continue;
   if(q.kind==="question"){
    await post(questionText(q));
    const answerFile=path.join(DIR,"answer-"+q.id+".json");
    fs.writeFileSync(answerFile,JSON.stringify({...q,kind:"answer",dueAt:new Date(Date.now()+4*60*60*1000).toISOString()},null,2));
   }else{
    await post(answerText(q));
   }
   fs.unlinkSync(f);count++;
  }
  console.log("Processed",count,"due Facebook queue item(s).");return;
 }
 throw Error("Use enqueue or publish-due.");
})().catch(e=>{console.error(e);process.exit(1);});
