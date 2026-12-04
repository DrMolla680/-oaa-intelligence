// OAA service worker. To release an update: change VERSION, redeploy. Old caches are deleted automatically.
const VERSION='3.0.0';
const CACHE='oaa-shell-'+VERSION;
const SHELL=['./','./index.html','./manifest.webmanifest','./stage2.css','./stage2.js','./themes.css','./profile.js','./onboarding.js','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('oaa-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(caches.match('./index.html',{cacheName:CACHE}).then(m=>m||fetch(r)));return}
  e.respondWith(caches.match(r,{cacheName:CACHE,ignoreSearch:true}).then(m=>m||fetch(r)));
});
