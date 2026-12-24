/* Author portrait enrichment for SHIVA Reading Room author profiles.
   Retrieves the matching Wikipedia page thumbnail at runtime and displays an attribution link. */
(()=>{'use strict';
const path=location.pathname;if(!path.includes('/literary-history/authors/'))return;
const heading=document.querySelector('.hero h1,h1');if(!heading)return;
const name=(heading.textContent||'').trim();if(!name)return;
const style=document.createElement('style');style.textContent='.rr-author-portrait{float:right;width:clamp(118px,19vw,190px);height:clamp(150px,23vw,235px);object-fit:cover;object-position:top center;border:3px solid #bd9653;border-radius:8px;margin:0 0 14px 22px;background:#eee8dd;box-shadow:0 5px 18px #0002}.rr-image-credit{display:block;clear:right;float:right;max-width:190px;margin:-8px 0 12px 22px;color:#e9e5dc;font:11px/1.4 Arial,sans-serif}.rr-image-credit a{color:#f0d69f}@media(max-width:560px){.rr-author-portrait{width:104px;height:132px;margin-left:12px}.rr-image-credit{max-width:104px;margin-left:12px}}';document.head.appendChild(style);
const host=document.querySelector('.hero .w')||document.querySelector('.hero')||heading.parentElement;
const img=document.createElement('img');img.className='rr-author-portrait';img.alt='Portrait of '+name;img.loading='lazy';img.decoding='async';img.hidden=true;
const credit=document.createElement('small');credit.className='rr-image-credit';credit.hidden=true;host.insertBefore(img,host.firstChild);
const q=name+' writer author poet';const api='https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent('"'+q+'"')+'&gsrlimit=5&prop=pageimages|info&inprop=url&piprop=thumbnail&pithumbsize=480&format=json&origin=*';
fetch(api).then(r=>{if(!r.ok)throw Error('image lookup unavailable');return r.json()}).then(data=>{const pages=Object.values(data.query?.pages||{});const p=pages.find(x=>x.thumbnail?.source&&x.title.toLowerCase().includes(name.toLowerCase()))||pages.find(x=>x.thumbnail?.source);if(!p)return;img.src=p.thumbnail.source;img.hidden=false;credit.innerHTML='Image: <a target="_blank" rel="noopener noreferrer">Wikipedia</a>';credit.querySelector('a').href=p.fullurl||'https://en.wikipedia.org/wiki/'+encodeURIComponent(p.title.replace(/ /g,'_'));credit.hidden=false;img.after(credit)}).catch(()=>{img.remove();credit.remove()});
})();