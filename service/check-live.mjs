// No writes, credentials or response bodies in logs.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const base='https://examroute-jaipur-reports.modestcondor4.chatgpt.site'
const catalog=JSON.parse(fs.readFileSync('directory.js','utf8').slice('const publicDirectory='.length))
const venues=new Set(catalog.venues.map(v=>v[9]))
const date=value=>typeof value==='string'&&/^\d{4}-\d\d-\d\d$/.test(value)&&
  Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value
async function read(path){
  const r=await fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(15000)})
  assert.equal(r.status,200,path+' returned HTTP '+r.status)
  assert(r.headers.get('cache-control')?.includes('no-store'),path+' missing no-store')
  return r
}
const health=await (await read('/health')).json()
assert(health.status==='ok'&&Object.keys(health).length===1,'Database check failed')
const response=await read('/summary')
assert.equal(response.headers.get('access-control-allow-origin'),'https://n3h4a.github.io')
const rows=await response.json()
const seen=new Set()
assert(Array.isArray(rows))
for(const r of rows){
  assert(Object.keys(r).sort().join(',')==='accounts,facility,observation,observed,reviewed,venue','Unexpected public fields')
  assert(venues.has(r.venue)&&Object.hasOwn(catalog.facilities,r.facility),'Directory mismatch')
  assert(['available','unavailable'].includes(r.observation)&&Number.isSafeInteger(r.accounts)&&r.accounts>=0)
  assert(date(r.reviewed)&&date(r.observed)&&r.reviewed>=r.observed)
  const key=JSON.stringify([r.venue,r.facility,r.observation])
  assert(!seen.has(key),'Repeated summary group')
  seen.add(key)
}
console.log('Live database reachable. Public summary validated:',rows.length,'groups')
for(const path of ['/','/mine','/admin','/dashboard','/dashboard?download=csv']){
  const res=await read(path)
  const body=await res.text()
  assert(res.headers.get('content-type')?.includes('text/html')&&body.includes('/signin-with-chatgpt?')&&!body.includes('<form'),path+' expected sign-in')
}
console.log('Signed-out report, moderation, dashboard and CSV checks passed')
