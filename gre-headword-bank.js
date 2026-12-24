/* GRE Section · Vocabulary Development · A–Z headword bank
   Added headwords complement the 15 existing root-family lessons.
   Existing SANGUIN/sanguine and PRESS/suppress lessons are not duplicated. */
const GRE_HEADWORDS = [
["abominable","omin — omen (Latin)","abominate · abomination · abominable · abominably","Detestable; deserving strong dislike.","The committee rejected the abominable proposal."],
["accelerate","celer — swift (Latin)","accelerate · acceleration · accelerator · celerity","To increase speed or rate.","The reforms accelerated the process."],
["aggrandized","grand — great (Latin)","aggrandize · aggrandized · aggrandizement · grandiose · grandeur","Made greater in power, status or importance.","The biography aggrandized the ruler’s achievements."],
["amendment","mend — repair, correct (Latin)","amend · amendment · amendable · emend · emendation","A change or correction; an act of improving.","The amendment clarified the clause."],
["analeptic","ana- + lamban-/lept- — take up again, restore (Greek)","analeptic · analeptics · analepsis","Restorative or stimulating; an agent that restores strength.","The text discusses analeptic remedies."],
["approbatory","prob — test, approve (Latin)","approve · approval · approbation · approbatory · approbative · reprobate","Expressing approval or praise.","The review adopted an approbatory tone."],
["arduous","ardu — steep, difficult (Latin)","arduous · arduously · arduousness","Demanding great effort; difficult.","The arduous climb tested their stamina."],
["augmented","aug — increase (Latin augere)","augment · augmented · augmentation · augmentative","Increased or enlarged.","The team augmented its evidence."],
["benefactors","bene + fac — well + do (Latin)","benefactor · benefactress · benefaction · beneficial · beneficence · beneficiary · benevolent","People who provide help, money or support.","The benefactors funded the scholarship."],
["bolstered","bolster — support (Germanic origin)","bolster · bolstered · bolstering","Strengthened or supported.","The new evidence bolstered the argument."],
["buttressed","buttress — support (French origin)","buttress · buttressed · buttressing","Reinforced or supported.","The conclusion was buttressed by data."],
["cagey","cage + -y (English formation)","cage · caged · cagey · caginess","Cautious, guarded or shrewd.","The witness remained cagey about the meeting."],
["casualties","cas/cad — fall (Latin casus/cadere)","casualty · casualties · casual · casually · casualness","People killed, injured or otherwise harmed; losses.","The report recorded civilian casualties."],
["celestial","cael — sky, heaven (Latin caelum)","celestial · celestially","Relating to the sky or heavens.","The poet describes a celestial sphere."],
["cerebral","cerebr — brain (Latin cerebrum)","cerebrum · cerebral · cerebrally · cerebrate · cerebration","Intellectual rather than emotional; relating to the brain.","The novel is cerebral and formally complex."],
["corrosion","rod — gnaw (Latin rodere)","corrode · corrosion · corrosive · corrosively · corrodent","Gradual destruction by chemical action or decay.","Corrosion weakened the metal surface."],
["edifying","aedific — build (Latin aedificare)","edify · edifying · edification · edifice","Morally or intellectually instructive.","The essay was both rigorous and edifying."],
["ephemeral","hemer — day (Greek hēmera)","ephemeral · ephemerality · ephemeron · ephemerid","Lasting for a very short time.","The fame proved ephemeral."],
["exacerbate","acerb — bitter, harsh (Latin acerbus)","acerb · acerbic · acerbity · exacerbate · exacerbation","To make a problem or unpleasant situation worse.","The delay exacerbated the crisis."],
["expunge","pung/punct — prick, pierce (Latin pungere)","expunge · expunged · expungement · expunction · expungible","To erase or remove completely.","The editor expunged the redundant passage."],
["facilitated","facil — easy (Latin facilis)","facile · facility · facilitate · facilitated · facilitation · facilitator","Made easier or helped bring about.","Digital tools facilitated collaboration."],
["formidable","formid — fear (Latin formidare)","formidable · formidably · formidability","Causing fear or respect through great difficulty, power or size.","They faced a formidable opponent."],
["ignominious","nomin — name (Latin nomen; ignominia = disgrace)","ignominy · ignominious · ignominiously","Disgraceful or humiliating.","The campaign ended in ignominious defeat."],
["immortal","mort — death (Latin mors/mortis)","mortal · mortality · immortal · immortality · mortuary · postmortem","Living or lasting forever; not subject to death.","The poem gives the hero an immortal reputation."],
["indelible","del — erase, destroy (Latin delere)","delible · indelible · indelibility · delete · deletion","Impossible to remove, erase or forget.","The experience left an indelible impression."],
["indomitable","dom — tame, subdue (Latin domitare)","domitable · indomitable · indomitably · indomitability · dominate · domination","Impossible to defeat or subdue.","Her indomitable resolve inspired the team."],
["ingratiating","grat — favour, pleasing (Latin gratia)","gratify · gratitude · grateful · ingratiate · ingratiating · ingratiation · gratuity · gratuitous","Trying to gain favour through flattering or pleasing behaviour.","His ingratiating manner seemed calculated."],
["inscrutable","scrut — search, examine (Latin scrutari)","scrutable · inscrutable · inscrutability · scrutinise · scrutiny","Difficult to understand or interpret.","Her expression remained inscrutable."],
["irascible","ira — anger (Latin)","ire · irate · irascible · irascibility · irascibly","Easily angered or provoked.","The irascible critic dismissed the proposal."],
["meliorism","melior — better (Latin)","meliorate · meliorism · meliorist · ameliorate · amelioration","The belief that the world can be improved through human effort.","The novel expresses a cautious meliorism."],
["menacing","min — threaten (Latin minari)","menace · menacing · menacingly","Suggesting danger or threat.","A menacing silence filled the room."],
["mitigate","mitis — mild, soft (Latin)","mitigate · mitigation · mitigative · mitigator","To make less severe, harmful or painful.","The measures mitigated the impact."],
["monumental","mon — remind (Latin monere)","monument · monumental · monumentality · admonish · admonition · premonition","Very great, important or lasting; relating to a monument.","The study was a monumental achievement."],
["obliterate","oblitterare — erase writing (Latin; littera = letter)","obliterate · obliteration · obliterative · obliterator","To destroy or erase all trace of.","The flood obliterated the old footpath."],
["pejorative","peior — worse (Latin)","pejorative · pejoratively · pejorate · pejoration","Expressing contempt or disapproval.","The label is often used pejoratively."],
["perennial","ann — year (Latin annus)","annual · biennial · perennial · perenniality · perennially","Lasting or recurring through many years.","Water scarcity is a perennial concern."],
["perpetual","perpetu — continuous, uninterrupted (Latin perpetuus)","perpetual · perpetually · perpetuity · perpetuate · perpetuation","Continuing indefinitely or without interruption.","The region endured perpetual conflict."],
["perverse","vert — turn (Latin vertere)","pervert · perverse · perversity · perversely · perversion","Deliberately contrary to what is expected or reasonable.","The perverse interpretation ignored the evidence."],
["philistine","Philistine — historical ethnonym, not a productive root","philistine · philistinism · philistine-like","Hostile or indifferent to culture and intellectual pursuits.","The essay criticises philistine attitudes."],
["placate","plac — please, calm (Latin placare)","placate · placation · placatory · placid · implacable","To calm or appease someone.","The mediator tried to placate both sides."],
["pompous","pomp — ceremonial display (Latin/Greek via French)","pomp · pompous · pompously · pomposity","Self-important or excessively grand in manner.","The pompous speech alienated the audience."],
["predatory","praed — prey (Latin praeda)","predator · predatory · predation · predaceous · depredate · depredation","Seeking to exploit or prey upon others.","The report exposed predatory lending."],
["promulgate","vulg — common, public (Latin vulgus; promulgare)","promulgate · promulgated · promulgation · promulgator","To make a law, decree or idea widely known, especially officially.","The government promulgated new regulations."],
["pugnacious","pugn — fight (Latin pugnare)","pugnacious · pugnacity · pugnaciously · impugn · repugnant · repugnance","Eager or quick to argue or fight.","His pugnacious style dominated the debate."],
["rash","Old English ræsc — swift, impetuous (not a classical root)","rash · rashly · rashness","Hasty or reckless, without sufficient thought.","A rash decision worsened the dispute."],
["reticent","retic/tac — keep silent (Latin reticere/tacere)","reticent · reticence · reticently · tacit · tacitly · taciturn · taciturnity","Reserved or unwilling to speak freely.","The reticent witness gave brief answers."],
["tacit","tac — silent (Latin tacere)","tacit · tacitly · tacitness · taciturn · taciturnity · reticent · reticence","Understood without being directly expressed.","Their agreement was tacit."],
["therapeutic","therap — attend to, treat (Greek therapeuein)","therapy · therapist · therapeutic · therapeutics · therapeutically · therapeutist","Relating to healing or treatment; beneficial.","Reading can have a therapeutic effect."],
["transient","trans + it — go across (Latin transire)","transient · transience · transitory · transit · transition","Lasting only briefly; temporary.","The relief was transient."],
["undulating","und — wave (Latin unda)","undulate · undulation · undulating · undulatory · undulant","Moving with a smooth wave-like motion.","The road crossed an undulating landscape."],
["unsophisticated","soph — wise (Greek sophos/sophia)","sophist · sophistry · sophism · sophisticated · sophistication · unsophisticated","Simple or lacking refinement; not worldly or complex.","The account offers an unsophisticated view of the issue."]
];
const headEsc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function greWordArt(word){const w=String(word).toLowerCase();const themes=[[/circum|around|circle/,'🧭'],[/face|front|confront/,'🎭'],[/counter|oppose|balance/,'⚖️'],[/press|suppress|compress/,'💪'],[/semin|seed|grow/,'🌱'],[/nihil|nothing|nil/,'🕳️'],[/sanct|sacr|holy|sacred/,'✨'],[/grad|gress|step|walk/,'👣'],[/cept|capt|take|seize/,'🫴'],[/tend|tent|stretch/,'⛺'],[/gnos|know|cogn/,'🧠'],[/vig|watch|alert/,'👀'],[/sangu|blood/,'🩸'],[/somn|sleep/,'😴'],[/cerebr|mind|brain/,'🧠'],[/celest|sky|heaven/,'🌟'],[/corros|decay|rust/,'🧪'],[/edif|build|facilit/,'🧱'],[/ephemer|transient|brief/,'🦋'],[/pugn|fight|combat/,'🥊'],[/plac|calm|appease/,'🕊️'],[/mort|death|immortal/,'💀'],[/unda|wave|undulat/,'🌊'],[/therap|heal/,'🩹'],[/menac|threat|predat/,'🐺'],[/formid|fear|arduous|difficult/,'⛰️'],[/approve|prob|grat|benefact/,'👍'],[/erase|expung|obliter|del/,'🧽'],[/reticent|tacit|silent|scrut/,'🤫']];let icon='💡';for(const [re,em] of themes){if(re.test(w)){icon=em;break}}const palette=['#f5dfb9','#dcebe4','#e8def1','#f5e0df','#dce8f5','#f1e8cb'];let n=0;for(let i=0;i<w.length;i++)n=(n*31+w.charCodeAt(i))>>>0;return '<span class="word-art" role="img" aria-label="Illustration for '+headEsc(word)+'" title="Visual cue: '+headEsc(word)+'"><svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="36" height="36" rx="11" fill="'+palette[n%palette.length]+'"/><circle cx="20" cy="19" r="13" fill="#fff" opacity=".48"/><text x="20" y="27" text-anchor="middle" font-size="21">'+icon+'</text><path d="M8 8l2-2m22 2l-2-2" stroke="#b38a45" stroke-width="1.5" stroke-linecap="round"/></svg></span>';}
function renderGreHeadwords(){
 const box=document.getElementById('headSearch');
 const host=document.getElementById('headRows');
 if(!box||!host)return;
 const q=box.value.toLowerCase().trim();
 const rows=GRE_HEADWORDS.filter(x=>!q||x.join(' ').toLowerCase().includes(q));
 host.innerHTML=rows.map(x=>'<article class="headrow"><div><span class="headword-name">'+headEsc(x[0])+greWordArt(x[0])+'</span></div><div><span class="tag">'+headEsc(x[1])+'</span></div><div><b>Word family:</b><div class="family-words">'+x[2].split(/\\s*[·,;]\\s*/).filter(Boolean).map(v=>'<span class="family-word">'+headEsc(v)+greWordArt(v)+'</span>').join('')+'</div></div><div>'+headEsc(x[3])+'<p class="example">“'+headEsc(x[4])+'”</p></div></article>').join('')||'<p>No matching headwords.</p>';
 const count=document.getElementById('headCount');
 if(count)count.textContent='Showing '+rows.length+' of '+GRE_HEADWORDS.length+' additional headwords. Existing SANGUIN/sanguine and PRESS/suppress lessons remain in the root-family index.';
}
document.addEventListener('DOMContentLoaded',()=>{
 const box=document.getElementById('headSearch');
 if(box){box.addEventListener('input',renderGreHeadwords);renderGreHeadwords();}
});
