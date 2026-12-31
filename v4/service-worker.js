"use strict";
const CACHE_NAME="outscreen4-v4";
const PREFIX="outscreen4-";
const BASE=new URL("./",self.registration.scope);
const SHELL=["./","./index.html","./manifest.json","./service-worker.js","./icons/icon.svg"];
const OWN_PATHS=new Set(SHELL.map(p=>new URL(p,BASE).pathname));
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE_NAME);
 const results=await Promise.allSettled(SHELL.map(path=>cache.add(path)));
 if(results[1].status!=="fulfilled")throw new Error("OUTSCREEN 4 index.html cache failed");
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE_NAME).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener("message",event=>{if(event.data?.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("fetch",event=>{
 const req=event.request;
 if(req.method!=="GET")return;
 const url=new URL(req.url);
 if(url.origin!==self.location.origin||!OWN_PATHS.has(url.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE_NAME);
  if(req.mode==="navigate"){
   try{const fresh=await fetch(req);cache.put("./index.html",fresh.clone()).catch(()=>{});return fresh}
   catch{const saved=await cache.match("./index.html");return saved||new Response("오프라인입니다. 인터넷 연결 후 다시 열어 주세요.",{headers:{"Content-Type":"text/plain; charset=utf-8"}})}
  }
  const saved=await cache.match(req);
  const network=fetch(req).then(res=>{if(res.ok)cache.put(req,res.clone()).catch(()=>{});return res}).catch(()=>null);
  if(saved){event.waitUntil(network.catch(()=>{}));return saved}
  return await network||new Response("",{status:504});
 })());
});