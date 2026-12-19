const assert=require('node:assert/strict')
const {readTrips,storeTrips}=require('../storage.js')
const directory=new Set(['JEC','JECRC'])
const load=raw=>readTrips(raw,directory,new Map())
const legacy={report:'2030-12-31T22:30',buffer:'0',travel:'15',done:[0]}
const draft={report:'',buffer:'30',travel:'',done:[],privateAddress:'Gate 2'}
const good=[['JEC',legacy],['Private',draft]]
assert.deepEqual([...load(JSON.stringify(good)).plans],good)
assert.equal(load(null).skipped,0)
for(const bad of ['{}','false','null','[',''])assert.equal(load(bad).skipped,1)
for(const entry of [null,{},['JEC',legacy],['Unknown',legacy],['JECRC',{...legacy,done:[8]}],['JECRC',{...legacy,report:'2030-02-30T10:00'}]]){
  const result=load(JSON.stringify([good[0],entry,good[1]]))
  assert.equal(result.skipped,1)
  assert.deepEqual([...result.plans],good)
}
const damaged=load(JSON.stringify([['JEC',{...legacy,journey:{eta:-1}}]]))
assert.equal(damaged.skipped,1)
assert.deepEqual(damaged.plans.get('JEC'),legacy)
let raw='broken'
const storage={getItem:()=>raw,setItem:(key,s)=>{raw=s}}
assert.throws(()=>storeTrips(storage,'trips',new Map()))
assert.equal(raw,'broken')
raw=null
storeTrips(storage,'trips',new Map(good))
assert.deepEqual([...load(raw).plans],good)
console.log('Legacy, private, damaged and duplicate trip recovery passed')
