const reportsOrigin='https://examroute-jaipur-reports.modestcondor4.chatgpt.site'
let liveReports=[]
let reportState='Checking for reviewed reports…'
async function refreshReports(){
  try{
    const response=await fetch(reportsOrigin+'/summary',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8000)})
    if(!response.ok)throw Error()
    const rows=await response.json()
    if(!Array.isArray(rows)||!rows.every(r=>r&&Object.hasOwn(publicDirectory.facilities,r.facility)&&
        ['available','unavailable'].includes(r.observation)&&/^\d{4}-\d\d-\d\d$/.test(r.observed)&&
        /^\d{4}-\d\d-\d\d$/.test(r.reviewed)))throw Error()
    liveReports=rows
    reportState='Reviewed reports loaded.'
  }catch{
    liveReports=[]
    reportState='Live reports unavailable. Reconnect to check facilities.'
  }
  document.querySelectorAll('.card .facilityPanel').forEach(panel=>{
    panel.replaceWith(facilityPanel(publicDirectory.venues[panel.closest('.card').dataset.id]))
  })
}
if(typeof window!=='undefined'){
  window.addEventListener('online',refreshReports)
  window.addEventListener('offline',refreshReports)
  window.addEventListener('pageshow',refreshReports)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshReports()})
}
function facilityStatus(rows,day){
  if(!rows.length)return 'No reports'
  const recent=rows.filter(r=>{
    const age=Date.parse(day)-Date.parse(r.observed)
    return age>=0 && age<=90*86400000
  })
  if(!recent.length)return 'Out of date'
  if(new Set(recent.map(r=>r.observation)).size>1)return 'Conflicting reports'
  return recent[0].observation==='available'?'Reported available':'Reported unavailable'
}
function facilityPanel(row){
  const id=row[9]
  const observations=liveReports.filter(r=>r.venue===id)
  const date=new Date(Date.now()+19800000).toISOString().slice(0,10)
  const evidence=row[8]?'Conflicting PINs':row[7]?'Additional campus source':row[3].includes('examstay.com')?'Third-party directory':'Institutional listing'
  const panel=document.createElement('div')
  panel.className='facilityPanel'
  const title=document.createElement('strong')
  title.textContent='Facilities · Community observations'
  const info=document.createElement('small')
  info.textContent='Address evidence · '+evidence+' · Sources checked '+row[10]
  panel.append(info,title)
  for(const [code,label] of Object.entries(publicDirectory.facilities)){
    const group=observations.filter(r=>r.facility===code)
    const line=document.createElement('div')
    const field=document.createElement('span')
    field.textContent=label
    const status=document.createElement('b')
    status.textContent=reportState==='Reviewed reports loaded.'?facilityStatus(group,date):'Unknown'
    line.append(field,status)
    if(group.length){
      const details=document.createElement('small')
      details.textContent='Latest observation '+group[0].observed+' · Latest review '+group.map(r=>r.reviewed).sort().at(-1)
      line.append(details)
    }
    panel.append(line)
  }
  const note=document.createElement('small')
  note.textContent=reportState+' Reports older than 90 days expire. No reports means unknown. Confirm facilities with the organiser for your shift.'
  panel.append(note)
  return panel
}
if(typeof module!=='undefined')module.exports={facilityStatus}
