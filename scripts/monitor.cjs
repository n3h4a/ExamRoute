// Public catalogue documents only. Keep fingerprints, never response bodies.
const {createHash}=require('node:crypto')
const fs=require('node:fs')
const {venues,base}=require('./discovery.cjs')
const clean=url=>url.split('#')[0]
const urls=[...new Set(venues.flatMap(row=>[row[3],row[7]]).filter(Boolean).map(clean))]
const cap=12*1024*1024
async function probe(url,get=fetch){
  const parsed=new URL(url)
  if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.port)throw Error('Invalid source URL')
  const signal=AbortSignal.timeout(12000)
  try{
    const r=await get(url,{redirect:'manual',signal,headers:{'User-Agent':'ExamRoute source review (+https://github.com/n3h4a/ExamRoute)'}})
    if(r.status!==200||!r.body||Number(r.headers.get('content-length'))>cap){
      await r.body?.cancel()
      return {status:r.status!==200?'HTTP '+r.status:'Size or body limit'}
    }
    const hash=createHash('sha256')
    let bytes=0,head=''
    for await(const chunk of r.body){
      bytes+=chunk.length
      if(bytes>cap)return {status:'Size limit'}
      if(head.length<512)head+=Buffer.from(chunk).subarray(0,512).toString('latin1')
      hash.update(chunk)
    }
    if(!bytes||(/\.pdf$/i.test(parsed.pathname)&&!head.startsWith('%PDF-')))return {status:'Unexpected content'}
    return {status:'Fetched',hash:hash.digest('hex')}
  }catch{return {status:signal.aborted?'Timeout':'Fetch failed'}}
}
function compare(result,prior,now){
  const before=/^[a-f0-9]{64}$/.test(prior?.hash)?prior.hash:null
  const changed=before&&result.hash&&before!==result.hash
  return {status:result.status,hash:result.hash||before,lastChange:changed?now:prior?.lastChange||null,
    lastSuccess:result.hash?now:prior?.lastSuccess||null}
}
async function monitor(){
  const checked=new Date().toISOString()
  let previous={}
  try{
    const r=await fetch(base+'quality/sources.json?at='+Date.now(),{signal:AbortSignal.timeout(10000),redirect:'error'})
    if(r.ok)previous=(await r.json()).sources||{}
  }catch{console.warn('Previous snapshot unavailable')}
  const sources={},hosts=new Map()
  for(const url of urls){
    const host=new URL(url).host
    if(!hosts.has(host))hosts.set(host,[])
    hosts.get(host).push(url)
  }
  const queue=[...hosts.values()]
  async function worker(){
    while(queue.length){
      for(const url of queue.shift()){
        const result=await probe(url)
        sources[url]=compare(result,previous[url],checked)
        console.log(result.status,new URL(url).hostname)
      }
    }
  }
  await Promise.all(Array.from({length:4},worker))
  const snapshot={checked,compared:Object.keys(previous).length>0,sources}
  fs.mkdirSync('.local',{recursive:true})
  fs.writeFileSync('.local/sources.json',JSON.stringify(snapshot,null,2))
  console.log(urls.length,'sources,',Object.values(sources).filter(s=>s.status==='Fetched').length,'fetched')
}
if(require.main===module)monitor().catch(err=>{console.error(err);process.exitCode=1})
module.exports={probe,compare,urls,clean}
