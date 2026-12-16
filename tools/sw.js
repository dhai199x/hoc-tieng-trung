// Service worker: lưu toàn bộ ứng dụng và âm thanh để học không cần mạng
const V='__VER__',CORE=__CORE__,AUDIO=__AUDIO__,CC='tt-core-'+V,AC='tt-audio';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CC).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('tt-core-')&&k!==CC)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 if(u.pathname.includes('/audio/')){e.respondWith(caches.open(AC).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;const res=await fetch(r);if(res.ok)c.put(r,res.clone());return res}));return}
 if(r.mode==='navigate'){e.respondWith(caches.match('index.html',{cacheName:CC}).then(h=>h||fetch(r)));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(h=>h||fetch(r)))});
self.addEventListener('message',e=>{if(e.data==='ds-am-thanh')e.source.postMessage({t:'ds',v:V,audio:AUDIO})});
