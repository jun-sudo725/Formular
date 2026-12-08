// Offline Cache. Die Seite selbst kommt immer zuerst aus dem Netz (damit Updates sofort da sind),
// ohne Internet aus dem Speicher. Übrige Dateien: zuerst Speicher, im Hintergrund aktualisieren.
const C='neuwagen-v11',FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-180.png','icon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const isPage=r.mode==='navigate'||/\/$|index\.html$/.test(new URL(r.url).pathname);
  if(isPage){e.respondWith(caches.open(C).then(async c=>{try{const n=await Promise.race([fetch(r,{cache:'no-store'}),new Promise((_,j)=>setTimeout(j,5000))]);if(n&&n.ok){c.put(r,n.clone());return n}}catch(x){}return (await c.match(r,{ignoreSearch:true}))||(await c.match('index.html'))||fetch(r)}));return}
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(x=>{if(x&&x.ok)c.put(r,x.clone());return x}).catch(()=>hit);
    return hit||net}))});
