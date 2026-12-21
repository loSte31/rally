// Only static files under this repository. No maps, API calls or shared replays.
const root=self.registration.scope, prefix='arc:'+root, version=prefix+'19.3';
const assets=['index.html','config.json','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png','privacy.html'].map(p=>new URL(p,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version);
 await c.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);url.search='';url.hash='';
 const key=url.href===root?assets[0]:url.href;
 if(!assets.includes(key))return;
 e.respondWith((async()=>{
  const c=await caches.open(version);
  try{
   const res=await fetch(e.request,{cache:'no-cache'});
   if(res.ok&&!res.redirected){try{await c.put(key,res.clone())}catch{}return res}
   return (await c.match(key))||res
  }catch{return (await c.match(key))||Response.error()}
 })())
});
