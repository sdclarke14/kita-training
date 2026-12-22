// Opens the app from the phone first, then quietly fetches a newer copy for next time.
const CACHE="kita-v1",CSS="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Gabarito:wght@600;800&display=swap";
const FILES=["./","manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
const ROOT=new URL("./",self.location).href;
async function fonts(c){try{const r=await fetch(CSS);if(!r.ok)return;await c.put(CSS,r.clone());
 const urls=[...new Set((await r.text()).match(/https:\/\/fonts\.gstatic\.com\/[^)"']+/g)||[])];await Promise.all(urls.map(u=>c.add(u).catch(()=>{})))}catch{}}
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})));await fonts(c);await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("kita-")&&k!=CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!="GET")return;const u=new URL(r.url);
 const page=r.mode=="navigate"&&(u.origin+u.pathname==ROOT||u.origin+u.pathname==ROOT+"index.html");
 const file=FILES.slice(1).some(f=>ROOT+f==u.href),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(!page&&!file&&!font)return;
 const key=page?ROOT:u.href,cached=caches.open(CACHE).then(c=>c.match(key));
 const fresh=()=>fetch(font?new Request(u.href,{mode:"cors",credentials:"omit"}):page?new Request(ROOT,{cache:"no-cache"}):r).then(async x=>{if(x.ok&&!x.redirected)await(await caches.open(CACHE)).put(key,x.clone());return x});
 // a web address with extra settings on it asks the network first
 if(page&&u.search){e.respondWith(fetch(r).catch(async()=>await cached||Response.error()));return}
 if(font){e.respondWith(cached.then(x=>x||fresh()));return}
 const net=fresh();e.waitUntil(net.catch(()=>{}));e.respondWith(cached.then(x=>x||net))});
