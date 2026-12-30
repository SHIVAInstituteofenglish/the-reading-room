(()=>{'use strict';
const rrFeedbackCss=document.createElement('link');rrFeedbackCss.rel='stylesheet';rrFeedbackCss.href='/the-reading-room/quiz-feedback.css';document.head.appendChild(rrFeedbackCss);
let bank=JSON.parse(document.getElementById('question-bank').textContent);
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
shuffle(bank);bank.forEach(q=>{const pairs=q.o.map((v,i)=>({v,correct:i===q.a}));shuffle(pairs);q.o=pairs.map(p=>p.v);q.a=pairs.findIndex(p=>p.correct);});
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const state={answers:Array(bank.length).fill(null),marked:Array(bank.length).fill(false),current:0,remaining:1800,submitted:false};let tick=null;
const fmt=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function render(){const q=bank[state.current];$('#q-count').textContent='Question '+(state.current+1)+' of '+bank.length;$('#q-text').textContent=q.q;$('#q-topic').textContent=q.topic||'History of English Poetry';$('#options').innerHTML=q.o.map((v,i)=>'<label class="option '+(state.answers[state.current]===i?'chosen':'')+'"><input type="radio" name="answer" value="'+i+'" '+(state.answers[state.current]===i?'checked':'')+'><span class="letter">'+('ABCD'[i])+'</span><span>'+v+'</span></label>').join('');$$('#options input').forEach(el=>el.addEventListener('change',e=>{state.answers[state.current]=+e.target.value;renderPalette();renderStatus();render();}));$('#prev').disabled=state.current===0;$('#next').textContent=state.current===bank.length-1?'Finish review':'Next question';$('#mark').textContent=state.marked[state.current]?'★ Marked for review':'☆ Mark for review';renderPalette();renderStatus();}
function renderPalette(){$('#palette').innerHTML=bank.map((q,i)=>'<button type="button" class="number '+(i===state.current?'active ':'')+(state.answers[i]!==null?'answered ':'')+(state.marked[i]?'marked':'')+'" data-i="'+i+'" aria-label="Question '+(i+1)+'">'+(i+1)+'</button>').join('');$$('#palette button').forEach(b=>b.addEventListener('click',()=>{state.current=+b.dataset.i;render();}));}
function renderStatus(){$('#answered').textContent=state.answers.filter(x=>x!==null).length;$('#unanswered').textContent=state.answers.filter(x=>x===null).length;$('#marked-count').textContent=state.marked.filter(Boolean).length;}
function submit(auto){if(state.submitted)return;state.submitted=true;clearInterval(tick);let score=0,correct=0,wrong=0,blank=0;bank.forEach((q,i)=>{if(state.answers[i]===null)blank++;else if(state.answers[i]===q.a){score+=2;correct++;}else wrong++;});$('#exam').hidden=true;$('#result').hidden=false;$('#result-score').textContent=score;$('#result-correct').textContent=correct;$('#result-wrong').textContent=wrong;$('#result-blank').textContent=blank;$('#result-percent').textContent=Math.round(score/(bank.length*2)*100)+'%';$('#result-note').textContent=auto?'Your test was submitted automatically when the timer reached zero.':'Your test has been submitted.';$('#review').innerHTML=bank.map((q,i)=>{let a=state.answers[i],ok=a===q.a;return '<article class="review-item"><div class="review-head"><b>Q'+(i+1)+'. '+q.q+'</b><span class="'+(ok?'good':a===null?'neutral':'bad')+'">'+(ok?'Correct':a===null?'Not answered':'Incorrect')+'</span></div><div class="review-options">'+q.o.map((option,j)=>'<div class="option '+(j===q.a?'correct':(a===j?'wrong':''))+'"><span class="letter">'+('ABCD'[j])+'</span><span>'+option+'</span></div>').join('')+'</div><p class="your-answer">Your answer: '+(a===null?'Not answered':q.o[a])+'</p><p class="correct-answer">Correct answer: '+('ABCD'[q.a])+'. '+q.o[q.a]+'</p><p>'+q.e+'</p></article>';}).join('');window.scrollTo({top:0,behavior:'smooth'});}
$('#prev').addEventListener('click',()=>{if(state.current>0){state.current--;render();}});
$('#next').addEventListener('click',()=>{if(state.current<bank.length-1){state.current++;render();}else $('#submit-dialog').hidden=false;});
$('#mark').addEventListener('click',()=>{state.marked[state.current]=!state.marked[state.current];render();});
$('#submit-open').addEventListener('click',()=>$('#submit-dialog').hidden=false);
$('#cancel-submit').addEventListener('click',()=>$('#submit-dialog').hidden=true);
$('#confirm-submit').addEventListener('click',()=>submit(false));
$('#retake').addEventListener('click',()=>location.reload());
function setReviewFilter(incorrectOnly){
 const items=$('#review .review-item');let shown=0;
 items.forEach((item,i)=>{const isIncorrect=state.answers[i]===null||state.answers[i]!==bank[i].a;item.hidden=incorrectOnly&&!isIncorrect;if(!item.hidden)shown++;});
 $('#review-filter-status').textContent=incorrectOnly?'Showing '+shown+' incorrect or unanswered question(s).':'Showing all '+items.length+' questions.';
 $('#review-all').classList.toggle('primary',!incorrectOnly);
 $('#review-incorrect').classList.toggle('primary',incorrectOnly);
}
$('#review-all').addEventListener('click',()=>setReviewFilter(false));
$('#review-incorrect').addEventListener('click',()=>setReviewFilter(true));

$('#timer').textContent=fmt(state.remaining);render();tick=setInterval(()=>{if(state.submitted)return;state.remaining--;$('#timer').textContent=fmt(Math.max(0,state.remaining));if(state.remaining<=300)$('#timer-wrap').classList.add('urgent');if(state.remaining<=0)submit(true);},1000);
})();