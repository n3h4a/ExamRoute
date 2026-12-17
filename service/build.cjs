const fs=require('node:fs')
const catalog=JSON.parse(fs.readFileSync('directory.js','utf8').slice('const publicDirectory='.length))
const venues=Object.fromEntries(catalog.venues.map(v=>[v[9],v[0]]))
const code=fs.readFileSync('service/worker.mjs','utf8')
  .replace('/*CATALOG*/{venues:{},facilities:{}}',()=>JSON.stringify({venues,facilities:catalog.facilities}))
  .replace('/*DASHBOARD*/',()=>fs.readFileSync('service/dashboard.mjs','utf8'))
if(require.main===module){
  const out='.local/report-service/'
  fs.writeFileSync(out+'worker/index.js',code)
  for(const file of fs.readdirSync('service').filter(name=>name.endsWith('.sql'))){
    fs.copyFileSync('service/'+file,out+'drizzle/'+file)
  }
}
module.exports=code
