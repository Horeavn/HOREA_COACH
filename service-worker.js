const CACHE='horea-coach-shell-v1';
const ASSETS=['./','./index.html','./css/style.css','./js/app.js','./js/StorageManager.js','./js/CoachManager.js','./js/PdfManager.js','./manifest.json','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('horea-coach-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(async()=>{const c=await caches.open(CACHE);return (await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?await c.match('./index.html'):Response.error())||Response.error();}));});
