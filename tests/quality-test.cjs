const assert=require('node:assert/strict')
const {compare,probe,clean}=require('../scripts/monitor.cjs')
const {review,report}=require('../scripts/quality.cjs')
const {venues}=require('../scripts/discovery.cjs')
async function test(){
  const start='2030-01-01T00:00:00Z',next='2030-01-02T00:00:00Z'
  const row=venues[0].slice()
  row[10]='2030-01-01'
  const url=clean(row[3])
  const read=body=>probe(url,async(u,options)=>{
    assert.equal(options.redirect,'manual')
    return new Response(body)
  })
  const first=compare(await read('%PDF-1'),null,start)
  assert.equal(first.hash.length,64)
  assert.equal((await read('<html>blocked')).status,'Unexpected content')
  const error=await probe(url,async()=>new Response(null,{status:403}))
  assert.equal(error.status,'HTTP 403')
  assert.equal((await probe(url,async()=>new Response('big',{headers:{'content-length':13000000}}))).status,'Size or body limit')
  const failed=compare(error,first,next)
  assert.equal(failed.hash,first.hash)
  assert.equal(failed.lastSuccess,start)
  const second=compare(await read('%PDF-2'),failed,next)
  assert.equal(second.lastChange,next)
  const data={sources:{[url]:compare(await read('%PDF-2'),second,'2030-01-03T00:00:00Z')}}
  const flags=date=>review([row],data,date)[0].flags
  assert.deepEqual(flags('2030-03-31'),['Source changed'])
  assert.deepEqual(flags('2030-04-01'),['Source changed','Review due'])
  row[10]='2030-01-02'
  assert.deepEqual(flags('2030-04-01'),[])
  assert.equal(review([row],data,next)[0].score,4)
  const {rows}=report(undefined,'2030-04-01')
  assert.equal(rows.filter(r=>r.flags.includes('PIN conflict')).length,3)
  assert.equal(rows.filter(r=>r.flags.includes('Locality only')).length,20)
  assert(rows.some(r=>r.pairs.some(p=>p.reason==='Similar name')))
  assert(rows.every(r=>r.flags.includes('Review due')))
  assert(rows.every(r=>!r.pairs.some(p=>p.id===r.id)))
  console.log('Source changes, fallback, scoring, pairs and review thresholds passed')
}
test().catch(err=>{console.error(err);process.exitCode=1})
