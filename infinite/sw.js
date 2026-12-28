/* 인터넷이 없을 때도 무한 노트를 열 수 있게 화면을 이 기기에 담아 둠. 인터넷이 되면 늘 새것을 먼저 받음. 노트 내용은 여기 담지 않음(IndexedDB) */
const C = "infnote-1", BIN = "index.html.bin", LIB = u => u.startsWith("https://cdn.jsdelivr.net/npm/pdfjs-dist@"), anon = u => new Request(u, {mode:"cors", credentials:"omit"});
self.addEventListener("install", e=>e.waitUntil((async ()=>{ const c = await caches.open(C); await c.addAll(["./", BIN].map(u=>new Request(u, {cache:"no-cache"}))); await self.skipWaiting(); })()));
self.addEventListener("activate", e=>e.waitUntil((async ()=>{ for(const k of await caches.keys()) if(k.startsWith("infnote-") && k!==C) await caches.delete(k); await self.clients.claim(); })()));
async function lib(u){ const c = await caches.open(C), h = await c.match(u); if(h) return h; const r = await fetch(anon(u)); if(r.ok) await c.put(u, r.clone()); return r; }
async function fresh(e, key){
  const c = await caches.open(C), old = await c.match(key), net = fetch(e.request).then(async r=>{ if(r.ok) await c.put(key, r.clone()); return r; }); e.waitUntil(net.catch(()=>{})); if(!old) return net;
  return Promise.race([net.then(r=>r.ok ? r : old, ()=>old), new Promise(r=>setTimeout(()=>r(old), 5000))]);      /* 인터넷이 느리면 5초만 기다리고 담아 둔 것으로 */
}
self.addEventListener("fetch", e=>{
  const q = e.request, u = new URL(q.url); if(q.method!=="GET" || q.headers.has("range")) return; if(LIB(u.href)){ e.respondWith(lib(u.href)); return; }
  if(u.origin!==location.origin) return; const base = new URL("./", location.href).pathname; if(q.mode==="navigate" && (u.pathname===base || u.pathname===base + "index.html")) e.respondWith(fresh(e, "./")); else if(u.pathname===base + BIN) e.respondWith(fresh(e, BIN));
});
