/* Broasté closing — offline cache. Har update par V badlo. */
const V='br-v27',FONTS='br-fonts';
const SHELL=['./','./index.html','./style.css?v=25','./app.js?v=25','./config.js?v=6','./i18n.js?v=25','./manifest.json?v=2','./icon-192.png?v=2','./icon-512.png?v=2','./icon-maskable.png?v=2','./apple-touch-icon.png?v=2','./archivo.woff2','./anton.woff2','./logo.png','./logo-white.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('br-')&&x!==V&&x!==FONTS).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com'){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{const c=res.clone();caches.open(FONTS).then(x=>x.put(r,c));return res}).catch(()=>new Response('',{status:504}))));return}
 if(u.origin!==location.origin||u.pathname.endsWith('/version.txt'))return;
 const nav=r.mode==='navigate',key=nav?'./index.html':r;
 /* naya version foran: pehle internet, na mile to phone ki copy */
 e.respondWith(fetch(nav?new Request('./index.html',{cache:'no-cache'}):new Request(r,{cache:'no-cache'})).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(key,c))}return res}).catch(()=>caches.open(V).then(c=>c.match(key,{ignoreSearch:nav}).then(h=>h||c.match('./index.html')))));
});
