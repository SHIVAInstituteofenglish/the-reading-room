/* Site-wide guided-tour injector for SHIVA Institute of English */
"use strict";
const TOUR_SCRIPT="/the-reading-room/assets/site-tour.js?v=2";
self.addEventListener("install",event=>{event.waitUntil(self.skipWaiting());});
self.addEventListener("activate",event=>{event.waitUntil(self.clients.claim());});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET"||request.mode!=="navigate")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||!url.pathname.startsWith("/the-reading-room/"))return;
  event.respondWith((async()=>{
    const response=await fetch(request);
    const type=response.headers.get("content-type")||"";
    if(!type.includes("text/html"))return response;
    let html=await response.text();
    if(!html.includes("/the-reading-room/assets/site-tour.js")){
      const tag='<script src="'+TOUR_SCRIPT+'" defer><\\/script>';
      if(/<\\/body\\s*>/i.test(html))html=html.replace(/<\\/body\\s*>/i,tag+"</body>");
      else html+=tag;
    }
    const headers=new Headers(response.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    return new Response(html,{status:response.status,statusText:response.statusText,headers});
  })());
});