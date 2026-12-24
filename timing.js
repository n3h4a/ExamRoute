/** @typedef {{report:string, travel:string|number, buffer:string|number, finish?:string, venue?:string, journey?:{start:number,eta:number,end?:number}}} Trip */
// All trip times use IST. Parse the wall clock in IST, independently of device time.
/** @param {Trip} plan */
function departure({report, travel, buffer}){
  return Date.parse(report+':00+05:30')-(Number(travel)+Number(buffer))*60000
}
/** @param {Trip} plan @param {number} now */
function journeyState(plan,now){
  const j=plan.journey
  if(!j||![j.start,j.eta].every(v=>Number.isSafeInteger(v)&&v>0&&v<9e12)||j.eta<j.start)return null
  const end=j.end
  const arrived=typeof end==='number'&&Number.isSafeInteger(end)&&end>=j.start&&end<9e12
  const minutes=Math.ceil((j.eta-now)/60000)
  const elapsed=Math.max(0,Math.floor(((arrived?end:now)-j.start)/60000))
  return {arrived,elapsed,minutes,arrival:arrived?end:j.eta,
    label:arrived?'Arrived at gate':minutes>0?minutes+' min remaining':'Estimate reached · update time or confirm arrival'}
}
/** @param {Trip} plan @param {number} now @param {number} minutes */
function dayTiming(plan,now,minutes){
  const report=Date.parse(plan.report+':00+05:30')
  const left=Math.ceil((departure(plan)-now)/60000)
  const days=Math.floor(left/1440)
  const duration=(days?days+'d ':'')+Math.floor(left%1440/60)+'h '+left%60+'m'
  const arrival=journeyState(plan,now)?.arrival??now+minutes*60000
  return {arrival,margin:Math.floor((report-arrival)/60000),
    label:now>=report?'Reporting time reached':left>0?duration+' to departure':'Departure time reached'}
}
/** @param {Trip} plan @param {number} now @param {number} minutes */
function gateTimeline(plan,now,minutes){
  const journey=journeyState(plan,now)
  const report=Date.parse(plan.report+':00+05:30')
  const leave=departure(plan)
  const planned=!journey&&now<leave
  const stale=journey&&!journey.arrived&&journey.minutes<=0
  const invalid=!journey&&(!Number.isInteger(minutes)||minutes<0||minutes>2880)
  const arrival=stale||invalid?null:journey?.arrival??Math.max(now,leave)+minutes*60000
  const margin=arrival===null?null:Math.floor((report-arrival)/60000)
  const phase=journey?.arrived?'arrived':stale?'expired':invalid?'invalid':journey?'moving':planned?'planned':'due'
  return {phase,arrival,margin,report,leave,started:journey?plan.journey?.start:undefined,
    low:margin!==null&&(margin<=0||margin<Number(plan.buffer))}
}
/** Consecutive exams by reporting time, including a recent first sitting.
 * @param {Array<[string,Trip]>} entries @param {number} now */
function examPairs(entries,now){
  const ordered=entries.filter(([,p])=>p.report).sort((a,b)=>a[1].report.localeCompare(b[1].report))
  return ordered.slice(1).map((to,i)=>({from:ordered[i],to})).filter(({from,to})=>
    Date.parse(to[1].report+':00+05:30')>now&&endTime(from[1])>=now-86400000)
}
/** @param {Trip} first @param {Trip} second @param {string} release
 * @param {number} minutes @param {number} now */
function examTransfer(first,second,release,minutes,now){
  const exit=Date.parse(release+':00+05:30')
  const report=Date.parse(second.report+':00+05:30')
  if(!Number.isFinite(exit)||!Number.isFinite(report)||exit<endTime(first)||
    exit<=Date.parse(first.report+':00+05:30')||!Number.isInteger(minutes)||minutes<0||minutes>2880)return null
  const start=Math.max(exit,now)
  const arrival=start+minutes*60000
  const margin=Math.floor((report-arrival)/60000)
  const reserve=margin-Number(second.buffer)
  const latest=report-(minutes+Number(second.buffer))*60000
  return {start,arrival,margin,latest,reserve,fromNow:start>exit,
    status:margin<0?'late':margin===0?'tight':reserve<0?'short':'fits'}
}
/** @param {Trip} plan */
function endTime(plan){
  return Date.parse((plan.finish||plan.report)+':00+05:30')
}
/** @param {string} id @param {Trip} plan @param {Map<string,Trip>} plans */
function overlaps(id,plan,plans){
  return [...plans].filter(([key,p])=>key!==id&&departure(p)<endTime(plan)&&departure(plan)<endTime(p))
    .map(([key,p])=>(p.venue||key)+' · '+p.report.replace('T',' ')+' IST')
}
/** @param {string} name @param {Trip} plan */
function calendarText(name,plan){
  return agendaText([[name,plan]])
}
/** @param {Iterable<[string,Trip]>} entries */
function agendaText(entries){
  /** @param {number} ms */
  const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ExamRoute//Jaipur//EN']
  for(const [id,plan] of entries){
    if(!Number.isFinite(departure(plan)))continue
    const start=stamp(departure(plan))
    const name=(plan.venue||id).replace(/[\\;,]/g,c=>'\\'+c).replace(/[\r\n]+/g,' ')
    const hash=Array.from(id).reduce((h,c)=>Math.imul(h^(c.codePointAt(0)??0),16777619)>>>0,2166136261)
    lines.push('BEGIN:VEVENT','UID:'+start+'-'+hash+'@examroute','DTSTAMP:'+stamp(Date.now()),
      'DTSTART:'+start,'DTEND:'+stamp(endTime(plan)),
      'SUMMARY:Leave for '+name,'DESCRIPTION:Report by '+plan.report.replace('T',' ')+' IST',
      'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:Leave in 30 minutes',
      'END:VALARM','END:VEVENT')
  }
  const encoder=new TextEncoder()
  return lines.concat('END:VCALENDAR','').map(line=>{
    let folded='',length=0
    for(const c of line){
      const bytes=encoder.encode(c).length
      if(length+bytes>75){folded+='\r\n ';length=1}
      length+=bytes
      folded+=c
    }
    return folded
  }).join('\r\n')
}
/** @param {string} name */
function slug(name){return name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}
/** @param {Trip} plan @param {number[]} delays @param {number} now */
function simulateTrip(plan,delays,now){
  const extra=delays.reduce((sum,n)=>sum+n,0)
  const leave=departure(plan)
  const duration=(+plan.travel+extra)*60000
  const latest=leave+(+plan.buffer-extra)*60000
  const protectedLeave=leave-extra*60000
  const arrival=Math.max(now,leave)+duration
  const spare=Math.floor((latest-Math.max(now,leave))/60000)
  return {extra,leave,latest,protectedLeave,arrival,spare,
    canProtect:extra>0&&protectedLeave>=now&&+plan.buffer+extra<=720}
}
/** @param {Trip} plan @param {boolean} valid @param {number|boolean} conflicts @param {number} done @param {number} total @param {number} now */
function preparation(plan,valid,conflicts,done,total,now){
  /** @type {Array<[boolean,string]>} */
  const checks=[
    [valid&&Date.parse(plan.report+':00+05:30')>now,'Enter valid timing with a future reporting time.'],
    [valid&&departure(plan)>now,'Allow time to leave before your planned departure.'],
    [valid&&+plan.buffer>0,'Include extra time for delays.'],
    [valid&&!conflicts,'Check the trip against other saved exam times.']
  ]
  const failed=checks.filter(([ok])=>!ok).map(([,text])=>text)
  const passed=done+checks.length-failed.length
  return {failed,passed,total:total+checks.length,score:Math.round(100*passed/(total+checks.length))}
}
if(typeof module!=='undefined')module.exports={departure,calendarText,agendaText,overlaps,dayTiming,journeyState,simulateTrip,preparation,gateTimeline,examPairs,examTransfer}
