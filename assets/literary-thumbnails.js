/* SHIVA Reading Room — automatic literary thumbnails.
   Uses Wikimedia Commons/Wikipedia page thumbnails; failures leave the original layout intact. */
(()=>{'use strict';
const selectors=['.person','.collection','.card','.item','.entry','.work','.author-card','.book-card','.poet-card','.award-card','article'];
const seen=new Set();const clean=s=>(s||'').replace(/\s+/g,' ').trim().slice(0,110);
function titleOf(el){const h=el.querySelector('h2,h3,h4,.title,b,strong,a');return clean(h?.textContent||el.textContent)}
function makeImage(url,alt){const im=document.createElement('img');im.src=url;im.alt=alt;im.loading='lazy';im.decoding='async';im.className='rr-literary-thumb';im.referrerPolicy='no-referrer';return im}
async function lookup(q){const u='https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(q)+'&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=320&format=json&origin=*';const r=await fetch(u);if(!r.ok)throw Error('wiki');const j=await r.json();const p=Object.values(j.query?.pages||{})[0];return p?.thumbnail?.source||null}
async function run(){const els=[...document.querySelectorAll(selectors.join(','))];let n=0;for(const el of els){if(n>=48)break;if(el.dataset.rrThumb||el.querySelector('img'))continue;const t=titleOf(el);if(!t||t.length<3||seen.has(t.toLowerCase()))continue;seen.add(t.toLowerCase());el.dataset.rrThumb='pending';const img=makeImage('',t);img.style.display='none';el.classList.add('rr-has-thumb');el.prepend(img);n++;try{const url=await lookup(t+' literature author book');if(url){img.src=url;img.style.display='block';el.dataset.rrThumb='loaded'}else{img.remove();el.classList.remove('rr-has-thumb');el.dataset.rrThumb='none'}}catch(e){img.remove();el.classList.remove('rr-has-thumb');el.dataset.rrThumb='none'}await new Promise(r=>setTimeout(r,180))}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
})();