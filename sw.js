const V="tn-v42",SHELL=["./","index.html","planner.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:"reload"})))))});
self.addEventListener("message",e=>{if(e.data==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="tn-prefs").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.origin!==self.location.origin&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
  e.respondWith(caches.match(r).then(hit=>{
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>hit||caches.match("./"));
    return hit||net;
  }));
});
self.addEventListener("push",e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={body:e.data?e.data.text():""}}
  e.waitUntil((async()=>{
    let mode="default";
    try{const r=await(await caches.open("tn-prefs")).match("sound.json");if(r)mode=(await r.json()).mode||"default"}catch(x){}
    const url=d.url||"./#strategi",cs=await clients.matchAll({type:"window",includeUncontrolled:true});
    /* app tabungan sedang terbuka: biarkan halaman memutar suara pilihan dan menampilkan toast */
    const live=cs.filter(c=>c.visibilityState==="visible"&&!/planner\.html$/.test(new URL(c.url).pathname));
    if(live.length){live.forEach(c=>c.postMessage({type:"tn-push",title:d.title||"",body:d.body||"",url}));return}
    await self.registration.showNotification(d.title||"Bismillah Nikah",{body:d.body||"",tag:d.tag||"tn",renotify:true,icon:"icon-192.png",badge:"icon-192.png",silent:mode==="mute",data:{url}});
  })());
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const url=new URL((e.notification.data&&e.notification.data.url)||"./",self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if("focus" in c){if(c.navigate)c.navigate(url);return c.focus()}}
    return clients.openWindow(url);
  }));
});
