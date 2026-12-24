const assert=require('node:assert/strict')
const {build,base,venues}=require('../scripts/discovery.cjs')
const pages=build(),xml=pages.get('sitemap.xml')
assert.equal(pages.size,venues.length+3)
assert.equal((pages.get('exams/').match(/<article id=/g)||[]).length,16)
for(const [route,html] of pages){
  if(route==='sitemap.xml')continue
  assert(html.includes('<link rel="canonical" href="'+base+route+'">'))
  assert.equal((html.match(/<h1>/g)||[]).length,1)
  for(const [,href] of html.matchAll(/<a href="([^"]+)"/g)){
    const dest=new URL(href,base+route)
    if(dest.origin!==new URL(base).origin)continue
    assert(dest.href.startsWith(base))
    const key=dest.pathname.slice(new URL(base).pathname.length)
    assert(!key||key==='demo/'||key==='quality/'||pages.has(key),href)
  }
}
for(const row of venues){
  const id=row[9],route='venues/'+id+'/',html=pages.get(route)
  assert(pages.get('venues/').includes('href="'+id+'/"'))
  assert(html.includes('href="../../#'+id+'"'))
  assert(html.includes(encodeURIComponent(base+route)))
  assert.equal(html.includes('noindex'),row[1]===row[5])
  assert.equal(xml.includes('<loc>'+base+route+'</loc>'),row[1]!==row[5])
  if(row[8])assert(html.includes('Sources disagree'))
}
console.log(venues.length+' venue pages checked, '+(xml.match(/<loc>/g)||[]).length+' sitemap entries')
