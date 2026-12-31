// 화면 파일은 휴대폰에 보관해 인터넷 없이도 열린다. 새 버전은 다음에 열 때 적용된다. 시트 요청(POST)은 건드리지 않는다.
const C="mandal-1",F=["./","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));skipWaiting()});
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener("fetch",e=>{
 const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 if(u.origin!==location.origin&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
 e.respondWith(caches.open(C).then(async c=>{
  const key=e.request.mode==="navigate"?"./":e.request,old=await c.match(key);
  const net=fetch(e.request).then(r=>{if(r.ok||r.type==="opaque")c.put(key,r.clone());return r});
  if(old){e.waitUntil(net.catch(()=>{}));return old}return net}));
});
