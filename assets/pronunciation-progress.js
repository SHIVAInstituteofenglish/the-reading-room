(() => {
const $=id=>document.getElementById(id);
async function load(){
 try{
  const response=await fetch("/api/assessments/history",{credentials:"same-origin",cache:"no-store"});
  const data=await response.json().catch(()=>({}));
  if(response.status===401){$("student-name").textContent="Sign in to view your centrally stored progress."; $("status").innerHTML='Your assessment history is protected by your student account. <a href="secure-access.html">Sign in or register</a>.';$("attempt-history").textContent="No account session found.";return;}
  if(!response.ok)throw new Error(data.error||"Unable to load your record.");
  $("student-name").textContent=data.student.name+" · "+data.student.email;
  const attempts=data.attempts||[],finals=attempts.filter(a=>a.assessment_id==="pronunciation-final-100");
  $("attempt-count").textContent=attempts.length;
  $("best-score").textContent=finals.length?Math.max(...finals.map(a=>a.score))+"/100":"—";
  $("average-score").textContent=finals.length?Math.round(finals.reduce((s,a)=>s+a.percentage,0)/finals.length)+"%":"—";
  const topics={};
  for(const a of attempts)for(const [name,x] of Object.entries(a.topic_breakdown||{})){topics[name]||={correct:0,answered:0,total:0};topics[name].correct+=x.correct||0;topics[name].answered+=x.answered||0;topics[name].total+=x.total||0;}
  const sorted=Object.entries(topics).map(([name,x])=>({name,...x,accuracy:x.answered?Math.round(x.correct/x.answered*100):0})).sort((a,b)=>a.accuracy-b.accuracy);
  $("topic-results").innerHTML=sorted.length?sorted.map(x=>'<div class="topic"><strong>'+escapeHtml(x.name)+'</strong><span>'+x.accuracy+'% accuracy · '+x.correct+'/'+x.answered+' correct · '+x.total+' questions seen</span><div class="bar"><i style="width:'+x.accuracy+'%"></i></div></div>').join(""):"No topic data yet. Complete a practice set or final examination.";
  $("attempt-history").innerHTML=attempts.length?attempts.map(a=>'<article class="attempt"><strong>'+ (a.assessment_id==="pronunciation-final-100"?"100-question final examination":"Practice set")+'</strong><div>'+escapeHtml(a.submitted_at)+' · '+a.score+'/'+a.total_questions+' ('+a.percentage+'%) · answered '+a.answered_count+' · '+Math.floor((a.elapsed_seconds||0)/60)+' min '+((a.elapsed_seconds||0)%60)+' sec</div></article>').join(""):"No saved assessments yet.";
  $("status").textContent="Your results are saved centrally to your SHIVA student account.";
 }catch(error){$("status").textContent=error.message;}
}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
load();
})();