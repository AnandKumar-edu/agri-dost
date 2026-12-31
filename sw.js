/* Versioned app-shell cache: no questions, field notes, model calls or external resources cached. */
const CACHE="agri-dost-shell-v5.0.0";
const SHELL=["./index.html","./style.css","./api-config.js","./data.js","./qa-engine.js","./app.js","./features.js","./workspace.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./visual-guides.js","./visual-ui.js","./farm-profile.js","./ux-ui.js","./crop-check.js","./crop-check-ui.js","./media/farm-0.webp","./media/farm-1.webp","./media/farm-2.webp","./media/farm-3.webp","./media/farm-4.webp","./media/farm-5.webp","./media/farm-6.webp","./media/farm-7.webp","./media/farm-8.webp","./media/farm-9.webp","./media/farm-10.webp","./media/farm-11.webp","./media/farm-12.webp","./media/farm-13.webp","./media/farm-14.webp","./media/farm-15.webp","./media/farm-16.webp","./media/farm-17.webp","./media/farm-18.webp","./media/farm-19.webp","./media/farm-20.webp","./media/farm-21.webp","./media/farm-22.webp","./media/farm-23.webp","./media/farm-24.webp","./media/farm-25.webp","./media/farm-26.webp","./media/farm-27.webp","./media/farm-28.webp","./media/farm-29.webp","./media/farm-30.webp","./media/farm-31.webp","./media/farm-32.webp","./media/farm-33.webp","./media/farm-34.webp","./media/farm-35.webp","./media/farm-36.webp","./media/farm-37.webp","./media/farm-38.webp","./media/wheat-guide.mp4","./media/wheat-guide.webm","./media/rice-guide.mp4","./media/rice-guide.webm","./media/soil-guide.mp4","./media/soil-guide.webm","./media/drip-guide.mp4","./media/drip-guide.webm","./media/tomato-guide.mp4","./media/tomato-guide.webm","./media/cover-guide.mp4","./media/cover-guide.webm"];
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
  event.respondWith((async()=>{
    const response=await (await caches.open(CACHE)).match(canonical);
    const range=event.request.headers.get("Range");
    if(response&&range&&/\/media\/(?:wheat|rice|soil|drip|tomato|cover)-guide\.(mp4|webm)$/.test(url.pathname)){
      const bytes=await response.arrayBuffer(),m=/^bytes=(\d*)-(\d*)$/.exec(range);
      if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+bytes.byteLength}});
      const start=m[1]?Number(m[1]):Math.max(0,bytes.byteLength-Number(m[2]));
      const end=m[1]&&m[2]?Math.min(Number(m[2]),bytes.byteLength-1):bytes.byteLength-1;
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=bytes.byteLength)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+bytes.byteLength}});
      return new Response(bytes.slice(start,end+1),{status:206,headers:{"Content-Type":url.pathname.endsWith(".webm")?"video/webm":"video/mp4","Content-Range":"bytes "+start+"-"+end+"/"+bytes.byteLength,"Content-Length":String(end-start+1),"Accept-Ranges":"bytes"}});
    }
    return response||fetch(event.request);
  })());
});
