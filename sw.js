/* Broasté closing — offline cache. Har update par V badlo. */
const V='br-v1',FONTS='br-fonts';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./icon-maskable.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('br-')&&x!==V&&x!==FONTS).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com'){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{const c=res.clone();caches.open(FONTS).then(x=>x.put(r,c));return res}).catch(()=>new Response('',{status:504}))));return}
 if(u.origin!==location.origin)return;
 const nav=r.mode==='navigate',key=nav?'./index.html':r;
 e.respondWith(caches.open(V).then(c=>c.match(key,{ignoreSearch:nav}).then(hit=>{
  const upd=fetch(nav?new Request('./index.html',{cache:'no-cache'}):new Request(r,{cache:'no-cache'})).then(res=>{if(res.ok)c.put(key,res.clone());return res});
  if(hit){e.waitUntil(upd.catch(()=>{}));return hit}
  return upd.catch(()=>c.match('./index.html'));
 })));
});
