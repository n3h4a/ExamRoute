const version = 'examroute-shell-34'
const shell = ['./','./index.html','./style.css','./jaipur.svg','./directory.js','./facilities.js','./activity.js','./app.js','./timing.js','./risk.js','./storage.js','./planner.js','./guide.js','./venue-model.js','./retrieval.js','./reader.js','./study.js','./backup.js','./exams.js','./rail.js','./metro.js','./language.js','./launch.js','./family.js','./manifest.webmanifest','./icon-192.png','./icon-512.png']
const optional = new Set(['./vendor/eng.traineddata.gz','./vendor/hin.traineddata.gz','./vendor/pdf.min.mjs','./vendor/pdf.renderer.min.mjs','./vendor/pdf.worker.min.mjs','./vendor/tesseract-core-lstm.wasm.js','./vendor/tesseract.min.js','./vendor/worker.min.js'].map(path=>new URL(path,self.registration.scope).href))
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
  if(event.request.method!=='GET'||(!assets.has(url.href)&&!optional.has(url.href)))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    const hit=await cache.match(url.href)
    if(hit)return hit
    const response=await fetch(event.request)
    if(response.ok && optional.has(url.href))await cache.put(url.href,response.clone()).catch(()=>{})
    return response
  })())
})
