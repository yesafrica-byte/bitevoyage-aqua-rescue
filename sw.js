'use strict';
const CACHE='bv-aqua-rescue-v1.0.0',FILES=['./','./index.html','./config.js','./engine.js','./visual.js','./app.js','./style.css','./manifest.webmanifest','./launch.html','./launch.js','./install.html','./install.js','./thumbnail.png','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-180.png','./icons/icon-maskable.png','./blogger-style.css','./blogger-bridge.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('bv-aqua-rescue-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{let r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
if(r.mode==='navigate'){e.respondWith(fetch(r).then(async res=>{if(res.ok){let c=await caches.open(CACHE);await c.put(r,res.clone())}return res}).catch(async()=>{let c=await caches.open(CACHE);return await c.match(r,{ignoreSearch:true})||await c.match('./index.html')}));return}
e.respondWith((async()=>{let c=await caches.open(CACHE),cached=await c.match(r,{ignoreSearch:true});if(cached)return cached;let res=await fetch(r);if(res.ok)await c.put(r,res.clone());return res})())});
