const CACHE='zaad-v7';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('zaad-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url),local=u.origin===self.location.origin,api=['api.alquran.cloud','alquran.api.islamic.network'].includes(u.hostname);
 // QCF assets have their own verified, cache-first storage controlled by the reader.
 if(u.pathname.includes('quran-library')&&(u.pathname.includes('/mushaf/')||u.pathname.includes('/fonts/pages/')))return;
 if(!local&&!api&&!['raw.githubusercontent.com','cdn.jsdelivr.net'].includes(u.hostname))return;
 const network=async()=>{const r=await fetch(e.request);if(r.ok){const c=await caches.open(CACHE);try{await c.put(e.request,r.clone())}catch{}}return r};
 const backup=async()=>await caches.match(e.request)||(e.request.mode==='navigate'?await caches.match('./index.html'):null)||new Response('Offline',{status:503});
 e.respondWith(api?(async()=>await caches.match(e.request)||await network().catch(backup))():network().catch(backup));
});
