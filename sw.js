const version = 'examroute-shell-7'
const shell = ['./','./index.html','./style.css','./directory.js','./facilities.js','./activity.js','./app.js','./planner.js','./guide.js','./exams.js','./manifest.webmanifest','./icon-192.png','./icon-512.png']
const assets = new Set(shell.map(path => new URL(path,self.registration.scope).href))
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(version).then(cache=>cache.addAll(shell)))
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key.startsWith('examroute-shell-') && key!==version) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  url.search=''
  url.hash=''
  if(event.request.method!=='GET'||!assets.has(url.href))return
  event.respondWith(caches.open(version).then(async cache=>
    (await cache.match(url.href))||fetch(event.request)))
})
