const fs=require("node:fs");
const path=require("node:path");
const OUT="facebook-new-questions.json";
const DIR="facebook-queue";
const DAILY_DIR="facebook-daily-queue";
const DAILY_FILE=path.join(DAILY_DIR,"questions.json");
const PAGE="SHIVA INSTITUTE OF ENGLISH · THE READING ROOM";
const FOUR_HOURS=4*60*60*1000;
const {postToPages}=require("./facebook-multi-page");
function ensureQueue(){fs.mkdirSync(DIR,{recursive:true});}
function readDaily(){if(!fs.existsSync(DAILY_FILE))return{version:1,items:[]};return JSON.parse(fs.readFileSync(DAILY_FILE,"utf8"));}
function saveDaily(q){fs.mkdirSync(DAILY_DIR,{recursive:true});fs.writeFileSync(DAILY_FILE,JSON.stringify(q,null,2)+"\n");}
// Only explicitly labelled UGC NET resources enter the English-exam publishing queue.
// This includes Paper I and English Paper II practice, but excludes GRE, CAT and general quizzes.
function isUgcNetEnglish(q){return /ugc[-_]net/i.test(String(q.file||""));}
function answerText(q){
 const letter=String.fromCharCode(65+q.answerIndex);
 return PAGE+"\n\nANSWER & EXPLANATION\n\n"+q.question+"\n\nCorrect answer: "+letter+". "+q.options[q.answerIndex]+(q.explanation?"\n\nExplanation: "+q.explanation:"\n\nExplanation: The source question bank does not provide an explanation for this item.")+"\n\nRead and practise: https://shivainstituteofenglish.github.io/the-reading-room/"+q.file+"\n\n#UGCNETEnglish #EnglishLiterature #SHIVAInstitute";
}
function questionText(q){
 const options=q.options.map((v,i)=>String.fromCharCode(65+i)+". "+v).join("\n");
 return PAGE+"\n\nUGC NET ENGLISH CHALLENGE\n\n"+q.question+"\n\n"+options+"\n\nComment your answer below. The correct answer with an explanation will follow in four hours.\n\nPractise more: https://shivainstituteofenglish.github.io/the-reading-room/"+q.file+"\n\n#UGCNETEnglish #EnglishLiterature #SHIVAInstitute";
}
(async()=>{
 const mode=process.argv[2];
 if(mode==="enqueue-daily"){
  const qs=JSON.parse(fs.readFileSync(OUT,"utf8"));const daily=readDaily();const known=new Set(daily.items.map(q=>q.id));let added=0,excluded=0;
  // Retire any non-UGC-NET questions already waiting in the mixed backlog.
  for(const item of daily.items){if(item.status==="pending"&&!isUgcNetEnglish(item)){item.status="excluded";item.exclusionReason="Outside UGC NET English publishing scope";excluded++;}}
  for(const q of qs){if(!isUgcNetEnglish(q)||known.has(q.id))continue;daily.items.push({...q,status:"pending"});known.add(q.id);added++;}
  daily.items.sort((a,b)=>a.file.localeCompare(b.file)||a.number-b.number||a.id.localeCompare(b.id));
  saveDaily(daily);console.log("UGC NET English queue updated. Added:",added,"Excluded:",excluded,"Pending:",daily.items.filter(q=>q.status==="pending").length,"Published:",daily.items.filter(q=>q.status==="published").length);return;
 }
 if(mode==="publish-daily"){
  const daily=readDaily();
  const istDate=(value)=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value));
  const today=istDate(new Date());
  const alreadyPublished=daily.items.find(x=>x.status==="published"&&x.publishedAt&&istDate(x.publishedAt)===today);
  if(alreadyPublished){console.log("A daily question is already recorded as published today (IST):",alreadyPublished.id,"; refusing a second question.");return;}
  const q=daily.items.find(x=>x.status==="pending");
  if(!q){console.log("No pending daily questions.");return;}
  const answerFile=path.join(DIR,"answer-"+q.id+".json");
  const answer=fs.existsSync(answerFile)?JSON.parse(fs.readFileSync(answerFile,"utf8")):{...q,kind:"answer",dueAt:new Date(Date.now()+FOUR_HOURS).toISOString(),facebookAnswerPosts:{}};
  q.facebookQuestionPosts=q.facebookQuestionPosts||{};
  answer.facebookQuestionPosts=q.facebookQuestionPosts;
  ensureQueue();
  await postToPages(questionText(q),{},q.facebookQuestionPosts,async posts=>{q.facebookQuestionPosts=posts;answer.facebookQuestionPosts=posts;saveDaily(daily);fs.writeFileSync(answerFile,JSON.stringify(answer,null,2)+"\n");});
  q.status="published";q.publishedAt=q.publishedAt||new Date().toISOString();
  answer.publishedAt=q.publishedAt;
  answer.dueAt=new Date(Date.now()+FOUR_HOURS).toISOString();
  fs.writeFileSync(answerFile,JSON.stringify(answer,null,2)+"\n");
  saveDaily(daily);console.log("Published daily question to all five Pages:",q.id,"; answer due in four hours.");return;
 }
 if(mode==="publish-due"){
  ensureQueue();const pending=fs.readdirSync(DIR).filter(n=>n.startsWith("answer-")&&n.endsWith(".json")).sort();let count=0;
  const daily=readDaily();
  for(const name of pending){const file=path.join(DIR,name);const q=JSON.parse(fs.readFileSync(file,"utf8"));const question=daily.items.find(item=>item.id===q.id);if(!question||question.status!=="published")continue;if(!Number.isFinite(Date.parse(q.dueAt))||Date.parse(q.dueAt)>Date.now())continue;q.facebookAnswerPosts=q.facebookAnswerPosts||{};await postToPages(answerText(q),{},q.facebookAnswerPosts,async posts=>{q.facebookAnswerPosts=posts;fs.writeFileSync(file,JSON.stringify(q,null,2)+"\n");});fs.unlinkSync(file);count++;}
  console.log("Published and removed",count,"due answer(s).");return;
 }
 throw Error("Use enqueue-daily, publish-daily, or publish-due.");
})().catch(e=>{console.error(e);process.exit(1);});
