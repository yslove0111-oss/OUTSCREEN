"use strict";
const CACHE="outscreen6-shell-v1";
const FILES=["./","./index.html","./manifest.json","./service-worker.js","../v4/icons/icon.svg"];
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES);await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("outscreen6-")&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("message",e=>{if(e.data?.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;const u=new URL(e.request.url);const scopePath=new URL(self.registration.scope).pathname;if(u.origin!==location.origin||!u.pathname.startsWith(scopePath))return;e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch{return await c.match(e.request)||new Response("오프라인 상태입니다.",{status:503})}})())});
