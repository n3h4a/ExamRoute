const {DatabaseSync}=require('node:sqlite')
const fs=require('node:fs')
const path=require('node:path')
const {execFileSync}=require('node:child_process')
const {venues,ru,rtu,vm,shortNames}=require('./catalog.cjs')
const facilities={bags:'Bag storage',water:'Drinking water',toilets:'Toilets',stepfree:'Step-free entrance',parking:'Parking',waiting:'Waiting area'}
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
const key=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-')
const root=path.resolve(__dirname,'..')
const file=path.join(root,'.local','review.sqlite')
function open(filename=':memory:'){
  const db=new DatabaseSync(filename)
  db.exec(fs.readFileSync(path.join(__dirname,'schema.sql'),'utf8'))
  db.exec('BEGIN IMMEDIATE; UPDATE venues SET active=0')
  try{
    const insert=db.prepare(`INSERT INTO venues VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name,address=excluded.address,
      source_label=excluded.source_label,source_url=excluded.source_url,note=excluded.note,
      locality=excluded.locality,aliases=excluded.aliases,campus_url=excluded.campus_url,
      pin_pair=excluded.pin_pair,position=excluded.position,active=1,source_reviewed=excluded.source_reviewed`)
    venues.forEach(([name,address,label,url,note,area,alias,campus,pins,reviewed='2026-12-17'],i)=>{
      for(const link of [url,campus].filter(Boolean)){
        if(new URL(link).protocol!=='https:'||/["<>]/.test(link))throw Error('Invalid source')
      }
      if([name,address,label,note,area].some(v=>/[<>"]/.test(v)))throw Error('Unsafe catalogue text')
      if(!/^\d{4}-\d\d-\d\d$/.test(reviewed)||new Date(reviewed).toISOString().slice(0,10)!==reviewed||reviewed>today())throw Error('Invalid review date')
      insert.run(key(name),name,address,label,url,note??null,area,alias??null,campus??null,pins?JSON.stringify(pins):null,reviewed,i)
    })
    if(db.prepare('SELECT count(*) n FROM venues WHERE active=1').get().n!==venues.length)throw Error('Duplicate venue ID')
    for(const [id,label] of Object.entries(facilities))db.prepare('INSERT INTO facilities VALUES(?,?) ON CONFLICT(id) DO UPDATE SET label=excluded.label').run(id,label)
    db.exec('COMMIT')
    return db
  }catch(error){db.exec('ROLLBACK');db.close();throw error}
}
function ingest(db,issue){
  if(!Number.isSafeInteger(issue.number)||issue.number<1||issue.pull_request||issue.state!=='open')throw Error('Expected open issue')
  const body=issue.body
  if(typeof body!=='string'||body.length>220)throw Error('Invalid report')
  const parts=body.trim().split('|')
  const [tag,venue,facility,observation,day]=parts
  if(tag!=='EXAMROUTE1'||parts.length!==5||!Object.hasOwn(facilities,facility)||!/^\d{4}-\d\d-\d\d$/.test(day)
    ||day>today()||day<'2020-01-01'||!db.prepare('SELECT 1 FROM venues WHERE id=? AND active=1').get(venue))throw Error('Invalid report')
  db.prepare('INSERT INTO reports(issue,venue,facility,observation,observed) VALUES(?,?,?,?,?)').run(issue.number,venue,facility,observation,day)
}
function decide(db,number,status){
  const before=status==='withdrawn'?'approved':'pending'
  if(!['approved','rejected','withdrawn'].includes(status))throw Error('Invalid decision')
  const result=db.prepare('UPDATE reports SET status=?, reviewed=? WHERE issue=? AND status=?').run(status,today(),number,before)
  if(!result.changes)throw Error('Unknown report or invalid transition')
}
function snapshot(db){
  const rows=db.prepare('SELECT * FROM venues WHERE active=1 ORDER BY position').all()
  return {rtu,ru,vm,shortNames,facilities,
    venues:rows.map(v=>[v.name,v.address,v.source_label,v.source_url,v.note,v.locality,v.aliases,v.campus_url,JSON.parse(v.pin_pair),v.id,v.source_reviewed]),
    reports:db.prepare('SELECT * FROM published ORDER BY venue,facility,observed DESC,observation').all()}
}
function publish(db){
  const data=snapshot(db)
  const dest=path.join(root,'directory.js')
  if(fs.existsSync(dest)){
    const previous=JSON.parse(fs.readFileSync(dest,'utf8').replace(/^const publicDirectory=/,''))
    if(previous.reports.length && !db.prepare('SELECT count(*) n FROM reports').get().n){
      throw Error('No moderation database found. Restore the local database before replacing reports.')
    }
  }
  const output='const publicDirectory='+JSON.stringify(data,null,2)+'\n'
  fs.writeFileSync(dest,output)
  console.log(data.venues.length,'venues,',data.reports.length,'approved observations')
}
module.exports={open,ingest,decide,snapshot}
if(require.main===module){
  const [command,id]=process.argv.slice(2)
  fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700})
  const db=open(file)
  try{
    if(command==='build')publish(db)
    else if(command==='list')console.table(db.prepare('SELECT issue,venue,facility,observation,observed,status,reviewed FROM reports ORDER BY issue DESC').all())
    else if(!/^[1-9]\d{0,9}$/.test(id||''))throw Error('Supply a GitHub issue number')
    else if(command==='import'){
      const issue=JSON.parse(execFileSync('gh',['api','repos/n3h4a/ExamRoute/issues/'+id],{encoding:'utf8',maxBuffer:250000}))
      if(issue.number!==Number(id))throw Error('Issue mismatch')
      ingest(db,issue)
      console.log('Pending manual review')
    }else decide(db,Number(id),command)
  }finally{db.close()}
}
