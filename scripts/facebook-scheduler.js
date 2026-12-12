const fs=require("node:fs");
const path=require("node:path");
const OUT="facebook-new-questions.json";
const DIR="facebook-queue";
const STATE=path.join(DIR,"state.json");
const PAGE="SHIVA INSTITUTE OF ENGLISH · THE READING ROOM";
// Queue polling is frequent; publication timestamps enforce the full 30-minute spacing.
const GAP=30*60*1000;
function files(){fs.mkdirSync(DIR,{recursive:true});return fs.readdirSync(DIR).filter(x=>x.endsWith(".json")&&x!=="state.json").sort().map(n=>path.join(DIR,n));}
function state(){try{return JSON.parse(fs.readFileSync(STATE,"utf8"));}catch{return {lastQuestionPublishedAt:null,lastAnswerPublishedAt:null};}}
function saveState(s){fs.writeFileSync(STATE,JSON.stringify(s,null,2));}
function nextQuestionTime(){
 const s=state();let latest=Date.parse(s.lastQuestionPublishedAt)||0;
 for(const f of files()){try{const q=JSON.parse(fs.readFileSync(f,"utf8"));if(q.kind==="question"&&Number.isFinite(Date.parse(q.scheduledAt)))latest=Math.max(latest,Date.parse(q.scheduledAt));}catch{}}
 return Math.max(Date.now(),latest?latest+GAP:0);
}
function letter(i){return String.fromCharCode(65+i);}
function questionText(q){return PAGE+"\n\nUGC NET ENGLISH CHALLENGE\n\n"+q.question+"\n\n"+q.options.map((v,i)=>letter(i)+". "+v).join("\n")+"\n\nComment your answer below. The correct answer with an explanation will follow in four hours.\n\nPractise more: https://shivainstituteofenglish.github.io/the-reading-room/"+q.file+"\n\n#UGCNETEnglish #EnglishLiterature #SHIVAInstitute";}
function answerText(q){return PAGE+"\n\nANSWER & EXPLANATION\n\n"+q.question+"\n\nCorrect answer: "+letter(q.answerIndex)+". "+q.options[q.answerIndex]+(q.explanation?"\n\nExplanation: "+q.explanation:"\n\nExplanation: The source question bank does not provide an explanation for this item.")+"\n\nRead and practise: https://shivainstituteofenglish.github.io/the-reading-room/"+q.file+"\n\n#UGCNETEnglish #EnglishLiterature #SHIVAInstitute";}
async function post(message){const id=process.env.FB_PAGE_ID,token=process.env.FB_PAGE_ACCESS_TOKEN;if(!id||!token)throw Error("Missing Facebook Page secrets.");const body=new URLSearchParams({message,access_token:token});const r=await fetch("https://graph.facebook.com/v27.0/"+encodeURIComponent(id)+"/feed",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});const data=await r.json();if(!r.ok||data.error)throw Error(JSON.stringify(data.error||data));console.log("Published Facebook post",data.id);}
(async()=>{
 const mode=process.argv[2];
 if(mode==="enqueue"){
  const qs=JSON.parse(fs.readFileSync(OUT,"utf8"));let at=nextQuestionTime(),added=0;
  for(const q of qs){const file=path.join(DIR,"question-"+q.id+".json");if(fs.existsSync(file))continue;fs.writeFileSync(file,JSON.stringify({...q,kind:"question",scheduledAt:new Date(at).toISOString()},null,2));added++;at+=GAP;}
  console.log("Queued",added,"questions at 30-minute intervals.");return;
 }
 if(mode==="publish-due"){
  const s=state();let count=0;
  const pending=files().map(f=>({f,q:JSON.parse(fs.readFileSync(f,"utf8"))}));
  const dueAnswers=pending.filter(x=>x.q.kind==="answer"&&Date.parse(x.q.dueAt)<=Date.now()).sort((a,b)=>Date.parse(a.q.dueAt)-Date.parse(b.q.dueAt));
  const lastAnswer=Date.parse(s.lastAnswerPublishedAt)||0;
  if(dueAnswers.length&&Date.now()-lastAnswer>=GAP){
   const x=dueAnswers[0];await post(answerText(x.q));fs.unlinkSync(x.f);s.lastAnswerPublishedAt=new Date().toISOString();saveState(s);count++;
  }
  const last=Date.parse(s.lastQuestionPublishedAt)||0;
  if(Date.now()-last>=GAP){
   const dueQuestions=pending.filter(x=>x.q.kind==="question"&&Date.parse(x.q.scheduledAt)<=Date.now()).sort((a,b)=>Date.parse(a.q.scheduledAt)-Date.parse(b.q.scheduledAt));
   if(dueQuestions.length){
    const x=dueQuestions[0];await post(questionText(x.q));
    const answerFile=path.join(DIR,"answer-"+x.q.id+".json");
    fs.writeFileSync(answerFile,JSON.stringify({...x.q,kind:"answer",dueAt:new Date(Date.now()+4*60*60*1000).toISOString()},null,2));
    fs.unlinkSync(x.f);s.lastQuestionPublishedAt=new Date().toISOString();saveState(s);count++;
   }
  }
  console.log("Processed",count,"due item(s); at most one question published, with a 30-minute minimum gap.");return;
 }
 throw Error("Use enqueue or publish-due.");
})().catch(e=>{console.error(e);process.exit(1);});
