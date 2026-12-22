(function(){
const bank=window.PRONUNCIATION_ASSESSMENT||[];
const $=id=>document.getElementById(id), doneKey='shivaPronDoneV1',bestKey='shivaPronBestV1';
let done=JSON.parse(localStorage.getItem(doneKey)||'[]'),current=[],finalQuestions=[],seconds=5400,tick=null,finalStartedAt=0;
const lessons=window.PRONUNCIATION_LESSONS||[],pairs=[
['ship','sheep','/ɪ/ vs /iː/','Vowel length and quality distinguish the pair.'],
['full','fool','/ʊ/ vs /uː/','Compare the FOOT and GOOSE vowel categories.'],
['bed','bad','/e/ vs /æ/','Keep the vowel quality distinct; exact symbols vary by accent.'],
['thin','then','/θ/ vs /ð/','The first begins with a voiceless dental fricative; the second with a voiced one.'],
['sip','zip','/s/ vs /z/','The principal contrast is voicing.'],
['fan','van','/f/ vs /v/','The place and manner are similar; voicing differs.'],
['cheap','jeep','/tʃ/ vs /dʒ/','The affricates differ principally in voicing.'],
['sin','sing','/n/ vs /ŋ/','The final nasal changes from alveolar to velar.'],
['coat','goat','/k/ vs /ɡ/','The initial velar plosives differ in voicing.'],
['rice','rise','/s/ vs /z/','Final fricative voicing distinguishes the pair.'],
['cap','cab','/p/ vs /b/','The final bilabial plosives differ in voicing.'],
['light','right','/l/ vs /r/','The initial approximant contrast distinguishes the words.']
];
const accentFeatures=[
{feature:"Post-vocalic /r/",gb:"Many non-rhotic southern British reference accents: car /kɑː/.",us:"General American is usually rhotic: car /kɑr/.",q:"A speaker clearly pronounces /r/ at the end of car. Which reference pattern does this illustrate?",o:["General American / rhotic pattern","Non-rhotic southern British pattern","A voiceless accent","A vowel-length contrast only"],a:0,e:"General American is generally rhotic; many southern British reference accents are non-rhotic."},
{feature:"BATH vowel",gb:"Many southern British speakers use /ɑː/ in bath.",us:"General American commonly uses /æ/ in bath.",q:"Which contrast is commonly associated with the BATH lexical set?",o:["/ɑː/ in many southern British accents vs /æ/ in General American","/iː/ vs /uː/","/s/ vs /z/","/m/ vs /n/"],a:0,e:"The BATH vowel is commonly broad /ɑː/ in southern British English and /æ/ in General American, with regional variation."},
{feature:"Intervocalic /t/",gb:"Careful southern British speech often retains a [t]-like realisation in water.",us:"Many North American speakers use a flap [ɾ] in water in relevant contexts.",q:"A quick alveolar tap [ɾ] in the middle of water is especially associated with which pattern?",o:["Many North American varieties","All British accents","Only Scottish Gaelic","Non-rhoticity itself"],a:0,e:"The alveolar flap [ɾ] is common in many North American varieties in an intervocalic environment."},
{feature:"LOT vowel",gb:"Many southern British reference accents use /ɒ/ in lot.",us:"General American commonly has /ɑ/ in lot.",q:"Which vowel contrast is commonly used to illustrate LOT?",o:["Southern British /ɒ/ vs General American /ɑ/","British /iː/ vs American /uː/","British /θ/ vs American /ð/","British /ŋ/ vs American /n/"],a:0,e:"The LOT vowel is often /ɒ/ in southern British reference accents and /ɑ/ in General American."},
{feature:"GOAT vowel",gb:"A common southern British transcription is /ɡəʊt/.",us:"A common General American transcription is /ɡoʊt/.",q:"Which pair represents a conventional broad transcription difference for goat?",o:["/ɡəʊt/ and /ɡoʊt/","/ɡæt/ and /ɡɑːt/","/dʒəʊt/ and /tʃoʊt/","/ɡɪt/ and /ɡiːt/"],a:0,e:"The symbols /əʊ/ and /oʊ/ conventionally represent the GOAT diphthong in many British and American transcription systems."}
];
const trans=[
['ship','/ʃɪp/','/ʃiːp/','/sɪp/','/ʃep/',0,'Broad transcription commonly used in British and American dictionaries.'],
['sheep','/ʃɪp/','/ʃiːp/','/ʃep/','/siːp/',1,'The vowel is /iː/ in this broad transcription.'],
['think','/θɪŋk/','/tɪŋk/','/ðɪŋk/','/fɪŋk/',0,'Think begins with voiceless dental fricative /θ/.'],
['then','/θen/','/ðen/','/den/','/zen/',1,'Then begins with voiced dental fricative /ð/.'],
['sing','/sɪŋ/','/sɪn/','/sɪŋɡ/','/ʃɪŋ/',0,'Sing commonly ends in the velar nasal /ŋ/.'],
['judge','/dʒʌdʒ/','/tʃʌtʃ/','/dʒuːdʒ/','/ʒʌʒ/',0,'Judge begins and ends with the voiced affricate /dʒ/.'],
['about','/əˈbaʊt/','/ˈæbaʊt/','/eɪˈbaʊt/','/əˈbɔːt/',0,'The first syllable commonly has schwa and the stress falls on the second.'],
['teacher','/ˈtiːtʃə/','/tɪˈtʃɜː/','/ˈteɪtʃə/','/ˈtiːʃə/',0,'This is a broad non-rhotic British-style transcription; rhotic accents may retain /r/ in related forms.'],
['water','/ˈwɔːtə/','/ˈwɑːtər/','/ˈwɒtə/','/ˈvɔːtə/',0,'This is one common broad non-rhotic British transcription; American forms vary and often have a flap.'],
['phonetics','/fəˈnetɪks/','/ˈfəʊnetɪks/','/fəˈniːtɪks/','/fɒˈnetɪks/',0,'A common broad transcription places primary stress on the second syllable.']
];
function save(){localStorage.setItem(doneKey,JSON.stringify(done));$('done-count').textContent=done.length;$('progress-bar').style.width=Math.min(100,done.length/500*100)+'%';$('progress-text').textContent=done.length+' of 500 question forms attempted on this device.';}
function voices(){if(!('speechSynthesis'in window))return;const sel=$('voice-select');const keep=sel.value;sel.innerHTML='<option value="">Default voice</option>'+speechSynthesis.getVoices().map(v=>'<option value="'+v.name.replace(/"/g,'&quot;')+'">'+v.name+' ('+v.lang+')</option>').join('');sel.value=keep;}
function speak(t){if(!('speechSynthesis'in window)){alert('Speech synthesis is unavailable in this browser.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),v=speechSynthesis.getVoices().find(x=>x.name===$('voice-select').value);if(v)u.voice=v;u.rate=Number($('rate')?.value||.9);speechSynthesis.speak(u);}
async function persistAttempt(items,target,assessmentId,elapsedSeconds){
 const status=target.querySelector('.score');
 try{
  const meResponse=await fetch('/api/auth/me',{credentials:'same-origin',cache:'no-store'});
  const me=await meResponse.json().catch(()=>({}));
  if(!me.authenticated){
   status.append(' · Sign in to save this result: ');
   const link=document.createElement('a');link.href='/secure-access.html';link.textContent='Student sign in / registration';status.append(link);return;
  }
  const questions=items.map(q=>({question_id:q.id,selected_option:(target.querySelector('input[name="'+q.id+'"]:checked')?Number(target.querySelector('input[name="'+q.id+'"]:checked').value):null)}));
  const response=await fetch('/api/assessments/submit',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({assessment_id:assessmentId,elapsed_seconds:elapsedSeconds,questions})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||'Your result could not be saved.');
  status.append(' · Saved to your student account. Server-verified score: '+data.score+'/'+data.total_questions+'. ');
  const link=document.createElement('a');link.href='/pronunciation-progress.html';link.textContent='View my progress';status.append(link);
 }catch(error){status.append(' · Central save unavailable: '+error.message);}
}
function renderQuiz(target,items,markDone=true,assessmentId='pronunciation-practice'){target.innerHTML=items.map((q,i)=>'<article class="question" data-id="'+q.id+'"><h3>'+(i+1)+'. '+q.q+'</h3><div class="choices">'+q.o.map((o,j)=>'<label><input type="radio" name="'+q.id+'" value="'+j+'"><span>'+o+'</span></label>').join('')+'</div><div class="feedback hidden" id="fb-'+q.id+'"></div></article>').join('')+'<div class="controls"><button class="submit-quiz">Submit answers</button><button class="secondary reset-quiz">Reset answers</button></div><p class="score" aria-live="polite"></p>';
const startedAt=Date.now();target.querySelector('.submit-quiz').onclick=async()=>{let score=0,answered=0;items.forEach(q=>{const p=target.querySelector('input[name="'+q.id+'"]:checked'),fb=target.querySelector('#fb-'+q.id);fb.classList.remove('hidden');if(p)answered++;if(p&&Number(p.value)===q.a){score++;fb.className='feedback correct';fb.textContent='Correct. '+q.e;}else{fb.className='feedback wrong';fb.textContent='Correct answer: '+q.o[q.a]+'. '+q.e;}if(markDone&&p&&!done.includes(q.id))done.push(q.id);});target.querySelector('.score').textContent='Score: '+score+' / '+items.length+' · Answered: '+answered;save();await persistAttempt(items,target,assessmentId,Math.floor((Date.now()-startedAt)/1000));};
target.querySelector('.reset-quiz').onclick=()=>{target.querySelectorAll('input').forEach(x=>x.checked=false);target.querySelectorAll('.feedback').forEach(x=>{x.className='feedback hidden';x.textContent='';});target.querySelector('.score').textContent='';};
}
function shuffle(a){const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;}
function startBank(){const slug=$('lesson-filter').value,size=Number($('set-size').value);let pool=bank.filter(q=>!slug||q.s===slug);current=shuffle(pool).slice(0,size);renderQuiz($('bank-quiz'),current);}
function startFinal(){clearInterval(tick);finalStartedAt=Date.now();seconds=5400;$('timer').textContent='90:00';finalQuestions=shuffle(bank.filter(q=>q.type==='extension'||q.id.endsWith('-v1'))).slice(0,100);renderQuiz($('final-quiz'),finalQuestions,true,'pronunciation-final-100');const submit=$('final-quiz').querySelector('.submit-quiz');submit.textContent='Submit final examination';submit.onclick=async()=>{let score=0,answered=0;finalQuestions.forEach(q=>{const p=$('final-quiz').querySelector('input[name="'+q.id+'"]:checked'),fb=$('final-quiz').querySelector('#fb-'+q.id);fb.classList.remove('hidden');if(p)answered++;if(p&&Number(p.value)===q.a)score++;fb.className='feedback '+(p&&Number(p.value)===q.a?'correct':'wrong');fb.textContent=(p&&Number(p.value)===q.a?'Correct. ':'Correct answer: '+q.o[q.a]+'. ')+q.e;if(p&&!done.includes(q.id))done.push(q.id);});const best=Number(localStorage.getItem(bestKey)||0);if(score>best)localStorage.setItem(bestKey,String(score));$('best-score').textContent=Math.max(score,best)+'/100';$('final-quiz').querySelector('.score').textContent='Final result: '+score+' / 100 · Attempted: '+answered+' · '+Math.round(score)+'%';clearInterval(tick);save();await persistAttempt(finalQuestions,$('final-quiz'),'pronunciation-final-100',Math.floor((Date.now()-finalStartedAt)/1000));};tick=setInterval(()=>{seconds--;const m=Math.floor(seconds/60),s=seconds%60;$('timer').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');if(seconds<=0){clearInterval(tick);submit.click();}},1000);}
function show(mode){['bank','final','listen','ipa','accent'].forEach(x=>$(x+'-panel').classList.toggle('hidden',x!==mode));document.querySelectorAll('.tab').forEach(b=>{const on=b.dataset.mode===mode;b.setAttribute('aria-pressed',on);b.classList.toggle('secondary',!on);});}
lessons.forEach(L=>{const o=document.createElement('option');o.value=L[0];o.textContent=L[1];$('lesson-filter').appendChild(o);});
$('start-bank').onclick=startBank;$('start-final').onclick=startFinal;
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>show(b.dataset.mode));
pairs.forEach((p,i)=>{const d=document.createElement('div');d.className='word';d.innerHTML='<strong>'+p[0]+' · '+p[1]+'</strong><small>'+p[2]+'</small><p>'+p[3]+'</p><button class="secondary">Listen to first</button> <button>Listen to second</button>';d.querySelectorAll('button')[0].onclick=()=>speak(p[0]);d.querySelectorAll('button')[1].onclick=()=>speak(p[1]);$('minimal-pairs').appendChild(d);});
let mystery=null;
$('play-mystery').onclick=()=>{const p=pairs[Math.floor(Math.random()*pairs.length)],which=Math.floor(Math.random()*2);mystery={word:p[which],answer:which,pair:p};$('mystery-prompt').textContent='Which word did you hear?';$('mystery-choices').innerHTML=[p[0],p[1]].map((w,i)=>'<button class="secondary" data-choice="'+i+'">'+w+'</button>').join('');$('mystery-choices').querySelectorAll('button').forEach(b=>b.onclick=()=>{$('pair-feedback').textContent=Number(b.dataset.choice)===mystery.answer?'Correct: '+mystery.word+'. '+p[2]:'Not quite. The word was '+mystery.word+'. '+p[2];});speak(mystery.word);};
trans.forEach((t,i)=>{const q={id:'ipa-'+i,q:'Choose the best broad transcription for <b>'+t[0]+'</b>.',o:t.slice(1,5),a:t[5],e:t[6]};const d=document.createElement('div');d.className='question';d.innerHTML='<h3>'+(i+1)+'. '+q.q+'</h3><div class="choices">'+q.o.map((o,j)=>'<label><input type="radio" name="'+q.id+'" value="'+j+'"><span>'+o+'</span></label>').join('')+'</div><button class="check-ipa">Check</button><div class="feedback hidden"></div>';d.querySelector('button').onclick=()=>{const p=d.querySelector('input:checked'),f=d.querySelector('.feedback');f.className='feedback '+(p&&Number(p.value)===q.a?'correct':'wrong');f.textContent=p&&Number(p.value)===q.a?'Correct. '+q.e:'Correct answer: '+q.o[q.a]+'. '+q.e;};$('ipa-quiz').appendChild(d);});
['bath','car','water','dance','lot','goat'].forEach(w=>{const d=document.createElement('div');d.className='word';d.innerHTML='<strong>'+w+'</strong><small>Compare available English voices</small><p><button>Listen</button></p>';d.querySelector('button').onclick=()=>speak(w);$('accent-words').appendChild(d);});
$('clear-progress').onclick=()=>{if(confirm('Clear all pronunciation progress saved on this device?')){done=[];localStorage.removeItem(doneKey);save();}};save();$('best-score').textContent=localStorage.getItem(bestKey)?localStorage.getItem(bestKey)+'/100':'—';if('speechSynthesis'in window){voices();speechSynthesis.onvoiceschanged=voices;}startBank();
})();