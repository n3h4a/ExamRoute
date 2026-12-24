const {venues}=require('./discovery.cjs')
const {clean,urls}=require('./monitor.cjs')
const fs=require('node:fs')
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const day=now=>new Date(Date.parse(now)+19800000).toISOString().slice(0,10)
function review(rows,snapshot,now){
  const today=day(now)
  return rows.map(row=>{
    const [name,address,label,url,,area,,campus,pins,id,date]=row
    const age=(Date.parse(today)-Date.parse(date))/86400000
    if(!Number.isInteger(age)||age<0||new Date(date).toISOString().slice(0,10)!==date)throw Error('Invalid review date for '+id)
    const local=norm(address)===norm(area)
    const fields=[['Locality',!!area],['Address beyond locality',!local],['Undisputed PIN',!pins&&/\b\d{6}\b/.test(address)],['Numbered gate',/\bgate\s*\d/i.test(address)]]
    const links=[url,campus].filter(Boolean).map(href=>{
      const evidence=snapshot.sources[clean(href)]
      return {href,status:evidence?.status||'Unchecked',changed:!!evidence?.lastChange&&day(evidence.lastChange)>date}
    })
    const pairs=[]
    for(const other of rows){
      if(other[9]===id)continue
      const a=norm(name),b=norm(other[0])
      const reason=a.startsWith(b)||b.startsWith(a)?'Similar name':
        !local&&norm(other[1])!==norm(other[5])&&norm(address)===norm(other[1])?'Shared address':''
      if(reason)pairs.push({reason,name:other[0],id:other[9]})
    }
    const flags=[]
    if(pins)flags.push('PIN conflict')
    if(links.some(l=>l.changed))flags.push('Source changed')
    if(links.some(l=>l.status!=='Fetched'&&l.status!=='Unchecked'))flags.push('Check link')
    if(age>=90)flags.push('Review due')
    if(local)flags.push('Locality only')
    if(pairs.length)flags.push('Compare listings')
    return {id,name,address,area,date,age,label,links,pairs,flags,score:fields.filter(f=>f[1]).length,missing:fields.filter(f=>!f[1]).map(f=>f[0])}
  }).sort((a,b)=>b.flags.length-a.flags.length||a.score-b.score||a.name.localeCompare(b.name,'en'))
}
function report(snapshot={sources:{}},now=new Date().toISOString()){
  const rows=review(venues,snapshot,now)
  const sources=Object.fromEntries(urls.filter(u=>snapshot.sources[u]).map(u=>[u,snapshot.sources[u]]))
  return {asOf:day(now),checked:snapshot.checked||null,compared:!!snapshot.compared,sources,rows}
}
function writeSummary(data){
  const warnings=Object.values(data.sources).filter(s=>s.status!=='Fetched').length
  const stats=['PIN conflict','Review due','Source changed','Compare listings','Locality only'].map(f=>f+' · '+data.rows.filter(row=>row.flags.includes(f)).length)
  console.log(stats.join(', '),warnings,'source checks need review')
  if(process.env.GITHUB_STEP_SUMMARY&&data.checked){
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,['## Directory review',...stats.map(s=>'- '+s),'- Source requests needing review · '+warnings,'','[Public review queue](https://n3h4a.github.io/ExamRoute/quality/)',''].join('\n'))
    if(warnings||data.rows.some(r=>r.flags.includes('Review due')||r.flags.includes('Source changed')))console.log('::warning::Check source availability, changes and review dates in the directory review summary')
  }
}
module.exports={review,report,writeSummary}
