const fs=require('node:fs')
const catalog=JSON.parse(fs.readFileSync('directory.js','utf8').slice('const publicDirectory='.length))
const venues=Object.fromEntries(catalog.venues.map(v=>[v[9],v[0]]))
const code=fs.readFileSync('service/worker.mjs','utf8')
  .replace('/*CATALOG*/{venues:{},facilities:{}}',()=>JSON.stringify({venues,facilities:catalog.facilities}))
  .replace('/*DASHBOARD*/',()=>fs.readFileSync('service/dashboard.mjs','utf8'))
if(require.main===module){
  const out='.local/report-service/'
  const assert=require('node:assert/strict')
  assert.equal(JSON.parse(fs.readFileSync(out+'.openai/hosting.json','utf8')).d1,'DB')
  // Refuse to overwrite previously applied SQL or package a missing migration.
  const sql=folder=>fs.readdirSync(folder).filter(n=>n.endsWith('.sql')).sort()
  const migrations=sql('service')
  const normal=file=>fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
  for(const name of sql(out+'drizzle')){
    assert(migrations.includes(name),'Missing service migration '+name)
    assert.equal(normal('service/'+name),normal(out+'drizzle/'+name),'Changed migration '+name)
  }
  fs.writeFileSync(out+'worker/index.js',code)
  for(const dir of ['dist/server','dist/.openai','dist/drizzle'])fs.mkdirSync(out+dir,{recursive:true})
  fs.copyFileSync(out+'worker/index.js',out+'dist/server/index.js')
  fs.copyFileSync(out+'.openai/hosting.json',out+'dist/.openai/hosting.json')
  for(const file of migrations){
    fs.copyFileSync('service/'+file,out+'drizzle/'+file)
    fs.copyFileSync('service/'+file,out+'dist/drizzle/'+file)
  }
}
module.exports=code
