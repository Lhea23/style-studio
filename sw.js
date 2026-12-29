/* Style Studio offline shell; only static app and model files are cached. */
const SHELL='style-studio-shell-v18';
const AI='style-studio-model-v01021';
const origin=new URL(self.registration.scope);
const root=origin.href;
const shellFiles=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(f=>new URL(f,root).href);
const cdn='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/';
const modelUrl='https://storage.googleapis.com/mediapipe-models/image_segmenter/hair_segmenter/float32/1/hair_segmenter.tflite';
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(SHELL);await cache.addAll(shellFiles.map(u=>new Request(u,{cache:'reload'})));await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys()){if(key.startsWith('style-studio-shell-')&&key!==SHELL)await caches.delete(key)}await self.clients.claim()})())});
function isModel(url){return url===modelUrl||url.startsWith(cdn)}
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET')return;
 if(req.mode==='navigate'&&url.origin===origin.origin&&url.pathname.startsWith(origin.pathname)){
  event.respondWith((async()=>{const c=await caches.open(SHELL);const cached=await c.match(shellFiles[0]);if(cached)return cached;return fetch(req)})());return;
 }
 if(isModel(url.href)){
  event.respondWith((async()=>{const c=await caches.open(AI);const hit=await c.match(req);if(hit)return hit;const response=await fetch(req);if(response.ok||response.type==='opaque'){try{await c.put(req,response.clone())}catch(e){/* model can still run if offline storage is full */}}return response})());return;
 }
 if(shellFiles.includes(url.href)){
  event.respondWith((async()=>{const c=await caches.open(SHELL);return (await c.match(req))||fetch(req)})());
 }
});
