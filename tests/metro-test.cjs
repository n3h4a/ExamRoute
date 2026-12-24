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
const network=require('../rail.js')(metroStops,distanceKm)
const fare=[0,10,10,15,15,15,25,25,25,30,30]
for(const mode of ['first','last'])for(let start=0;start<11;start++){
  const all=network.paths(start,mode)
  for(const r of all){
    assert.deepEqual(r,network.paths(start,mode,r.exit))
    assert.deepEqual(r.path.map(i=>metroStops[i]),ride(start,r.exit))
    assert.equal(r.fare,fare[Math.abs(start-r.exit)])
    assert.equal(r.minutes===0,start===r.exit)
  }
  for(const point of campusPoints)for(const limit of [10,15,25,30]){
    const routes=network.compare(start,point,mode,limit)
    assert(routes.some(r=>r.exit===start))
    assert(routes.every((r,i)=>r.fare<=limit&&(!i||r.km>=routes[i-1].km)))
    for(const r of all.filter(r=>r.fare<=limit)){
      const km=distanceKm(metroStops[r.exit],point)
      const dominated=all.some(o=>o.minutes<=r.minutes&&o.fare<=r.fare&&distanceKm(metroStops[o.exit],point)<=km&&
        (o.minutes<r.minutes||o.fare<r.fare||distanceKm(metroStops[o.exit],point)<km))
      assert.equal(routes.some(o=>o.exit===r.exit),!dominated)
    }
  }
}
assert.equal(network.paths(0,'first',10).minutes,34)
assert.equal(network.paths(10,'first',0).minutes,35)
assert.equal(network.paths(10,'last',0).minutes,28)
assert.equal(network.paths(6,'last',10).board,1358)
assert.throws(()=>network.paths(-1,'last',0))
assert.throws(()=>network.paths(1,'invalid',0))
console.log('242 Dijkstra/A* route comparisons and 704 campus budget scenarios passed')
