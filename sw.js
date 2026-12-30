const DIR=new URL(self.registration.scope).pathname,CACHE='ankira-perso:'+DIR+':v1.0.4';
const STATIC=['./','./index.html','./config.js','./questionnaire.js','./app.js','./style.css','./logo.jpg','./mascotte-bilan.webp','./expertise-ankira.webp','./icon-192.png','./icon-512.png','./manifest.webmanifest','./DMSans_400Regular.woff','./DMSans_700Bold.woff','./Lora_700Bold.woff'].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(STATIC)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ankira-perso:'+DIR+':')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!STATIC.includes(e.request.url))return;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const hit=await c.match(e.request);
  if(hit)return hit;
  return fetch(e.request)
 }));
});
