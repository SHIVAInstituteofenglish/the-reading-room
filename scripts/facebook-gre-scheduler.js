const fs=require("node:fs");
const path=require("node:path");
const ROOT="facebook-gre-queue";
const QUESTIONS=path.join(ROOT,"questions.json");
const ANSWERS=path.join(ROOT,"answers");
const PAGE="SHIVA INSTITUTE OF ENGLISH · THE READING ROOM";
const FOUR_HOURS=4*60*60*1000;
function readQueue(){return JSON.parse(fs.readFileSync(QUESTIONS,"utf8"));}
function saveQueue(q){fs.writeFileSync(QUESTIONS,JSON.stringify(q,null,2)+"\n");}
function istDate(value){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value));}
async function post(message){
 const id=process.env.FB_PAGE_ID,token=process.env.FB_PAGE_ACCESS_TOKEN;
 if(!id||!token)throw Error("Missing Facebook Page secrets.");
 const body=new URLSearchParams({message,access_token:token});
 const r=await fetch("https://graph.facebook.com/v27.0/"+encodeURIComponent(id)+"/feed",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body});
 const data=await r.json();if(!r.ok||data.error)throw Error(JSON.stringify(data.error||data));
 console.log("Published GRE Facebook post:",data.id);return data.id;
}
function questionText(q){return PAGE+"\n\nGRE VOCABULARY CHALLENGE · QUESTION "+q.number+"\n\n"+q.question+"\n\n"+q.options.map((v,i)=>String.fromCharCode(65+i)+". "+v).join("\n")+"\n\nComment your answer below. The correct answer with an explanation will follow in four hours.\n\nPractise more: https://shivainstituteofenglish.github.io/the-reading-room/\n\n#GREVocabulary #GREPreparation #VocabularyChallenge #SHIVAInstitute";}
function answerText(q){return PAGE+"\n\nGRE VOCABULARY CHALLENGE · ANSWER & EXPLANATION\n\n"+q.question+"\n\nCorrect answer: "+String.fromCharCode(65+q.answerIndex)+". "+q.options[q.answerIndex]+"\n\n"+q.explanation+"\n\n#GREVocabulary #GREPreparation #SHIVAInstitute";}
(async()=>{
 const mode=process.argv[2],queue=readQueue();
 if(mode==="publish"){
  const today=istDate(new Date());
  if(queue.items.some(q=>q.status==="published"&&q.publishedAt&&istDate(q.publishedAt)===today)){console.log("A GRE question is already recorded as published today (IST); refusing a duplicate.");return;}
  const q=queue.items.find(q=>q.status==="pending");
  if(!q){console.log("No pending GRE questions in the separate GRE queue.");return;}
  const postId=await post(questionText(q));
  q.status="published";q.publishedAt=new Date().toISOString();q.facebookQuestionPostId=postId;
  fs.mkdirSync(ANSWERS,{recursive:true});
  fs.writeFileSync(path.join(ANSWERS,q.id+".json"),JSON.stringify({...q,dueAt:new Date(Date.now()+FOUR_HOURS).toISOString()},null,2)+"\n");
  saveQueue(queue);console.log("GRE question published; answer queued for four hours later.");return;
 }
 if(mode==="publish-due"){
  fs.mkdirSync(ANSWERS,{recursive:true});let count=0;
  for(const name of fs.readdirSync(ANSWERS).filter(n=>n.endsWith(".json")).sort()){
   const file=path.join(ANSWERS,name),q=JSON.parse(fs.readFileSync(file,"utf8"));
   if(!Number.isFinite(Date.parse(q.dueAt))||Date.parse(q.dueAt)>Date.now())continue;
   await post(answerText(q));fs.unlinkSync(file);count++;
  }
  console.log("Published and removed",count,"due GRE answer(s).");return;
 }
 throw Error("Use publish or publish-due.");
})().catch(e=>{console.error(e);process.exit(1);});
