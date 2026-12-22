(function(){
const bank=window.PRONUNCIATION_ASSESSMENT||[];
const $=id=>document.getElementById(id), doneKey='shivaPronDoneV1',bestKey='shivaPronBestV1';
let done=JSON.parse(localStorage.getItem(doneKey)||'[]'),current=[],finalQuestions=[],seconds=5400,tick=null;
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
function renderQuiz(target,items,markDone=true){target.innerHTML=items.map((q,i)=>'<article class="question" data-id="'+q.id+'"><h3>'+(i+1)+'. '+q.q+'</h3><div class="choices">'+q.o.map((o,j)=>'<label><input type="radio" name="'+q.id+'" value="'+j+'"><span>'+o+'</span></label>').join('')+'</div><div class="feedback hidden" id="fb-'+q.id+'"></div></article>').join('')+'<div class="controls"><button class="submit-quiz">Submit answers</button><button class="secondary reset-quiz">Reset answers</button></div><p class="score" aria-live="polite"></p>';
target.querySelector('.submit-quiz').onclick=()=>{let score=0,answered=0;items.forEach(q=>{const p=target.querySelector('input[name="'+q.id+'"]:checked'),fb=target.querySelector('#fb-'+q.id);fb.classList.remove('hidden');if(p)answered++;if(p&&Number(p.value)===q.a){score++;fb.className='feedback correct';fb.textContent='Correct. '+q.e;}else{fb.className='feedback wrong';fb.textContent='Correct answer: '+q.o[q.a]+'. '+q.e;}if(markDone&&!done.includes(q.id))done.push(q.id);});target.querySelector('.score').textContent='Score: '+score+' / '+items.length+' · Answered: '+answered;save();};
target.querySelector('.reset-quiz').onclick=()=>{target.querySelectorAll('input').forEach(x=>x.checked=false);target.querySelectorAll('.feedback').forEach(x=>{x.className='feedback hidden';x.textContent='';});target.querySelector('.score').textContent='';};
}
function shuffle(a){const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;}
function startBank(){const slug=$('lesson-filter').value,size=Number($('set-size').value);let pool=bank.filter(q=>!slug||q.s===slug);current=shuffle(pool).slice(0,size);renderQuiz($('bank-quiz'),current);}
function startFinal(){clearInterval(tick);seconds=5400;$('timer').textContent='90:00';finalQuestions=shuffle(bank.filter(q=>q.type==='extension'||q.id.endsWith('-v1'))).slice(0,100);renderQuiz($('final-quiz'),finalQuestions);const submit=$('final-quiz').querySelector('.submit-quiz');submit.textContent='Submit final examination';submit.onclick=()=>{let score=0,answered=0;finalQuestions.forEach(q=>{const p=$('final-quiz').querySelector('input[name="'+q.id+'"]:checked'),fb=$('final-quiz').querySelector('#fb-'+q.id);fb.classList.remove('hidden');if(p)answered++;if(p&&Number(p.value)===q.a)score++;fb.className='feedback '+(p&&Number(p.value)===q.a?'correct':'wrong');fb.textContent=(p&&Number(p.value)===q.a?'Correct. ':'Correct answer: '+q.o[q.a]+'. ')+q.e;if(!done.includes(q.id))done.push(q.id);});const best=Number(localStorage.getItem(bestKey)||0);if(score>best)localStorage.setItem(bestKey,String(score));$('best-score').textContent=Math.max(score,best)+'/100';$('final-quiz').querySelector('.score').textContent='Final result: '+score+' / 100 · Attempted: '+answered+' · '+Math.round(score)+'%';clearInterval(tick);save();};tick=setInterval(()=>{seconds--;const m=Math.floor(seconds/60),s=seconds%60;$('timer').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');if(seconds<=0){clearInterval(tick);submit.click();}},1000);}
function show(mode){['bank','final','listen','ipa','accent'].forEach(x=>$(x+'-panel').classList.toggle('hidden',x!==mode));document.querySelectorAll('.tab').forEach(b=>{const on=b.dataset.mode===mode;b.setAttribute('aria-pressed',on);b.classList.toggle('secondary',!on);});}
lessons.forEach(L=>{const o=document.createElement('option');o.value=L[0];o.textContent=L[1];$('lesson-filter').appendChild(o);});
$('start-bank').onclick=startBank;$('start-final').onclick=startFinal;
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>show(b.dataset.mode));
pairs.forEach((p,i)=>{const d=document.createElement('div');d.className='word';d.innerHTML='<strong>'+p[0]+' · '+p[1]+'</strong><small>'+p[2]+'</small><p>'+p[3]+'</p><button class="secondary">Listen to first</button> <button>Listen to second</button>';d.querySelectorAll('button')[0].onclick=()=>speak(p[0]);d.querySelectorAll('button')[1].onclick=()=>speak(p[1]);$('minimal-pairs').appendChild(d);});
trans.forEach((t,i)=>{const q={id:'ipa-'+i,q:'Choose the best broad transcription for <b>'+t[0]+'</b>.',o:t.slice(1,5),a:t[5],e:t[6]};const d=document.createElement('div');d.className='question';d.innerHTML='<h3>'+(i+1)+'. '+q.q+'</h3><div class="choices">'+q.o.map((o,j)=>'<label><input type="radio" name="'+q.id+'" value="'+j+'"><span>'+o+'</span></label>').join('')+'</div><button class="check-ipa">Check</button><div class="feedback hidden"></div>';d.querySelector('button').onclick=()=>{const p=d.querySelector('input:checked'),f=d.querySelector('.feedback');f.className='feedback '+(p&&Number(p.value)===q.a?'correct':'wrong');f.textContent=p&&Number(p.value)===q.a?'Correct. '+q.e:'Correct answer: '+q.o[q.a]+'. '+q.e;};$('ipa-quiz').appendChild(d);});
['bath','car','water','dance','lot','goat'].forEach(w=>{const d=document.createElement('div');d.className='word';d.innerHTML='<strong>'+w+'</strong><small>Compare available English voices</small><p><button>Listen</button></p>';d.querySelector('button').onclick=()=>speak(w);$('accent-words').appendChild(d);});
$('clear-progress').onclick=()=>{if(confirm('Clear all pronunciation progress saved on this device?')){done=[];localStorage.removeItem(doneKey);save();}};save();$('best-score').textContent=localStorage.getItem(bestKey)?localStorage.getItem(bestKey)+'/100':'—';if('speechSynthesis'in window){voices();speechSynthesis.onvoiceschanged=voices;}startBank();
})();