// All venues are in Jaipur. Parse the wall clock in IST, independently of device time.
function departure({report, travel, buffer}){
  return Date.parse(report+':00+05:30')-(Number(travel)+Number(buffer))*60000
}
function calendarText(name,plan){
  const stamp=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  const start=stamp(departure(plan))
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ExamRoute//Jaipur//EN','BEGIN:VEVENT',
    'UID:'+start+'-'+slug(name)+'@examroute','DTSTAMP:'+stamp(Date.now()),
    'DTSTART:'+start,'DTEND:'+stamp(Date.parse(plan.report+':00+05:30')),
    'SUMMARY:Leave for '+name.replace(/,/g,'\\,'),'END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
function slug(name){return name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}
if(typeof module!=='undefined')module.exports={departure,calendarText}
else initPlanner()

function initPlanner(){
  const tasks=['Check venue, entrance and reporting time against the latest notice',
    'Pack the required admit card, ID and exam materials',
    'Check phone and bag restrictions. Confirm storage before travelling',
    'Save the route offline and check your return transport']
  const key='examroute.trips.v1'
  const plans=new Map()
  const format=ms=>new Date(ms).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})
  const dialog=byId('planner')
  const form=byId('timing')
  const fields=['report','travel','buffer']
  const read=()=>Object.fromEntries(fields.map(f=>[f,byId(f).value]))
  let current
  try{
    for(const [name,plan] of JSON.parse(localStorage.getItem(key)||'[]')){
      if(venues.some(v=>v[0]===name)&&Number.isFinite(departure(plan))&&Array.isArray(plan.done))plans.set(name,plan)
    }
  }catch{byId('notice').textContent='Could not restore trip plans.'}
  function upcoming(){
    const next=[...plans].filter(([,p])=>Date.parse(p.report+':00+05:30')>Date.now())
      .sort((a,b)=>departure(a[1])-departure(b[1]))[0]
    const box=byId('nextTrip')
    box.hidden=!next
    if(!next)return
    const [name,plan]=next
    const open=document.createElement('button')
    open.textContent='View plan'
    open.onclick=()=>openPlan(name)
    const title=document.createElement('b')
    title.textContent='Leave by '+format(departure(plan))+' IST'
    box.replaceChildren(open,title,document.createElement('br'),name)
  }
  function persist(message){
    try{
      localStorage.setItem(key,JSON.stringify([...plans]))
      byId('planStatus').textContent=message
    }catch{byId('planStatus').textContent='Device storage unavailable. Changes last only until reload.'}
    upcoming()
  }
  function preview(){
    const time=departure(read())
    const valid=form.checkValidity()&&Number.isFinite(time)
    byId('leave').textContent=valid?'Leave by '+format(time)+' IST'+(time<=Date.now()?' · Departure time has passed':''):'Enter the reporting time and journey duration.'
    byId('calendar').disabled=!valid
    byId('printPlan').disabled=!valid
    byId('planStatus').textContent=''
  }
  function openPlan(name){
    current=name
    const plan=plans.get(name)||{report:'',travel:'',buffer:'30',done:[]}
    byId('planHeading').textContent=name
    byId('address').textContent=venues.find(v=>v[0]===name)[1]+', Jaipur. Confirm the entrance on your admit card.'
    fields.forEach(f=>byId(f).value=plan[f])
    byId('tasks').replaceChildren(...tasks.map((text,i)=>{
      const label=document.createElement('label')
      const input=document.createElement('input')
      input.type='checkbox'
      input.checked=plan.done.includes(i)
      label.append(input,text)
      return label
    }))
    progress()
    preview()
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
  }
  function progress(){
    const done=[...byId('tasks').children].flatMap((label,i)=>label.firstChild.checked?[i]:[])
    byId('progress').textContent=done.length+' / '+tasks.length
    return done
  }
  byId('tasks').onchange=()=>{
    plans.set(current,{...plans.get(current)||{report:'',travel:'',buffer:'30'},done:progress()})
    persist('Checklist updated. Use Save trip to keep time changes.')
  }
  form.oninput=preview
  form.onsubmit=e=>{
    e.preventDefault()
    if(Date.parse(read().report+':00+05:30')<=Date.now()){
      byId('planStatus').textContent='Choose a future reporting time.'
      return
    }
    plans.set(current,{...read(),done:progress()})
    persist('Trip and checklist saved on this device.')
  }
  byId('clearPlan').onclick=()=>{
    if(confirm('Clear the timing and checklist for this centre?')){
      plans.delete(current)
      openPlan(current)
      persist('Plan cleared.')
    }
  }
  byId('calendar').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([calendarText(current,read())],{type:'text/calendar'}))
    link.download='examroute.ics'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }
  byId('printPlan').onclick=()=>window.print()
  document.querySelectorAll('.close').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close())
  document.querySelectorAll('.chips button').forEach((btn,i)=>btn.onclick=()=>{
    onlySaved=false
    byId('query').value=i===3?'':btn.textContent
    render()
  })
  byId('results').addEventListener('click',async e=>{
    const button=e.target.closest('.share,.plan')
    if(!button)return
    const card=button.closest('.card')
    const [name,area]=venues[card.dataset.id]
    if(button.classList.contains('plan'))return openPlan(name)
    const link=location.protocol.startsWith('http')?location.href.split('#')[0]+'#'+slug(name):''
    const text=name+' — '+area+', Jaipur. Confirm the gate on your admit card. '+link
    const status=card.querySelector('.feedback')
    try{
      if(navigator.share)await navigator.share({text})
      else{
        await navigator.clipboard.writeText(text)
        status.textContent='Centre details copied.'
      }
    }catch(err){if(err.name!=='AbortError')status.textContent=text}
  })
  function shared(){
    const id=venues.findIndex(v=>slug(v[0])===location.hash.slice(1))
    if(id<0)return
    onlySaved=false
    byId('query').value=''
    render()
    const row=document.querySelector('[data-id="'+id+'"] details')
    row.open=true
    row.scrollIntoView({block:'center'})
  }
  shared()
  window.addEventListener('hashchange',shared)
  upcoming()
  setInterval(upcoming,60000)
  let ready=false, installEvent
  function network(){
    byId('network').textContent=ready
      ? (navigator.onLine?'Offline ready · Maps need internet':'Offline · Guide available')
      : 'Offline access unavailable'
  }
  window.addEventListener('online',network)
  window.addEventListener('offline',network)
  if('serviceWorker' in navigator && location.protocol!=='file:'){
    navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
      ready=true
      network()
    }).catch(network)
  }else network()
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault()
    installEvent=event
  })
  byId('install').onclick=async()=>{
    if(!installEvent)return byId('info').showModal()
    await installEvent.prompt()
    installEvent=null
  }
}
