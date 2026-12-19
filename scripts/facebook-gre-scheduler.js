const fs=require("node:fs");
const path=require("node:path");
const ROOT="facebook-gre-queue";
const QUESTIONS=path.join(ROOT,"questions.json");
const ANSWERS=path.join(ROOT,"answers");
const PAGE="SHIVA INSTITUTE OF ENGLISH · THE READING ROOM";
const FOUR_HOURS=4*60*60*1000;
const {postToPages}=require("./facebook-multi-page");
function readQueue(){return JSON.parse(fs.readFileSync(QUESTIONS,"utf8"));}
function saveQueue(q){fs.writeFileSync(QUESTIONS,JSON.stringify(q,null,2)+"\n");}
function istDate(value){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value));}
function questionText(q){return PAGE+"\n\nGRE VOCABULARY CHALLENGE · QUESTION "+q.number+"\n\n"+q.question+"\n\n"+q.options.map((v,i)=>String.fromCharCode(65+i)+". "+v).join("\n")+"\n\nComment your answer below. The correct answer with an explanation will follow in four hours.\n\nPractise more: https://shivainstituteofenglish.github.io/the-reading-room/\n\n#GREVocabulary #GREPreparation #VocabularyChallenge #SHIVAInstitute";}
function answerText(q){return PAGE+"\n\nGRE VOCABULARY CHALLENGE · ANSWER & EXPLANATION\n\n"+q.question+"\n\nCorrect answer: "+String.fromCharCode(65+q.answerIndex)+". "+q.options[q.answerIndex]+"\n\n"+q.explanation+"\n\n#GREVocabulary #GREPreparation #SHIVAInstitute";}
(async()=>{
 const mode=process.argv[2],queue=readQueue();
 if(mode==="publish"){
  const today=istDate(new Date());
  if(queue.items.some(q=>q.status==="published"&&q.publishedAt&&istDate(q.publishedAt)===today)){console.log("A GRE question is already recorded as published today (IST); refusing a duplicate.");return;}
  const q=queue.items.find(q=>q.status==="pending");
  if(!q){console.log("No pending GRE questions in the separate GRE queue.");return;}
  const answerFile=path.join(ANSWERS,q.id+".json");
  const answer=fs.existsSync(answerFile)?JSON.parse(fs.readFileSync(answerFile,"utf8")):{...q,dueAt:new Date(Date.now()+FOUR_HOURS).toISOString(),facebookAnswerPosts:{}};
  q.facebookQuestionPosts=q.facebookQuestionPosts||{};
  answer.facebookQuestionPosts=q.facebookQuestionPosts;
  fs.mkdirSync(ANSWERS,{recursive:true});
  await postToPages(questionText(q),{},q.facebookQuestionPosts,async posts=>{q.facebookQuestionPosts=posts;answer.facebookQuestionPosts=posts;saveQueue(queue);fs.writeFileSync(answerFile,JSON.stringify(answer,null,2)+"\n");});
  q.status="published";q.publishedAt=q.publishedAt||new Date().toISOString();
  answer.publishedAt=q.publishedAt;
  answer.dueAt=new Date(Date.now()+FOUR_HOURS).toISOString();
  fs.writeFileSync(answerFile,JSON.stringify(answer,null,2)+"\n");
  saveQueue(queue);console.log("GRE question published to all five Pages; answer queued for four hours later.");return;
 }
 if(mode==="publish-due"){
  fs.mkdirSync(ANSWERS,{recursive:true});let count=0;
  for(const name of fs.readdirSync(ANSWERS).filter(n=>n.endsWith(".json")).sort()){
   const file=path.join(ANSWERS,name),q=JSON.parse(fs.readFileSync(file,"utf8"));
   const question=queue.items.find(item=>item.id===q.id);
   if(!question||question.status!=="published")continue;
   if(!Number.isFinite(Date.parse(q.dueAt))||Date.parse(q.dueAt)>Date.now())continue;
   q.facebookAnswerPosts=q.facebookAnswerPosts||{};await postToPages(answerText(q),{},q.facebookAnswerPosts,async posts=>{q.facebookAnswerPosts=posts;fs.writeFileSync(file,JSON.stringify(q,null,2)+"\n");});fs.unlinkSync(file);count++;
  }
  console.log("Published and removed",count,"due GRE answer(s).");return;
 }
 throw Error("Use publish or publish-due.");
})().catch(e=>{console.error(e);process.exit(1);});
