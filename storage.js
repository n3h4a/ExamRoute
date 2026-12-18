// Read one record at a time so a malformed entry cannot hide subsequent trips.
// Do not rewrite the source on load. Valid legacy records keep their original shape.
function readTrips(raw,directory,guides){
  const validate=typeof module==='undefined'?restorePreview:require('./backup.js').restorePreview
  const plans=new Map()
  let rows,skipped=0
  try{
    rows=JSON.parse(raw??'[]')
    if(!Array.isArray(rows))throw Error('Expected trip list')
  }catch{return {plans,skipped:1}}
  for(const entry of rows){
    try{
      validate({saved:[],trips:[entry]},new Map(),new Set(),directory,guides)
      const [key,p]=entry
      if(plans.has(key))throw Error('Repeated key')
      const j=p.journey
      if(j!==undefined){
        const timestamp=n=>Number.isSafeInteger(n)&&n>0&&n<9e12
        if(!j||!timestamp(j.start)||!timestamp(j.eta)||j.eta<j.start||
          (j.end!==undefined&&(!timestamp(j.end)||j.end<j.start))){
          delete p.journey
          skipped++
        }
      }
      plans.set(key,p)
    }catch{skipped++}
  }
  return {plans,skipped}
}
function storeTrips(storage,key,plans){
  const raw=storage.getItem(key)
  if(raw!==null){
    let old
    try{old=JSON.parse(raw)}catch{old=null}
    if(!Array.isArray(old)||old.some(entry=>!Array.isArray(entry)||entry.length!==2))throw Error('Malformed storage')
  }
  storage.setItem(key,JSON.stringify([...plans]))
}
if(typeof module!=='undefined')module.exports={readTrips,storeTrips}
