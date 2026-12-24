const {collect}=require('./feedback.cjs')
const fs=require('node:fs')
const path=require('node:path')
async function publish(){
  let snapshot=null
  try{
    const counts=await collect()
    snapshot={asOf:new Date().toISOString(),counts}
    console.log(counts.responses,'valid public responses')
  }catch{
    console.warn('::warning::Feedback unavailable. No partial counts published.')
  }
  fs.writeFileSync(path.join(process.env.RELEASE_DIR,'analytics/feedback.json'),JSON.stringify(snapshot))
}
publish().catch(error=>{console.error(error.message);process.exitCode=1})
