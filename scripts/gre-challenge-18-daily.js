const fs=require("node:fs");
const https=require("node:https");
const BANK="gre-challenge-18-daily.json";
const STATE="gre-challenge-18-daily-state.json";
const PAGE_URL="https://shivainstituteofenglish.github.io/the-reading-room/gre-challenge-18-daily.html";
const HUB_URL="https://shivainstituteofenglish.github.io/the-reading-room/gre-vocabulary.html";
const FULL_URL="https://shivainstituteofenglish.github.io/the-reading-room/10-advanced-gre-vocabulary-in-context-challenge-18.html";
const PAGE="SHIVA INSTITUTE OF ENGLISH · THE READING ROOM";
function read(file){return JSON.parse(fs.readFileSync(file,"utf8"));}
function save(file,value){fs.writeFileSync(file,JSON.stringify(value,null,2)+"\n");}
function indiaNow(){const p=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date());const o={};p.forEach(x=>o[x.type]=x.value);return o;}
function schedule(bank){const p=indiaNow(),date=p.year+"-"+p.month+"-"+p.day;const today=new Date(date+"T00:00:00Z"),start=new Date(bank.startDate+"T00:00:00Z");let index=Math.floor((today-start)/86400000);if((+p.hour*60)+(+p.minute)<1290)index--;const release=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate(),16,0,0));if(index>=0)release.setUTCDate(release.getUTCDate());return{index,date,release};}
async function post(message){
 const id=process.env.FB_PAGE_ID,token=process.env.FB_PAGE_ACCESS_TOKEN;if(!id||!token)throw Error("Missing FB_PAGE_ID or FB_PAGE_ACCESS_TOKEN GitHub Actions secret.");
 const body=new URLSearchParams({message,access_token:token});
 const data=await new Promise((resolve,reject)=>{const req=https.request({hostname:"graph.facebook.com",path:"/v27.0/"+encodeURIComponent(id)+"/feed",method:"POST",headers:{"content-type":"application/x-www-form-urlencoded","content-length":Buffer.byteLength(body.toString())}},res=>{let raw="";res.on("data",x=>raw+=x);res.on("end",()=>{let obj;try{obj=JSON.parse(raw)}catch{reject(Error("Facebook returned an unreadable response."));return;}if(res.statusCode<200||res.statusCode>=300||obj.error)reject(Error(JSON.stringify(obj.error||obj)));else resolve(obj);});});req.on("error",reject);req.write(body.toString());req.end();});
 if(!data.id)throw Error("Facebook did not return a post ID.");console.log("Facebook post created:",data.id);return data.id;
}
function questionPost(q,n){return PAGE+"\n\nGRE VOCABULARY · DAILY CHALLENGE 18\nQUESTION "+n+" OF 10\n\n"+q.q+"\n\n"+q.opts.map((v,i)=>String.fromCharCode(65+i)+". "+v).join("\n")+"\n\nComment your answer below. The correct answer and explanation will follow four hours later.\n\nQuestion of the Day: "+PAGE_URL+"\nFull practice test: "+FULL_URL+"\n\n#GREVocabulary #GREVerbal #SHIVAInstitute";}
function answerPost(q,n){return PAGE+"\n\nGRE VOCABULARY · CHALLENGE 18\nANSWER & EXPLANATION · QUESTION "+n+"\n\n"+q.q+"\n\nCorrect answer: "+String.fromCharCode(65+q.key)+". "+q.opts[q.key]+"\n\nExplanation: "+q.why+"\n\nContinue practising: "+FULL_URL+"\nGRE Vocabulary Hub: "+HUB_URL+"\n\n#GREVocabulary #GREVerbal #SHIVAInstitute";}
(async()=>{
 const mode=process.argv[2],bank=read(BANK),state=read(STATE),s=schedule(bank);
 if(mode==="validate"){if(bank.questions.length!==10)throw Error("Expected 10 questions.");const counts=[0,0,0,0];bank.questions.forEach((q,i)=>{if(!q.q||!Array.isArray(q.opts)||q.opts.length!==4||!Number.isInteger(q.key)||q.key<0||q.key>3||!q.why)throw Error("Invalid question "+(i+1));counts[q.key]++;});if(counts.join(",")!=="3,3,2,2")throw Error("Answer-position balance mismatch: "+counts.join(","));console.log("Validated 10 questions, four options each, explanations and A=3/B=3/C=2/D=2 balance.");return;}
 if(mode==="publish-question"){
  if(s.index<0){console.log("First question is not due until 9:30 PM IST.");return;}if(s.index>=bank.questions.length){console.log("All ten questions have been released.");return;}
  if(state.publishedDays[s.date]){console.log("Today's question was already published:",state.publishedDays[s.date].questionNumber);return;}
  const q=bank.questions[s.index],postId=await post(questionPost(q,s.index+1)),due=new Date(s.release.getTime()+4*60*60*1000).toISOString();
  state.publishedDays[s.date]={questionNumber:s.index+1,facebookPostId:postId,publishedAt:s.release.toISOString()};state.pendingAnswers.push({questionNumber:s.index+1,question:q.q,options:q.opts,answerIndex:q.key,explanation:q.why,dueAt:due});save(STATE,state);
  console.log("Published daily question",s.index+1,"of",bank.questions.length,"for",s.date);return;
 }
 if(mode==="publish-answer"){
  const due=state.pendingAnswers.filter(x=>Date.parse(x.dueAt)<=Date.now()).sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));if(!due.length){console.log("No Challenge 18 answers are due.");return;}
  const completed=new Set();for(const p of due){const q={q:p.question,opts:p.options,key:p.answerIndex,why:p.explanation};const id=await post(answerPost(q,p.questionNumber));state.publishedAnswers=state.publishedAnswers||{};state.publishedAnswers[p.questionNumber]=id;completed.add(p.questionNumber);}
  state.pendingAnswers=state.pendingAnswers.filter(x=>!completed.has(x.questionNumber));save(STATE,state);console.log("Published",completed.size,"due answer(s).");return;
 }
 throw Error("Use validate, publish-question or publish-answer.");
})().catch(e=>{console.error(e);process.exit(1);});
