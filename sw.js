/* Versioned app-shell cache: no questions, field notes, model calls or external resources cached. */
const CACHE="agri-dost-shell-v4.0.2";
const SHELL=["./index.html","./style.css","./api-config.js","./data.js","./qa-engine.js","./app.js","./features.js","./workspace.js","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
const URLS=new Set(SHELL.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(SHELL.map(url=>new Request(url,{cache:"reload"})));
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith("agri-dost-shell-")&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  const canonical=new URL(url.pathname,self.location.origin).href;
  const atHome=canonical===self.registration.scope||canonical===new URL("index.html",self.registration.scope).href;
  if(event.request.mode==="navigate"&&atHome){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match("./index.html")).then(response=>response||fetch(event.request)));
    return;
  }
  if(!URLS.has(canonical))return;
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(canonical)).then(response=>response||fetch(event.request)));
});
