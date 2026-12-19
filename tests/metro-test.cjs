const assert=require('node:assert/strict')
const {metroStops,campusPoints,distanceKm,stationOrder,ride}=require('../metro.js')
const data=JSON.parse(require('node:fs').readFileSync('directory.js','utf8').slice('const publicDirectory='.length))
const ids=campusPoints.flatMap(p=>p[4])
assert.equal(new Set(ids).size,10)
for(const id of ids)assert.ok(data.venues.some(v=>v[9]===id))
for(const p of [...metroStops,...campusPoints]){
  assert.ok(p[1]>26.7&&p[1]<27.1&&p[2]>75.7&&p[2]<75.95)
  assert.match(p[3],/^[NW]\d+$/)
  assert.equal(distanceKm(p,p),0)
  const order=stationOrder(p)
  assert.equal(order.length,11)
  assert.ok(order.every((r,i)=>!i||r.km>=order[i-1].km))
}
assert.ok(Math.abs(distanceKm(['',0,0],['',0,1])-111.195)<.001)
for(let i=0;i<11;i++)for(let j=0;j<11;j++){
  const line=ride(i,j)
  assert.equal(line[0],metroStops[i])
  assert.equal(line.at(-1),metroStops[j])
  assert.equal(line.length,Math.abs(i-j)+1)
  assert.deepEqual(line,ride(j,i).reverse())
}
console.log('Campus IDs, distances and 121 station pairs passed')
