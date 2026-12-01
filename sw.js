const C='lean-v6',F=['./','index.html','manifest.json','icon.svg','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// only this app's own files go through the cache; sync + food search go straight to the network
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
// ---- push reminders (sent by the lean-push Cloudflare worker) ----
self.addEventListener('push',e=>{
  let m={};try{m=e.data?e.data.json():{}}catch(_){m={title:'Lean By June',body:e.data&&e.data.text()}}
  e.waitUntil(self.registration.showNotification(m.title||'Lean By June',{body:m.body||'',tag:m.tag,icon:'apple-touch-icon.png',badge:'icon-192.png',data:{url:m.url||self.registration.scope}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const url=e.notification.data?.url||self.registration.scope;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if(w.url.startsWith(self.registration.scope))return w.focus()}return clients.openWindow(url)}));
});
