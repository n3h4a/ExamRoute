const reportsOrigin='https://examroute-jaipur-reports.modestcondor4.chatgpt.site'
let liveReports=[]
let refreshNumber=0
let reportState='Checking for reviewed reports…'
async function refreshReports(){
  const request=++refreshNumber
  try{
    const response=await fetch(reportsOrigin+'/summary',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(8000)})
    if(!response.ok)throw Error()
    const rows=await response.json()
    if(request!==refreshNumber)return
    if(!Array.isArray(rows)||!rows.every(r=>r&&Object.hasOwn(publicDirectory.facilities,r.facility)&&
        publicDirectory.venues.some(v=>v[9]===r.venue)&&Number.isSafeInteger(r.accounts)&&r.accounts>=0&&
        ['available','unavailable'].includes(r.observation)&&/^\d{4}-\d\d-\d\d$/.test(r.observed)&&
        /^\d{4}-\d\d-\d\d$/.test(r.reviewed)))throw Error()
    liveReports=rows
    reportState='Reviewed reports loaded.'
  }catch{
    if(request!==refreshNumber)return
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
function facilityEvidence(rows,day){
  const recent=rows.filter(r=>{
    const age=Date.parse(day)-Date.parse(r.observed)
    return age>=0 && age<=90*86400000 && r.accounts!==0
  })
  const count=value=>recent.reduce((n,r)=>n+(r.observation===value?(r.accounts??1):0),0)
  const yes=count('available'),no=count('unavailable')
  const status=!rows.length?'No reports':!recent.length?'Out of date':
    yes&&no?'Conflicting reports':yes?'Reported available':'Reported unavailable'
  return {yes,no,status,latest:rows.map(r=>r.observed).sort().at(-1)}
}
function facilityStatus(rows,day){return facilityEvidence(rows,day).status}
function feedbackLink(row){
  const link=element('a','Share what you found ↗')
  link.href=reportsOrigin+'/?venue='+encodeURIComponent(row[9])
  link.target='_blank'
  link.rel='noopener noreferrer'
  link.className='visitLink'
  return link
}
function canReviewTrip(plan,now){
  const reported=Date.parse(plan.report+':00+05:30')
  const after=plan.finish?Date.parse(plan.finish+':00+05:30'):Date.parse(plan.report.slice(0,10)+'T23:59:59+05:30')
  return !plan.privateAddress&&now>=after&&now>=reported&&now-reported<=90*86400000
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
    const result=facilityEvidence(group,date)
    status.textContent=reportState==='Reviewed reports loaded.'?result.status:'Unknown'
    if(result.yes&&result.no)line.className='disputed'
    line.append(field,status)
    if(group.length){
      const details=document.createElement('small')
      details.textContent='Last observed '+result.latest+' · Latest review '+group.map(r=>r.reviewed).sort().at(-1)
      if(result.yes+result.no){
        const counts=document.createElement('small')
        counts.className='accountCounts'
        counts.textContent=result.yes+' available · '+result.no+' unavailable'+(result.yes&&result.no?' · Check with the organiser':result.yes+result.no===1?' · One account only':' · Multiple accounts agree')
        line.append(counts)
      }
      line.append(details)
    }
    panel.append(line)
  }
  const note=document.createElement('small')
  note.textContent=reportState+' Reports older than 90 days expire. No reports means unknown. Confirm facilities with the organiser for your shift.'
  panel.append(note)
  if(observations.length){
    panel.append(element('small','Each account counts once per facility using its latest approved visit. Approval does not establish a shift policy.'))
    if(observations.some(r=>r.accounts>0))panel.append(element('small','Different experience? Report your own visit for review.'),feedbackLink(row))
  }
  return panel
}
if(typeof module!=='undefined')module.exports={facilityStatus,facilityEvidence,canReviewTrip}
