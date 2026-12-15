const fs=require("node:fs");
const path=require("node:path");
const https=require("node:https");
const SOURCE="10-advanced-gre-vocabulary-in-context-challenge-18.html";
const STATE="gre-challenge-18-daily-state.json";
const PUBLIC="gre-challenge-18-daily.json";
const PAGE_URL="https://shivainstituteofenglish.github.io/the-reading-room/gre-challenge-18-daily.html";
const HUB_URL="https://shivainstituteofenglish.github.io/the-reading-room/gre-vocabulary.html";
const FULL_URL="https://shivainstituteofenglish.github.io/the-reading-room/10-advanced-gre-vocabulary-in-context-challenge-18.html";
const PAGE_NAME="SHIVA INSTITUTE OF ENGLISH · THE READING ROOM";
function bank(){
 const source=fs.readFileSync(SOURCE,"utf8"),start=source.indexOf("const data=[");
 if(start<0)throw Error("Challenge 18 question bank was not found.");
 const open=source.indexOf("[",start);let depth=0,quote=null,escaped=false;
 for(let i=open;i<source.length;i++){const c=source[i];if(quote){if(escaped)escaped=false;else if(c==="\\")escaped=true;else if(c===quote)quote=null;continue;}if(c==='"'||c==="'"||c="`"){quote=c;continue;}if(c==="[")depth++;if(c==="]"&&--depth===0)return JSON.parse(source.slice(open,i+1));}
 throw Error("Challenge 18 question bank is incomplete.");
}
function readState(){return JSON.parse(fs.readFileSync(STATE,"utf8"));}
function save(file,value){fs.writeFileSync(file,JSON.stringify(value,null,2)+"\n");}
async function post(message){
 const id=process.env.FB_PAGE_ID,token=process.env.FB_PAGE_ACCESS_TOKEN;
 if(!id||!token)throw Error("Missing FB_PAGE_ID or FB_PAGE_ACCESS_TOKEN GitHub Actions secret.");
 const body=new URLSearchParams({message,access_token:token});
 const result=await new Promise((resolve,reject)=>{const req=https.request({hostname:"graph.facebook.com",path:"/v27.0/"+encodeURIComponent(id)+"/feed",method:"POST",headers:{"content-type":"application/x-www-form-urlencoded","content-length":Buffer.byteLength(body.toString())}},res=>{let raw="";res.on("data",c=>raw+=c);res.on("end",()=>{let data;try{data=JSON.parse(raw)}catch{reject(Error("Facebook returned a non-JSON response."));return;}if(res.statusCode<200||res.statusCode>=300||data.error)reject(Error(JSON.stringify(data.error||data)));else resolve(data);});});req.on("error",reject);req.write(body.toString());req.end();});
 if(!result.id)throw Error("Facebook did not return a post ID.");
 console.log("Facebook post created:",result.id);return result.id;
}
function questionMessage(q,n){
 const opts=q.opts.map((v,i)=>String.fromCharCode(65+i)+". "+v).join("\n");
 return PAGE_NAME+"\n\nGRE VOCABULARY · DAILY CHALLENGE 18\nQUESTION "+n+" OF 10\n\n"+q.q+"\n\n"+opts+"\n\nComment your answer below. The correct answer and explanation will be shared four hours later.\n\nQuestion of the Day: "+PAGE_URL+"\nFull practice test: "+FULL_URL+"\n\n#GREVocabulary #GREVerbal #SHIVAInstitute";
}
function answerMessage(q,n){
 return PAGE_NAME+"\n\nGRE VOCABULARY · CHALLENGE 18\nANSWER & EXPLANATION · QUESTION "+n+"\n\n"+q.q+"\n\nCorrect answer: "+String.fromCharCode(65+q.key)+". "+q.opts[q.key]+"\n\nExplanation: "+q.why+"\n\nContinue practising: "+FULL_URL+"\nGRE Vocabulary Hub: "+HUB_URL+"\n\n#GREVocabulary #GREVerbal #SHIVAInstitute";
}
(async()=>{
 const mode=process.argv[2],items=bank(),state=readState();
 if(mode==="publish-question"){
  if(state.nextIndex>=items.length){save(PUBLIC,{status:"complete",series:"Challenge 18",totalQuestions:items.length});console.log("All ten daily questions have been published.");return;}
  const n=state.nextIndex+1,q=items[state.nextIndex],publishedAt=new Date(),answerAvailableAt=new Date(publishedAt.getTime()+4*60*60*1000);
  const postId=await post(questionMessage(q,n));
  save(PUBLIC,{status:"live",series:"Advanced GRE Vocabulary in Context — Challenge 18",questionNumber:n,totalQuestions:items.length,question:q.q,options:q.opts,answerIndex:q.key,explanation:q.why,publishedAt:publishedAt.toISOString(),answerAvailableAt:answerAvailableAt.toISOString(),facebookQuestionPostId:postId});
  state.nextIndex++;state.pendingAnswer={questionNumber:n,question:q.q,options:q.opts,answerIndex:q.key,explanation:q.why,dueAt:answerAvailableAt.toISOString()};
  state.lastPublishedAt=publishedAt.toISOString();save(STATE,state);
  console.log("Published Challenge 18 question",n,"of",items.length,"to Facebook and updated the daily website page.");return;
 }
 if(mode==="publish-answer"){
  if(!state.pendingAnswer){console.log("No pending Challenge 18 answer.");return;}
  const p=state.pendingAnswer;if(Date.parse(p.dueAt)>Date.now()){console.log("Answer is not due yet.");return;}
  const postId=await post(answerMessage({q:p.question,opts:p.options,key:p.answerIndex,why:p.explanation},p.questionNumber));
  state.lastAnswerPostId=postId;state.pendingAnswer=null;save(STATE,state);
  console.log("Published answer and explanation for Challenge 18 question",p.questionNumber);return;
 }
 throw Error("Use publish-question or publish-answer.");
})().catch(error=>{console.error(error);process.exit(1);});
