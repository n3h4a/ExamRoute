const metrics={load:'Directory loads',view:'Centre views',route:'Direction clicks',plan:'Trip saves',reports:'Reports received'}
async function recordAction(req,db){
  const origin=new URL(home).origin
  if(req.headers.get('origin')!==origin||
    req.headers.get('content-type')?.split(';')[0]!=='application/x-www-form-urlencoded')return apiError(403,'invalid_source')
  if(req.headers.get('sec-gpc')==='1')return new Response(null,{status:204,headers})
  const body=await readForm(req,200)
  if(!body)return apiError(413,'invalid_size')
  const event=body.get('event'),venue=body.get('venue')
  if([...body].length!==2||!['load','view','route','plan'].includes(event)||
    (event==='load'?venue!=='':!Object.hasOwn(venues,venue)))return apiError(400,'invalid_event')
  await db.prepare('INSERT INTO daily_activity(day,event,venue) VALUES(?,?,?) ON CONFLICT(day,event,venue) DO UPDATE SET total=total+1').bind(today(),event,venue).run()
  return new Response(null,{status:204,headers})
}
const number=n=>n.toLocaleString('en-IN')
const shortDay=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
const activityStart='2026-12-17'
function plot(series,metric){
  const max=Math.max(...series.map(d=>d[metric]),1)
  const w=720/Math.max(7,series.length)
  const bars=series.map((d,i)=>{
    const amount=d[metric]
    const height=amount*156/max
    return `<rect x="${(720-w*series.length)/2+i*w+w*.15}" y="${164-height}" width="${w*.7}" height="${height}" rx="${Math.min(5,w/4)}" fill="${i===series.length-1?'#de723e':'#137568'}"><title>${shortDay(d.day)} · ${amount}</title></rect>`
  }).join('')
  return `<div class="plot"><svg viewBox="0 0 720 174" role="img" aria-label="Daily ${metrics[metric]} by date. See daily breakdown below."><path d="M0 8H720M0 86H720M0 164H720" stroke="#dbe5e2" stroke-dasharray="5 4"/>${bars}</svg>
    ${series.every(d=>!d[metric])?'<div class="empty">No '+metrics[metric].toLowerCase()+' recorded yet</div>':''}</div>
    <div class="axis${series.length<7?' short':''}">${[...new Set([0,Math.floor(series.length/2),series.length-1])].map(i=>'<span>'+shortDay(series[i].day)+'</span>').join('')}</div>`
}
async function dashboard(db,url){
  const query=url.searchParams
  const period=[7,30,90].includes(+query.get('days'))?+query.get('days'):30
  const metric=Object.hasOwn(metrics,query.get('metric'))?query.get('metric'):'view'
  const end=today()
  const dayAgo=n=>new Date(Date.parse(end)-86400000*n).toISOString().slice(0,10)
  const start=dayAgo(period-1)
  const csvOnly=query.get('download')==='csv'
  const queryFor=(sql,...params)=>db.prepare(sql).bind(...params)
  const statements=[
    queryFor('SELECT day,event,sum(total) total FROM daily_activity WHERE day BETWEEN ? AND ? GROUP BY day,event',start,end),
    queryFor('SELECT created day,count(*) total FROM observations WHERE created BETWEEN ? AND ? GROUP BY created',start,end)
  ]
  if(!csvOnly)statements.push(
    queryFor("SELECT venue,sum(total) total FROM daily_activity WHERE event='view' AND day BETWEEN ? AND ? GROUP BY venue ORDER BY total DESC,venue",start,end),
    queryFor('SELECT status,facility,count(*) total FROM observations WHERE created BETWEEN ? AND ? GROUP BY status,facility',start,end),
    queryFor('SELECT count(DISTINCT author) total FROM observations WHERE created BETWEEN ? AND ?',start,end),
    queryFor("SELECT count(*) total,min(created) oldest,count(CASE WHEN observed<? THEN 1 END) expired FROM observations WHERE status='pending'",dayAgo(90)),
    queryFor("SELECT count(DISTINCT venue) total FROM observations WHERE status='approved' AND observed BETWEEN ? AND ? AND reviewed BETWEEN observed AND ?",dayAgo(90),end,end)
  )
  const [events,daily,views,reports,people,queue,coverage]=(await db.batch(statements)).map(r=>r.results)
  const days=Array.from({length:period},(_,i)=>({day:dayAgo(period-i-1),load:0,view:0,route:0,plan:0,reports:0}))
  const byDay=new Map(days.map(d=>[d.day,d]))
  for(const r of events)byDay.get(r.day)[r.event]=r.total
  for(const r of daily)byDay.get(r.day).reports=r.total
  const rows=days.filter(d=>d.day>=activityStart)
  const keys=Object.keys(metrics)
  if(csvOnly){
    const csv=['Date (IST),'+Object.values(metrics).join(','),...rows.map(d=>[d.day,...keys.map(k=>d[k])].join(','))].join('\r\n')
    return new Response(csv,{headers:{...headers,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="examroute-'+end+'-'+period+'d.csv"'}})
  }
  const total=k=>rows.reduce((sum,d)=>sum+d[k],0)
  const link=(p,m)=>'/dashboard?days='+p+'&amp;metric='+m
  const statuses={pending:0,approved:0,rejected:0,withdrawn:0}
  const types=new Set()
  for(const r of reports){
    statuses[r.status]+=r.total
    types.add(r.facility)
  }
  const top=views.filter(r=>Object.hasOwn(venues,r.venue)).map(r=>[r.venue,r.total])
  const stat=(title,value)=>'<div><small>'+title+'</small><strong>'+number(value)+'</strong></div>'
  const content=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Analytics · ExamRoute</title><style>
  *{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui;color:#123e39;background:#f2f6f5}
  main,nav{width:min(1140px,93%);margin:auto}header{background:#103e37;color:white}
  nav,.row,.axis,.tabs,.rank{display:flex;align-items:center;gap:14px;justify-content:space-between;flex-wrap:wrap}
  nav{padding:18px 0}nav b{font-size:21px;letter-spacing:-1px}a{color:#0c6759;text-underline-offset:4px}nav a{color:white}
  small,.axis,p{font-size:14px;color:#526964}h1{font-size:clamp(28px,4vw,42px);letter-spacing:-1.4px;margin:0}h2{font-size:19px;margin:0}
  p{margin:5px 0 12px}main{padding:28px 0}section,.cards a,details{background:white;border-radius:16px;border:1px solid #d9e4e1;padding:20px;min-width:0}
  .cards,.grid,.stats{display:grid;gap:14px;margin:18px 0;grid-template-columns:repeat(5,1fr)}
  .cards a{text-decoration:none;color:inherit;padding:16px}.cards a[aria-current=true]{background:#10584d;color:white}
  .cards a[aria-current=true] small{color:#dcf7ed}strong{display:block;font-size:30px;letter-spacing:-1px}
  .grid{grid-template-columns:1.45fr 1fr}.stats{grid-template-columns:1fr 1fr}.stats strong{font-size:23px}
  .tabs{gap:3px;background:white;padding:4px;border-radius:13px}.tabs a{padding:9px 14px;border-radius:10px;text-decoration:none}
  .tabs a[aria-current=true]{background:#d7f1e7;color:#0a4a40;font-weight:700}
  .queue{background:#ffe5c9;padding:8px 14px;border-radius:20px;color:#743514;text-decoration:none;font-weight:600}
  .plot{position:relative;margin-top:24px}.plot svg{display:block;width:100%}.empty{position:absolute;inset:0;display:grid;place-items:center;color:#526964;font-size:14px}.short{justify-content:center}
  .rank{flex-wrap:nowrap;margin:16px 0 5px}.track{height:7px;background:#eef3f1;border-radius:8px;overflow:hidden}.track div{background:#177b6d;height:100%}
  .badge{font-size:14px;background:#ebf3f0;padding:6px 10px;border-radius:8px}.table{overflow:auto}table{border-collapse:collapse;width:100%;text-align:right;font-size:14px}
  th,td{padding:10px;border-bottom:1px solid #dde6e4;white-space:nowrap}th:first-child,td:first-child{text-align:left}summary{cursor:pointer;font-weight:650}
  @media(max-width:760px){.cards{grid-template-columns:1fr 1fr;gap:8px}.cards a:last-child{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between}.grid{grid-template-columns:1fr}section{padding:16px}nav{font-size:14px}.tabs a{padding:8px}.plot svg{min-height:100px}}
  </style><header><nav><b>ExamRoute</b><div class="row"><a href="${home}">Directory</a><a href="/admin">Review queue</a><a href="/signout-with-chatgpt?return_to=/">Sign out</a></div></nav></header>
  <main><div class="row"><h1>Analytics</h1><div class="tabs">${[7,30,90].map(n=>`<a aria-current="${n===period}" href="${link(n,metric)}">${n} days</a>`).join('')}</div></div>
  <div class="row"><small>${start} to ${end} · IST · Today is partial</small><a href="${link(period,metric)}&amp;download=csv">Export daily CSV</a></div>
  <div class="cards">${keys.map(k=>`<a aria-current="${metric===k}" href="${link(period,k)}">${stat(metrics[k],total(k))}</a>`).join('')}</div>
  <section><div class="row"><h2>${metrics[metric]} by day</h2><span class="badge">Peak day · ${number(Math.max(0,...rows.map(d=>d[metric])))}</span></div>
  <p>Select a metric above to change this chart. Orange marks today.</p>
  ${rows.length?plot(rows,metric):'<p>Waiting for collection to begin.</p>'}
  <p>Collection began 17 Dec 2026. Earlier dates are excluded. Directory activity counts opt-in actions, not unique visitors. Reports include all submissions.</p></section>
  <div class="grid"><section><div class="row"><h2>Most viewed centres</h2><span class="badge">${top.length} of ${Object.keys(venues).length} viewed</span></div>
  ${top.slice(0,8).map(([id,n])=>`<div class="rank"><a href="${home}#${id}">${escape(venues[id])}</a><b>${number(n)}</b></div><div class="track"><div style="width:${100*n/top[0][1]}%"></div></div>`).join('')||'<p>No centre views shared in this period. Rankings appear when visitors opt in and open a centre.</p>'}
  </section><section><div class="row"><h2>Community</h2><a class="queue" href="/admin">${queue[0].total} pending overall</a></div>
  ${queue[0].total?'<p>Oldest pending submission · '+escape(queue[0].oldest)+' IST. Outside the review window · '+queue[0].expired+'.</p>':''}
  <div class="stats">${stat('Contributors',people[0].total)+stat('Facilities reported',types.size)}</div>
  <p>Current status of reports submitted in this period</p>
  ${Object.entries(statuses).map(([s,n])=>'<div class="rank"><span>'+s[0].toUpperCase()+s.slice(1)+'</span><b>'+n+'</b></div>').join('')}
  <hr><small>${coverage[0].total} centres with approved observations from the last 90 days.</small></section></div>
  <details><summary>Daily breakdown · ${rows.length} ${rows.length===1?"day":"days"} available</summary><div class="table"><table><thead><tr><th>Date</th>${Object.values(metrics).map(m=>'<th>'+m+'</th>').join('')}</tr></thead><tbody>
  ${rows.reverse().map(d=>'<tr><td>'+d.day+'</td>'+keys.map(k=>'<td>'+number(d[k])+'</td>').join('')+'</tr>').join('')}</tbody></table></div></details></main></html>`
  return new Response(content,{headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
}
