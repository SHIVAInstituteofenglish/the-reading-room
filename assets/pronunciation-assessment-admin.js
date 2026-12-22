(() => {
const $=id=>document.getElementById(id);
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function load(email=""){
 $("status").textContent="Loading centrally stored records…";
 try{
  const url="/api/admin/assessments"+(email?"?email="+encodeURIComponent(email):"");
  const response=await fetch(url,{credentials:"same-origin",cache:"no-store"});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"Administrator access is required. Sign in with an authorised institute account.");
  const attempts=data.attempts||[],finals=attempts.filter(a=>a.assessment_id==="pronunciation-final-100");
  $("total-attempts").textContent=attempts.length;
  $("unique-students").textContent=new Set(attempts.map(a=>a.email)).size;
  $("final-average").textContent=finals.length?Math.round(finals.reduce((s,a)=>s+a.percentage,0)/finals.length)+"%":"—";
  $("weak-topics").innerHTML=(data.weak_topics||[]).length?data.weak_topics.slice(0,12).map(t=>'<div class="topic"><strong>'+esc(t.topic)+'</strong><span>'+t.accuracy+'% accuracy · '+t.correct+'/'+t.answered+' correct · '+t.attempts+' topic appearances</span><div class="bar"><i style="width:'+t.accuracy+'%"></i></div></div>').join(""):"No topic results available yet.";
  $("attempts").innerHTML=attempts.length?attempts.map(a=>'<article class="row"><strong>'+esc(a.name)+' · '+esc(a.email)+'</strong><div>'+(a.assessment_id==="pronunciation-final-100"?"Final examination":"Practice set")+' · '+a.score+'/'+a.total_questions+' ('+a.percentage+'%) · answered '+a.answered_count+' · '+Math.floor((a.elapsed_seconds||0)/60)+'m '+((a.elapsed_seconds||0)%60)+'s</div><div class="muted">'+esc(a.submitted_at)+' · '+esc(a.mobile||"")+'</div><div class="muted">Topic results: '+Object.entries(a.topic_breakdown||{}).map(([k,v])=>esc(k)+': '+v.correct+'/'+v.answered).join(' · ')+'</div></article>').join(""):"No assessment attempts found.";
  $("status").textContent="Loaded "+attempts.length+" assessment attempts"+(email?" for "+email:"")+".";
 }catch(e){$("status").textContent=e.message;$("attempts").textContent="Records are not available.";}
}
$("apply-filter").onclick=()=>load($("email-filter").value.trim());
$("clear-filter").onclick=()=>{$("email-filter").value="";load();};
load();
})();