const prefix='linear-lab-'+self.registration.scope+'-'
const cacheName=prefix+'1.0.0'
const shell=['index.html','css/style.css','js/app.js','js/animation.js','js/explanations.js','js/math.js','js/visualization.js','js/offline.js','manifest.webmanifest','assets/icon-192.png','assets/icon-512.png','assets/icon-180.png']
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll(shell.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
  const path=url.href.slice(self.registration.scope.length).split('?')[0]||'index.html'
  if(shell.includes(path)) event.respondWith(caches.open(cacheName).then(async cache=>
    (await cache.match(new URL(path,self.registration.scope)))||fetch(event.request)))
})
