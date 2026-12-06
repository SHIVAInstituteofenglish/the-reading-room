/* SHIVA Institute of English — The Reading Room guided tour */
(function () {
"use strict";
if(window.__shivaReadingRoomTourLoaded)return;window.__shivaReadingRoomTourLoaded=true;
const BRAND="SHIVA Institute of English · The Reading Room";
const css=\`
#srr-tour-launch{position:fixed;right:18px;bottom:18px;z-index:2147483000;border:0;border-radius:999px;padding:13px 18px;background:#57283b;color:#fff;font:700 14px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;box-shadow:0 8px 28px #21101d44;cursor:pointer}
#srr-tour-launch:hover{background:#71364e;transform:translateY(-1px)}
#srr-tour-shade{position:fixed;inset:0;z-index:2147483001;background:rgba(19,13,17,.66);display:none}
#srr-tour-spot{position:fixed;z-index:2147483002;display:none;border:3px solid #e2b96e;border-radius:12px;box-shadow:0 0 0 9999px rgba(19,13,17,.66),0 0 0 6px rgba(226,185,110,.2);pointer-events:none;transition:all .22s ease}
#srr-tour-panel{position:fixed;z-index:2147483003;display:none;left:50%;bottom:18px;transform:translateX(-50%);width:min(560px,calc(100vw - 24px));max-height:min(48vh,390px);overflow:auto;background:#fffdf9;color:#29232a;border:1px solid #e7dccf;border-radius:18px;padding:20px 21px 16px;box-shadow:0 18px 60px #0005;font-family:system-ui,-apple-system,Segoe UI,sans-serif}
#srr-tour-panel .srr-kicker{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#9a7441;font-weight:800}
#srr-tour-panel h2{font:700 22px/1.2 Georgia,serif;color:#57283b;margin:8px 0}
#srr-tour-panel p{font:14px/1.55 system-ui,sans-serif;color:#514951;margin:8px 0 14px}
#srr-tour-panel .srr-progress{height:5px;background:#eee7e0;border-radius:9px;overflow:hidden;margin:12px 0}
#srr-tour-panel .srr-progress span{display:block;height:100%;background:#b28a50;width:0;transition:width .2s}
#srr-tour-panel .srr-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
#srr-tour-panel button{border:1px solid #ded3c9;border-radius:9px;padding:9px 13px;background:#fff;color:#57283b;font-weight:700;cursor:pointer}
#srr-tour-panel button.primary{background:#57283b;color:white;border-color:#57283b}
#srr-tour-panel button:disabled{opacity:.35;cursor:not-allowed}
#srr-tour-panel .srr-count{margin-right:auto;color:#766b70;font:12px system-ui,sans-serif}
#srr-tour-panel .srr-close{position:absolute;right:13px;top:12px;border:0;background:transparent;font-size:21px;padding:2px 7px;color:#75676e}
#srr-tour-panel .srr-link{display:inline-block;margin:0 0 12px;color:#71364e;font-size:13px;font-weight:700;text-decoration:underline}
#srr-tour-panel .srr-welcome-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:16px}
@media(max-width:600px){#srr-tour-launch{right:12px;bottom:12px;padding:12px 15px}#srr-tour-panel{bottom:10px;padding:17px;max-height:53vh}#srr-tour-panel h2{font-size:20px}}
@media(prefers-reduced-motion:reduce){#srr-tour-spot,#srr-tour-panel .srr-progress span{transition:none}}
\`;
const style=document.createElement("style");style.id="srr-tour-style";style.textContent=css;document.head.appendChild(style);
const shade=document.createElement("div");shade.id="srr-tour-shade";
const spot=document.createElement("div");spot.id="srr-tour-spot";
const panel=document.createElement("section");panel.id="srr-tour-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-label","Guided website tour");
const launch=document.createElement("button");launch.id="srr-tour-launch";launch.type="button";launch.textContent="✦ Take a guided tour";
document.body.append(shade,spot,panel,launch);
let steps=[],current=0,active=false,previousFocus=null;
const clean=s=>(s||"").replace(/\s+/g," ").trim();
const short=(s,n=230)=>{s=clean(s);return s.length>n?s.slice(0,n-1).trim()+"…":s;};
const isHome=()=>{const p=location.pathname.replace(/index\.html$/,"");return p==="/"||p==="/the-reading-room/"||p.endsWith("/the-reading-room/");};
const pageTitle=()=>clean(document.querySelector("h1")?.innerText||document.title||"Explore this page");
const firstParagraph=el=>{const p=el?.querySelector("p");return p?short(p.innerText,260):short(el?.innerText||"",260);};
const rootSteps=()=>[
["#shelves","The Literary Library","Begin with the main study shelves. This area organises the Reading Room’s learning resources and links you to the major literature collections."],
["#tests","UGC NET English Online Practice Tests","Find topic-wise practice tests designed to help you revise concepts, test recall and identify areas that need more work."],
["#practise-questions","Topic-wise Practice Questions","Explore focused question sets across major areas of English studies, with examination-oriented practice."],
["#competitive-exams","Competitive Exams & Entrance Preparation","This section brings together preparation resources for other entrance and recruitment examinations."],
["#cat","CAT Study Resources","Open the CAT area for management-entrance preparation and connected verbal-ability resources."],
["#papers","UGC NET English Solved Papers","Use previous examination papers and solved resources to understand question patterns and practise chronologically."],
["#ugc-resource-bank","UGC NET English Resource Bank","A collection of study documents, quizzes and topic-specific resources to support systematic Paper II preparation."],
["#spreadsheet","Study Spreadsheet","Open the linked study spreadsheet for organised revision and reference material."],
["#videos","English Literature Video Classroom","Watch video lessons and topic-based explanations that complement the written study modules."],
["#audio-library","Audio Library","Use the audio resources as an additional way to revisit literary material and reinforce learning."],
["#method","How to Use the Reading Room","A short guide to navigating the resources and making a structured study plan."],
["#connect","Connect with the Institute","Find contact and profile information and learn how to connect with SHIVA Institute of English."]
].map(x=>({selector:x[0],title:x[1],desc:x[2]}));
function directorySteps(){
const groups=[...document.querySelectorAll(".group")];if(!groups.length)return[];
const out=[];groups.forEach(group=>{const heading=clean(group.querySelector("h2")?.innerText||"Study section");const cards=[...group.querySelectorAll("a.card")];
out.push({element:group,title:heading,desc:short(firstParagraph(group)||("This section collects study pages and resources on "+heading+"."),250)});
cards.forEach(card=>{const title=clean(card.querySelector("strong")?.innerText||card.innerText.split("\n")[0]);const detail=clean(card.querySelector("span")?.innerText||card.querySelector("p")?.innerText||card.innerText.replace(title,""));out.push({element:card,title,desc:short(detail||("Open this dedicated study page for "+title+"."),240),link:card.href});});});return out;
}
function historySteps(){
const main=document.querySelector("main")||document.body;const candidates=[...main.querySelectorAll("a")].filter(a=>{const t=clean(a.innerText),href=a.getAttribute("href")||"";return t&&(href.includes("periods/")||href.includes("examinations/"));});
const out=[],seen=new Set();candidates.forEach(a=>{const key=a.href+"|"+clean(a.innerText);if(seen.has(key))return;seen.add(key);const title=clean(a.innerText);const context=clean(a.closest("article,li,.card,.period,.period-card,section")?.innerText||"");out.push({element:a,title,desc:short(context||("Open this chronological study section to explore "+title+"."),240),link:a.href});});return out;
}
function genericSteps(){
const main=document.querySelector("main")||document.querySelector("article")||document.body;const out=[];const h1=main.querySelector("h1")||document.querySelector("h1");
if(h1)out.push({element:h1,title:pageTitle(),desc:firstParagraph(main)||"This page contains a focused study resource. The tour will point out its main sections."});
const headings=[...main.querySelectorAll("h2")].filter(h=>clean(h.innerText));headings.forEach(h=>{const section=h.closest("section,article")||h.parentElement;out.push({element:section||h,title:clean(h.innerText),desc:firstParagraph(section)||"This heading introduces a section of the study resource."});});
if(out.length<2)[...main.querySelectorAll("a")].filter(a=>clean(a.innerText)&&a.getAttribute("href")&&!a.href.startsWith("javascript:")).slice(0,30).forEach(a=>out.push({element:a,title:clean(a.innerText),desc:short(a.closest("li,article,section,div")?.innerText||("Follow this link to explore "+clean(a.innerText)+".")),link:a.href}));
return out;
}
function buildSteps(){const path=location.pathname;if(isHome())return rootSteps().filter(s=>document.querySelector(s.selector));if(path.includes("/literary-criticism/")&&path.endsWith("/index.html"))return directorySteps();if(path.includes("/literary-history/")&&path.endsWith("/index.html"))return historySteps();return genericSteps();}
function showWelcome(){steps=[{welcome:true,title:"Welcome to The Reading Room",desc:"Explore SHIVA Institute of English’s learning space for English literature, literary criticism, UGC NET preparation, chronological study, practice tests, vocabulary and competitive-exam resources."}];current=0;openPanel();}
function openPanel(){previousFocus=document.activeElement;active=true;shade.style.display="block";spot.style.display="none";panel.style.display="block";render();document.addEventListener("keydown",onKey);}
function render(){
const step=steps[current];if(!step)return;const count=steps.length;panel.innerHTML="";
const close=document.createElement("button");close.className="srr-close";close.type="button";close.setAttribute("aria-label","Close tour");close.textContent="×";close.addEventListener("click",closeTour);
const kicker=document.createElement("div");kicker.className="srr-kicker";kicker.textContent=BRAND;
const h=document.createElement("h2");h.textContent=step.title;const p=document.createElement("p");p.textContent=step.desc;
const bar=document.createElement("div");bar.className="srr-progress";const fill=document.createElement("span");fill.style.width=((current+1)/count*100)+"%";bar.appendChild(fill);
const actions=document.createElement("div");actions.className="srr-actions";const countEl=document.createElement("span");countEl.className="srr-count";countEl.textContent=step.welcome?"Your tour starts here":("Stop "+(current+1)+" of "+count);actions.appendChild(countEl);
if(!step.welcome){const prev=document.createElement("button");prev.type="button";prev.textContent="Back";prev.disabled=current===0;prev.addEventListener("click",()=>go(current-1));actions.appendChild(prev);}
if(step.link){const open=document.createElement("a");open.className="srr-link";open.href=step.link;open.target="_blank";open.rel="noopener";open.textContent="Open this page in a new tab ↗";panel.appendChild(open);}
if(step.welcome){const start=document.createElement("button");start.className="primary";start.type="button";start.textContent="Start guided tour →";start.addEventListener("click",()=>{steps=buildSteps();current=0;if(!steps.length)steps=[{title:pageTitle(),desc:"Explore this page using its headings and links."}];render();});const later=document.createElement("button");later.type="button";later.textContent="Explore on my own";later.addEventListener("click",closeTour);const wa=document.createElement("div");wa.className="srr-welcome-actions";wa.append(start,later);panel.append(kicker,h,p,wa);panel.prepend(close);return;}
const next=document.createElement("button");next.className="primary";next.type="button";next.textContent=current===count-1?"Finish tour ✓":"Next →";next.addEventListener("click",()=>current===count-1?closeTour():go(current+1));actions.appendChild(next);
const skip=document.createElement("button");skip.type="button";skip.textContent="Skip tour";skip.addEventListener("click",closeTour);actions.appendChild(skip);panel.append(kicker,h,p,bar,actions);panel.prepend(close);highlight(step);
}
function highlight(step){const el=step.element||(step.selector?document.querySelector(step.selector):null);if(!el){spot.style.display="none";return;}el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center",inline:"nearest"});setTimeout(()=>{if(!active)return;const r=el.getBoundingClientRect(),pad=7;spot.style.display="block";spot.style.left=Math.max(5,r.left-pad)+"px";spot.style.top=Math.max(5,r.top-pad)+"px";spot.style.width=Math.max(24,r.width+pad*2)+"px";spot.style.height=Math.max(24,r.height+pad*2)+"px";},180);}
function go(n){current=Math.max(0,Math.min(steps.length-1,n));render();}
function closeTour(){active=false;shade.style.display="none";spot.style.display="none";panel.style.display="none";document.removeEventListener("keydown",onKey);if(previousFocus&&previousFocus.focus)previousFocus.focus();}
function onKey(e){if(e.key==="Escape")closeTour();if(e.key==="ArrowRight"&&active&&steps.length)go(current+1);if(e.key==="ArrowLeft"&&active&&steps.length)go(current-1);}
launch.addEventListener("click",()=>{steps=buildSteps();if(!steps.length)steps=[{title:pageTitle(),desc:firstParagraph(document.querySelector("main")||document.body)}];current=0;openPanel();});
window.addEventListener("resize",()=>{if(active&&steps[current])highlight(steps[current]);});
window.addEventListener("scroll",()=>{if(active&&steps[current]){const el=steps[current].element||(steps[current].selector&&document.querySelector(steps[current].selector));if(el){const r=el.getBoundingClientRect();spot.style.left=Math.max(5,r.left-7)+"px";spot.style.top=Math.max(5,r.top-7)+"px";spot.style.width=Math.max(24,r.width+14)+"px";spot.style.height=Math.max(24,r.height+14)+"px";}}},{passive:true});
if("serviceWorker" in navigator && location.protocol==="https:"){navigator.serviceWorker.register("/the-reading-room/site-tour-sw.js",{scope:"/the-reading-room/"}).catch(function(){});}
if(isHome()){let seen=false;try{seen=sessionStorage.getItem("srr-tour-welcome-seen")==="1";sessionStorage.setItem("srr-tour-welcome-seen","1");}catch(e){}if(!seen)setTimeout(showWelcome,850);}
})();