/* garde la page dans le téléphone pour jouer sans réseau */
const C='mots-couverts-be261e0335', F=['./','icone.svg','icone.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mots-couverts-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET'||new URL(e.request.url).origin!=location.origin)return;
  const page=e.request.mode=='navigate', cle=page?'./':e.request;
  /* le réseau d'abord (3 s), sinon la copie gardée */
  e.respondWith(new Promise(ok=>{
    let fini=false; const garde=()=>caches.match(cle,{ignoreSearch:true});
    const t=setTimeout(async()=>{const r=await garde();if(r&&!fini){fini=true;ok(r)}},3000);
    (page?fetch(e.request.url,{cache:'no-cache'}):fetch(e.request)).then(async r=>{clearTimeout(t);if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(cle,c))}else{const g=await garde();if(g)r=g}if(!fini){fini=true;ok(r)}})
      .catch(async()=>{clearTimeout(t);const r=await garde();if(!fini){fini=true;ok(r||Response.error())}});
  }));
});
