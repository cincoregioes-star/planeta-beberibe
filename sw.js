/* rede primeiro (o jogo sempre atualizado); sem internet, usa o que já foi aberto */
const C='beberibe-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
 e.respondWith(fetch(r).then(x=>{if(x.status===200){const c=x.clone();e.waitUntil(caches.open(C).then(k=>k.put(r,c)).catch(()=>{}))}return x})
  .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||Response.error())))});
