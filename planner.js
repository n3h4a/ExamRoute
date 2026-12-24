initPlanner()

function initPlanner(){
  const tasks=['Check venue, entrance and reporting time against the latest notice',
    'Pack the required admit card, ID and exam materials',
    'Check phone and bag restrictions. Confirm storage before travelling',
    'Save the route offline and check your return transport']
  const key='examroute.trips.v1'
  let plans=new Map(),recoveryMode=false
  const format=ms=>new Date(ms).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})
  const dialog=byId('planner')
  const form=byId('timing')
  const fields=['report','finish','travel','buffer']
  const read=()=>Object.fromEntries(fields.map(f=>[f,byId(f).value]))
  let current,tripKey
  try{
    const loaded=readTrips(localStorage.getItem(key),new Set(venues.map(v=>v[0])),examGuides)
    plans=loaded.plans
    recoveryMode=loaded.skipped>0
    if(recoveryMode)byId('notice').textContent='Some saved data could not be read. Original records are protected. Back up readable trips before clearing device data.'
  }catch{byId('notice').textContent='Could not restore trip plans.'}
  window.addEventListener('storage',event=>{
    if(event.key===key||event.key===null){
      recoveryMode=true
      byId('notice').textContent='Trips changed in another tab. Reload before editing to avoid overwriting changes.'
    }
  })
  function upcoming(){
    const next=[...plans].filter(([,p])=>!journeyState(p,Date.now())?.arrived&&Date.parse(p.report+':00+05:30')>Date.now())
      .sort((a,b)=>departure(a[1])-departure(b[1]))[0]
    const box=byId('nextTrip')
    box.hidden=!next
    if(!next){box.replaceChildren();return}
    const [name,plan]=next
    const open=document.createElement('button')
    open.textContent='View plan'
    open.onclick=()=>openPlan(name)
    open.id='viewPlan'
    const exam=examGuides.get(plan.exam)
    const heading=element('small','NEXT TRIP'+(exam?'  /  '+exam[0]:''))
    const title=element('h2',plan.venue||name)
    const schedule=element('div','')
    schedule.className='schedule'
    const report=Date.parse(plan.report+':00+05:30')
    for(const [label,time] of [['Leave by',departure(plan)],['Report by',report]]){
      const slot=element('div','')
      slot.append(element('small',label+' · IST'),element('b',format(time)))
      schedule.append(slot)
    }
    const progress=element('progress','')
    progress.max=tasks.length+(exam?exam.length-2:0)
    progress.value=plan.done.length
    progress.setAttribute('aria-label','Next trip checklist')
    const meta=element('div','')
    meta.className='tripChecks'
    meta.append(progress,element('small',progress.value+' / '+progress.max+' checks'))
    const journey=journeyState(plan,Date.now())
    const status=element('span',journey?.label||dayTiming(plan,Date.now(),+plan.travel).label)
    status.className='tripClock'
    const focus=box.contains(document.activeElement)?document.activeElement.id:null
    box.replaceChildren(heading,status,title,schedule,meta)
    const day=element('button','Exam day view')
    day.id='openDay'
    day.className='action'
    day.onclick=()=>openDay(name)
    const controls=element('div','')
    controls.className='tripButtons'
    controls.append(open,day)
    box.append(controls)
    if(focus)byId(focus)?.focus({preventScroll:true})
  }
  function persist(message){
    try{
      if(recoveryMode)throw Error('Protected records')
      storeTrips(localStorage,key,plans)
      byId('planStatus').textContent=message
    }catch{byId('planStatus').textContent=recoveryMode?'Recovery mode. Changes last only until reload. Back up readable trips.':'Device storage unavailable. Changes last only until reload.'}
    byId('another').hidden=!plans.has(tripKey)
    byId('moveTrip').hidden=!plans.get(tripKey)?.report
    byId('familyPlan').hidden=!plans.get(tripKey)?.report
    upcoming()
  }
  function preview(preserveStatus=false){
    const draft=read()
    byId('finish').setCustomValidity(draft.finish && draft.finish<=draft.report?studentText('Finish must be after reporting.'):'')
    const time=departure(draft)
    const valid=form.checkValidity()&&Number.isFinite(time)
    byId('leave').textContent=valid?'Leave by '+format(time)+' IST'+(time<=Date.now()?' · Departure time has passed':''):'Enter the reporting time and journey duration.'
    byId('calendar').disabled=!valid
    byId('printPlan').disabled=!valid
    const stored=plans.get(tripKey)
    const underway=stored?.report===draft.report&&journeyState(stored,Date.now())
    byId('scenario').hidden=!valid||!!underway||Date.parse(draft.report+':00+05:30')<=Date.now()
    byId('clashes').replaceChildren()
    if(valid){
      if(stored?.extras?.start&&returnSummary(draft,stored.extras).invalid){
        byId('clashes').append(element('p','Return time no longer fits this exam. Save the trip and update your return before sharing.'))
      }
      if(!byId('scenario').hidden)updateScenario()
      if(underway)byId('clashes').append(element('p',underway.arrived?'Arrival already recorded.':'Journey started. Update remaining travel time in Exam day view.'))
      for(const other of overlaps(tripKey,draft,plans))
        byId('clashes').append(element('p','Schedule overlap with '+other+'. Check your travel and exam times.'))
    }
    showReadiness()
    if(!preserveStatus)byId('planStatus').textContent=''
  }
  function showReadiness(){
    const labels=[...byId('tasks').children]
    const pending=labels.filter(label=>!label.firstChild.checked)
    const draft=read()
    const valid=form.checkValidity()&&Number.isFinite(departure(draft))
    const result=preparation(draft,valid,valid&&overlaps(tripKey,draft,plans).length,
      labels.length-pending.length,labels.length,Date.now())
    const issues=valid?result.failed:['Complete the reporting time and travel details.']
    const venue=privateAddress?null:venues.find(v=>v[0]===current)
    if(privateAddress)issues.unshift('Private address. Verify the entrance against your admit card.')
    if(venue?.[8])issues.unshift(venue[4])
    if(venue&&venue[1]===venue[5])issues.unshift('Locality only. Verify the street address and entrance before travelling.')
    if(venue&&/archive|JVBI|ExamStay/.test(venue[2]))issues.unshift(venue[4]||'Historical or third-party source. Check the current notice.')
    if(venue&&!venue[8]&&!pending.length)issues.push('Check the latest official notice for any gate changes.')
    if(pending.length)issues.push('Next task · '+pending[0].textContent)
    byId('readyTitle').textContent='Preparation · '+result.score+'% ('+result.passed+'/'+result.total+')'
    byId('readyMeter').value=result.score
    byId('readyIssues').replaceChildren(...issues.map(text=>element('li',text)))
    byId('nextCheck').hidden=!pending.length
    byId('nextCheck').onclick=()=>pending[0]?.firstChild.focus()
  }
  const sliders=['delay','pickupDelay','gateDelay']
  function setDelays(values){
    sliders.forEach((id,i)=>byId(id).value=values[i])
  }
  function updateScenario(){
    const draft=read(),now=Date.now()
    const values=sliders.map(id=>byId(id).valueAsNumber)
    const {extra,spare,arrival,latest,protectedLeave,leave,canProtect}=simulateTrip(draft,values,now)
    sliders.forEach((id,i)=>byId(id+'Label').textContent=values[i]+' min')
    byId('delayMath').textContent=draft.travel+' min travel + '+extra+' min delays = '+(+draft.travel+extra)+' min total'
    byId('forecast').textContent=(leave<now?'Leaving now':'Leaving as planned')+' · Arrival '+format(arrival)+' IST · '+(spare<0?-spare+' min late':spare===0?'No full minute to spare':spare+' min before reporting')
    byId('forecast').classList.toggle('late',spare<=0)
    const advice=latest<now?'Even leaving now misses reporting in this scenario. Check a faster route or revise the estimate.':
      'Latest departure without a buffer · '+format(latest)+' IST.'
    const keep=!extra?'':protectedLeave<now?' It is too late to keep the full buffer.':
      ' To keep your '+draft.buffer+' min buffer, leave by '+format(protectedLeave)+' IST.'
    const clashes=extra?overlaps(tripKey,{...draft,buffer:+draft.buffer+extra},plans):[]
    byId('recovery').textContent=advice+keep+(clashes.length?' Earlier departure overlaps '+clashes.join(', ')+'.':'')+
      (+draft.buffer+extra>720?' This exceeds the 720 min buffer limit.':'')
    byId('protect').disabled=!canProtect
    byId('protect').textContent=extra?'Move departure '+extra+' min earlier':'Choose a delay above'
    if(byId('riskLab').open)updateRisk()
  }
  function updateRisk(){
    const limits=sliders.map(id=>byId(id).valueAsNumber)
    const active=limits.some(n=>n>0)
    byId('riskHint').hidden=active
    byId('riskOutput').hidden=!active
    if(!active||byId('scenario').hidden)return
    const draft=read(),now=Date.now()
    const {leave,spare}=simulateTrip(draft,[],now)
    const result=sampleDelays(limits,byId('riskModel').value,+byId('riskTarget').value,spare)
    const {runs,late,recovered,median,required}=result
    const proposed={...draft,buffer:required}
    const when=departure(proposed)
    const warning=when<now?'This departure has passed. Check a faster route.':
      required<=+draft.buffer?'Your current buffer already covers the target.':
      overlaps(tripKey,proposed,plans).length?'Earlier departure overlaps another trip. Review your schedule.':''
    byId('riskLate').textContent=late+' / '+runs+' · '+(late*100/runs).toFixed(2)+'%'
    byId('riskBar').value=late
    byId('riskBasis').textContent=leave<now?'Assumes leaving now, with whole minutes remaining.':'Assumes leaving as planned.'
    byId('riskMedian').textContent=median+' '+studentText('minutes')
    byId('riskRequired').textContent=required+' '+studentText('minutes')
    byId('riskLeave').textContent=format(when)+' IST'
    const factors=['Traffic','Pickup','Finding the gate']
    byId('riskFactors').replaceChildren(...recovered.map((value,i)=>{
      const row=element('div','')
      const bar=element('progress','')
      bar.max=late||1
      bar.value=value
      bar.setAttribute('aria-label',studentText(factors[i]))
      row.append(element('span',studentText(factors[i])),bar,element('strong',String(value)))
      return row
    }))
    byId('riskWarning').textContent=warning
    byId('riskApply').disabled=!!warning
    return warning?undefined:required
  }
  byId('riskLab').ontoggle=()=>{if(byId('riskLab').open)preview(true)}
  byId('riskApply').onclick=()=>{
    preview(true)
    const required=updateRisk()
    if(required===undefined)return
    byId('buffer').value=required
    preview()
    byId('planStatus').textContent='Departure adjusted. Save your trip to keep this change.'
  }
  byId('tryDelays').onclick=()=>{setDelays([20,15,10]);updateScenario()}
  byId('resetDelays').onclick=()=>{setDelays([0,0,0]);updateScenario()}
  byId('protect').onclick=()=>{
    const sim=simulateTrip(read(),sliders.map(id=>byId(id).valueAsNumber),Date.now())
    if(!sim.canProtect)return updateScenario()
    byId('buffer').value=Number(byId('buffer').value)+sim.extra
    setDelays([0,0,0])
    preview()
    byId('planStatus').textContent='Departure adjusted. Save your trip to keep this change.'
  }
  let privateAddress
  function openPlan(id,customAddress,fresh){
    tripKey=id
    const plan=plans.get(id)||fresh||{report:'',travel:'',buffer:'30',done:[]}
    const name=current=plan.venue||id
    byId('another').hidden=!plans.has(id)
    byId('moveTrip').hidden=!plans.get(id)?.report
    byId('familyPlan').hidden=!plan.report||!plans.has(id)
    byId('familyPlan').onclick=()=>openFamily(id)
    byId('planHeading').textContent=name
    privateAddress=customAddress||plan.privateAddress
    const address=privateAddress||venues.find(v=>v[0]===name)[1]+', Jaipur'
    byId('address').textContent=address+'. Confirm the entrance on your admit card.'
    byId('driver').onclick=()=>driverCard(name,address)
    byId('riskLab').open=false
    byId('riskModel').value='short'
    byId('riskTarget').value='95'
    setDelays([0,0,0])
    fields.forEach(f=>byId(f).value=plan[f]||'')
    byId('tripExam').value=plan.exam??byId('examChoice').value
    showTasks(plan.done)
    preview()
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
  }
  function showTasks(done){
    const id=byId('tripExam').value
    const row=privateAddress?null:venues.find(v=>v[0]===current)
    guidePanel(byId('tripGuide'),id)
    const message=evidence(id,row)|| (row?.[8]?row[4]:'')
    if(message)byId('tripGuide').append(element('p',message))
    const all=tasks.concat(examGuides.get(id)?.slice(2)||[])
    byId('tasks').replaceChildren(...all.map((text,i)=>{
      const label=document.createElement('label')
      const input=document.createElement('input')
      input.type='checkbox'
      input.checked=done.includes(i)
      label.append(input,text)
      return label
    }))
    progress()
  }
  byId('tripExam').onchange=()=>{
    showTasks(progress().filter(i=>i<tasks.length))
    showReadiness()
    byId('planStatus').textContent='Save your trip to keep this exam choice.'
  }
  function progress(){
    const done=[...byId('tasks').children].flatMap((label,i)=>label.firstChild.checked?[i]:[])
    byId('progress').textContent=done.length+' / '+byId('tasks').childElementCount
    return done
  }
  byId('tasks').onchange=()=>{
    plans.set(tripKey,{...plans.get(tripKey)||{report:'',travel:'',buffer:'30'},venue:current,exam:byId('tripExam').value,privateAddress,done:progress()})
    persist('Checklist updated. Use Save trip to keep time changes.')
    showReadiness()
  }
  form.oninput=()=>preview()
  function refreshTiming(){if(dialog.open)preview(true)}
  setInterval(refreshTiming,30000)
  document.addEventListener('visibilitychange',refreshTiming)
  form.onsubmit=e=>{
    e.preventDefault()
    if(Date.parse(read().report+':00+05:30')<=Date.now()){
      byId('planStatus').textContent='Choose a future reporting time.'
      return
    }
    const previous=plans.get(tripKey)
    const journey=previous?.report===read().report?previous.journey:undefined
    const extras=previous?.extras
    plans.set(tripKey,{...read(),journey,extras,venue:current,exam:byId('tripExam').value,privateAddress,done:progress()})
    persist('Trip and checklist saved on this device.')
    if(!privateAddress)recordActivity('plan',venues.find(v=>v[0]===current)[9])
  }
  byId('moveTrip').onclick=()=>{
    const plan=plans.get(tripKey)
    const status=byId('planStatus')
    const blocked=message=>{
      status.textContent=message
      status.scrollIntoView({block:'center'})
    }
    if(recoveryMode)return blocked('Reload and check saved trips before changing centres.')
    if(plan.journey)return blocked('Reset the journey timer in Exam day view before changing centres.')
    const future=()=>Date.parse(plan.report+':00+05:30')>Date.now()
    if(!future())return blocked('Choose a future reporting time.')
    if(fields.some(f=>read()[f]!==String(plan[f]??''))||byId('tripExam').value!==(plan.exam||''))
      return blocked('Save your edits before changing centres.')
    const modal=byId('relocate'),pick=byId('movePick'),travel=byId('moveMinutes')
    const out=byId('movePreview'),check=byId('moveConfirm'),apply=byId('moveApply')
    const address=byId('moveAddress')
    byId('moveFrom').textContent=current
    byId('movePrivate').hidden=!plan.privateAddress
    pick.replaceChildren(new Option(studentText('Choose a centre'),''))
    for(const [name] of [...venues].sort(([a],[b])=>a.localeCompare(b))){
      if(name!==current)pick.add(new Option(name,name))
    }
    function review(){
      apply.disabled=true
      out.replaceChildren()
      const venue=pick.value
      if(!venue)return
      if([...plans].some(([id,p])=>(p.venue||id)===venue&&p.report===plan.report)){
        out.textContent='A trip already exists at this centre for the same reporting time.'
        return
      }
      if(!travel.validity.valid){
        out.textContent='Enter 1 to 2880 whole minutes.'
        return
      }
      const draft={...plan,venue,travel:String(travel.valueAsNumber),privateAddress:undefined,done:[]}
      const leave=departure(draft)
      for(const [label,time] of [['Previous departure',departure(plan)],['Leave by',leave],
        ['Report by',Date.parse(plan.report+':00+05:30')]]){
        const row=element('div','')
        row.append(element('small',label),element('b',format(time)))
        out.append(row)
      }
      if(leave<=Date.now())out.append(element('strong','Departure time has passed'))
      if(overlaps(tripKey,draft,plans).length)out.append(element('strong','Schedule overlap'))
      apply.disabled=!check.checked
      return draft
    }
    pick.onchange=()=>{
      const row=venues.find(v=>v[0]===pick.value)
      address.textContent=row?row[0]+' · '+row[1]+', Jaipur':''
      check.checked=false
      travel.value=''
      review()
    }
    pick.onchange()
    travel.oninput=check.onchange=review
    byId('moveForm').onsubmit=e=>{
      e.preventDefault()
      const draft=review()
      if(!draft||apply.disabled)return
      if(!future()){out.textContent='Choose a future reporting time.';return}
      const next=new Map(plans)
      next.delete(tripKey)
      const id=next.has(draft.venue)?'trip-'+crypto.randomUUID():draft.venue
      next.set(id,draft)
      try{
        if(recoveryMode||JSON.stringify(JSON.parse(localStorage.getItem(key)))!==JSON.stringify([...plans]))
          throw Error('Storage changed')
        storeTrips(localStorage,key,next)
      }catch{
        out.textContent='Centre unchanged. Check storage and reload your trips.'
        return
      }
      plans.delete(tripKey)
      plans.set(id,draft)
      modal.close()
      upcoming()
      openPlan(id)
      status.textContent='Centre changed. Review your return plan and replace old calendar reminders.'
      status.scrollIntoView({block:'center'})
      byId('moveTrip').focus({preventScroll:true})
    }
    modal.showModal()
    modal.scrollTop=0
  }
  byId('another').onclick=()=>{
    const stored=plans.get(tripKey)
    openPlan('trip-'+crypto.randomUUID(),privateAddress,{
      venue:current,report:'',travel:stored.travel,buffer:stored.buffer,done:[]
    })
    byId('planStatus').textContent='New exam. Travel and buffer copied from the saved trip.'
  }
  byId('clearPlan').onclick=()=>{
    if(confirm(studentText('Clear the timing and checklist for this trip?'))){
      plans.delete(tripKey)
      dialog.close()
      persist('Plan cleared.')
    }
  }
  byId('calendar').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([agendaText([[tripKey,{...read(),venue:current}]])],{type:'text/calendar'}))
    link.download='examroute.ics'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }
  byId('printPlan').onclick=()=>window.print()
  document.querySelectorAll('.close').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close())
  document.querySelectorAll('.chips button').forEach((btn,i)=>btn.onclick=()=>{
    onlySaved=false
    resetFilters()
    byId('query').value=i===3?'':['Sitapura','Mansarovar','Kukas'][i]
    render()
    jumpResults()
  })
  byId('results').addEventListener('click',async e=>{
    const button=e.target.closest('.share,.plan,.driver')
    if(!button)return
    const card=button.closest('.card')
    const [name,area]=venues[card.dataset.id]
    if(button.classList.contains('driver'))return driverCard(name,area+', Jaipur')
    if(button.classList.contains('plan'))return openPlan(name)
    const link='https://n3h4a.github.io/ExamRoute/venues/'+venues[card.dataset.id][9]+'/'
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
  function shared(target){
    const key=typeof target==='string'?target:location.hash.slice(1)
    const id=venues.findIndex(v=>slug(v[0])===key)
    if(id<0)return
    onlySaved=false
    resetFilters()
    byId('query').value=''
    render()
    const row=document.querySelector('[data-id="'+id+'"] details')
    row.open=true
    row.scrollIntoView({block:'center'})
  }
  function openDay(id){
    const plan=plans.get(id)
    byId('familyDay').onclick=()=>openFamily(id)
    const modal=byId('day'),input=byId('minutesLeft'),estimate=byId('dayEstimate')
    const name=plan.venue||id
    const address=plan.privateAddress||venues.find(v=>v[0]===name)[1]+', Jaipur'
    const guide=examGuides.get(plan.exam)
    byId('dayVenue').textContent=name
    byId('dayAddress').textContent=address
    byId('dayExam').textContent=guide?.[0]||'Saved trip'
    function timeline(now){
      const t=gateTimeline(plan,now,input.valueAsNumber)
      const row=(id,label,time,active)=>{
        const item=byId(id)
        item.classList.toggle('current',active)
        item.replaceChildren(element('small',label),element('b',time==null?'—':format(time)))
      }
      row('dayLeave',t.started?'Left at':'Leave by',t.started??t.leave,!t.started)
      row('dayGate',t.phase==='arrived'?'Recorded arrival':t.phase==='planned'?'Gate if leaving on schedule':'Estimated arrival',t.arrival,!!t.started&&t.phase!=='arrived')
      row('dayReport','Report by',t.report,t.phase==='arrived'&&now<t.report)
      byId('dayFinish').hidden=!plan.finish
      if(plan.finish)row('dayFinish','Exam ends',endTime(plan),t.phase==='arrived'&&now>=t.report&&now<endTime(plan))
      byId('gateSlack').classList.toggle('low',t.low||t.margin===null)
      byId('gateMargin').textContent=t.margin===null?'Update travel time':t.margin<0?-t.margin+' min late':
        t.margin===0?'Less than a minute to spare':t.margin+' min before reporting'
      byId('gateTarget').textContent=plan.buffer+' min buffer'
      const next=byId('dayNext')
      const pending=byId('dayTasks').querySelector('input:not(:checked)')
      const [label,target]=t.phase==='arrived'?['Return, costs & family',byId('familyDay')]:
        t.phase==='invalid'||t.phase==='expired'?['Update travel time',input]:
        t.phase==='moving'?['Journey controls',delay]:
        t.phase==='planned'&&pending?['Next unchecked task',pending]:['Review departure',input]
      next.textContent=label
      next.onclick=()=>{
        if(target===byId('familyDay'))return target.click()
        target.focus({preventScroll:true})
        target.scrollIntoView({block:'center'})
      }
    }
    byId('dayMap').href='https://www.google.com/maps/dir/?'+new URLSearchParams({
      api:1,destination:plan.privateAddress||name+', '+address
    })
    byId('dayDriver').onclick=()=>driverCard(name,address)
    byId('editDay').onclick=()=>{modal.close();openPlan(id)}
    input.value=journeyState(plan,Date.now())?'':plan.travel
    const start=byId('startJourney'),delay=byId('addDelay'),arrive=byId('arrive'),reset=byId('resetJourney')
    function saveJourney(journey){
      plan.journey=journey
      if(journey)input.value=''
      persist(journey?'Journey saved on this device.':'Timer cleared. Your plan is unchanged.')
      byId('dayStatus').textContent=byId('planStatus').textContent
      tick()
    }
    start.onclick=()=>{
      if(!input.reportValidity())return
      const now=Date.now()
      saveJourney({start:Math.min(plan.journey?.start??now,now),eta:now+input.valueAsNumber*60000})
    }
    delay.onclick=()=>saveJourney({...plan.journey,eta:Math.max(Date.now(),plan.journey.eta)+600000})
    arrive.onclick=()=>saveJourney({...plan.journey,end:Date.now()})
    reset.onclick=()=>{
      if(!confirm(studentText('Clear this journey timer and arrival record? Your saved trip will stay.')))return
      input.value=plan.travel
      saveJourney(undefined)
    }
    function tick(){
      const now=Date.now(),j=journeyState(plan,now)
      const state=dayTiming(plan,now,input.valueAsNumber)
      timeline(now)
      byId('countdown').textContent=j?(j.arrived?'Arrived at gate':'Journey in progress'):state.label
      byId('journeyPanel').hidden=reset.hidden=!j
      delay.hidden=arrive.hidden=!j||j.arrived
      byId('journeyPoll').hidden=!j?.arrived
      byId('journeyPoll').onclick=()=>openPoll(state.margin>=0?'on-time':'late')
      start.hidden=input.hidden=byId('minutesLabel').hidden=!!j?.arrived
      start.textContent=j?'Update remaining time':'Start journey'
      byId('minutesLabel').textContent=j?'New estimate from now (minutes)':'Travel time from now, including the walk to the gate (minutes)'
      if(j){
        byId('journeyLabel').textContent=j.label
        byId('journeyStart').textContent='Started '+format(plan.journey.start)+' IST · '+j.elapsed+' min elapsed'
        byId('journeyMeter').value=j.arrived?1:Math.min(1,Math.max(0,(now-plan.journey.start)/Math.max(1,plan.journey.eta-plan.journey.start)))
      }
      estimate.classList.remove('risk')
      if(!j&&!input.checkValidity()){
        estimate.textContent='Enter 0 to 2,880 whole minutes.'
        return
      }
      if(j&&!j.arrived&&j.minutes<=0){
        estimate.classList.add('risk')
        estimate.textContent='Estimated time passed. Enter the minutes still needed or mark arrival.'
        return
      }
      const m=state.margin
      estimate.classList.toggle('risk',m<=0||m<Number(plan.buffer))
      const margin=m>=1440?Math.floor(m/1440)+'d '+Math.floor(m%1440/60)+'h':m+' min'
      estimate.textContent=(j?.arrived?'Recorded arrival':'Estimated arrival')+' · '+format(state.arrival)+' IST · '+
        (m<0?-m+' min late':m===0?'Less than a minute to spare':margin+' before reporting'+
        (m<Number(plan.buffer)?' · Below your '+plan.buffer+' min buffer':''))
    }
    const items=tasks.concat(guide?.slice(2)||[])
    function update(){
      byId('dayCount').textContent=plan.done.length+' / '+items.length
      byId('dayProgress').max=items.length
      byId('dayProgress').value=plan.done.length
    }
    byId('dayStatus').textContent=''
    byId('dayTasks').replaceChildren(...items.map((text,i)=>{
      const label=element('label',''),check=document.createElement('input')
      check.type='checkbox'
      check.checked=plan.done.includes(i)
      check.onchange=()=>{
        plan.done=check.checked?[...plan.done,i]:plan.done.filter(n=>n!==i)
        persist('Checklist saved on this device.')
        byId('dayStatus').textContent=byId('planStatus').textContent
        update()
        tick()
      }
      label.append(check,text)
      return label
    }))
    update()
    input.oninput=tick
    tick()
    const timer=setInterval(tick,15000)
    document.addEventListener('visibilitychange',tick)
    modal.addEventListener('close',()=>{
      clearInterval(timer)
      document.removeEventListener('visibilitychange',tick)
    },{once:true})
    modal.showModal()
    modal.scrollTop=0
  }
  function jumpResults(){
    const count=byId('count')
    count.tabIndex=-1
    count.focus({preventScroll:true})
    count.scrollIntoView({block:'start'})
  }
  const icons={
    install:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    language:'M3 5h11M8 2v3m4 0Q11 14 3 17m2-9q2 5 6 7m1 6 5-13 5 13m-8-4h6',
    readCard:'M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M2 12h20M8 8h8M8 16h5',
    explore:'M5 15V7Q5 3 12 3t7 4v8q0 3-3 3H8q-3 0-3-3ZM5 11h14M5 7h14M9 18l-3 3m9-3 3 3M8 14.5h1m6 0h1',
    custom:'M18 14q-2 3-6 7Q4 14 4 10a8 8 0 0 1 16 0M9 10h6m-3-3v6',
    homeLink:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
    findLink:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
    scanLink:'M3 8V4H7M17 4H21V8M21 16V20H17M7 20H3V16M3 12H21M8 8H16M8 16H13',
    saved:'M5 3H19V21L12 16L5 21Z',
    myTrips:'M3 7H21V20H3ZM9 7V4H15V7M8 10V17M16 10V17'
  }
  for(const [id,d] of Object.entries(icons)){
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
    icon.setAttribute('viewBox','0 0 24 24')
    icon.setAttribute('aria-hidden','true')
    const path=document.createElementNS(icon.namespaceURI,'path')
    path.setAttribute('d',d)
    icon.append(path)
    byId(id).prepend(icon)
  }
  byId('homeLink').onclick=()=>{
    window.scrollTo(0,0)
    const target=byId('nextTrip').hidden?document.querySelector('h1'):byId('nextTrip')
    target.tabIndex=-1
    target.focus({preventScroll:true})
  }
  byId('findLink').onclick=()=>{
    if(onlySaved)byId('saved').click()
    byId('query').focus()
    byId('query').scrollIntoView({block:'center'})
  }
  byId('saved').addEventListener('click',jumpResults)
  byId('seeResults').onclick=jumpResults
  byId('query').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)jumpResults()}
  byId('scanLink').onclick=()=>byId('readCard').click()
  function openFamily(id){
    const plan=plans.get(id)
    showFamily(plan,plan.venue||id,plans,id,extras=>{
      plan.extras=extras
      persist('Return and expenses saved.')
      return byId('planStatus').textContent
    })
  }
  setupGuide(plans,openPlan,format,openDay,openFamily,tasks)
  setupBackup(plans,key,()=>{upcoming();render()})
  setupReader((name,time)=>{
    if(!time)return openPlan(name)
    const existing=[...plans].find(([id,p])=>!p.privateAddress&&(p.venue||id)===name&&p.report===time)
    if(existing)return openPlan(existing[0])
    const id=plans.has(name)?'trip-'+crypto.randomUUID():name
    openPlan(id,null,{venue:name,report:time,travel:'',buffer:'30',done:[]})
    byId('planStatus').textContent='New trip from card. Check the date and time before saving.'
  })
  byId('privacy').onclick=()=>{
    const body=tool('Privacy & device data')
    const clear=element('button','Clear saved centres and trips')
    const consent=element('label',' Share daily usage counts')
    const check=document.createElement('input')
    check.type='checkbox'
    check.checked=countActionsEnabled()
    check.disabled=!!navigator.globalPrivacyControl
    check.onchange=()=>{if(!chooseActivity(check.checked))check.checked=false}
    consent.prepend(check)
    consent.className='consent'
    body.append(consent,element('p','Optional counts include directory loads and actions on public centres. Only the day, action, centre code and count are stored in the analytics table. Turning this off stops future counting.'))
    body.append(element('p','Your saved centres, plans and checklists use browser storage. Anyone with access to this browser profile may read them. Never enter ID numbers or sensitive information.'),
      element('p','GitHub hosts this site. Facility reports use ChatGPT sign-in on a separate site. The service stores a hashed account identifier. Only approved venue details, facility observations and dates appear publicly. Withdraw via My reports. Loading a map sends the venue to Google.'),
      element('p','Clearing this browser does not delete GitHub posts, exported files, calendar events or plans on other devices.'),clear)
    clear.onclick=()=>{
      if(!confirm(studentText('Delete all ExamRoute bookmarks, trips and checklist progress in this browser?')))return
      try{
        localStorage.removeItem(key)
        localStorage.removeItem(storageKey)
        chooseActivity(false)
        plans.clear()
        recoveryMode=false
        saved.clear()
        onlySaved=false
        upcoming()
        render()
        body.replaceChildren(element('p','Saved centres and trips cleared in this browser.'))
      }catch{body.append(element('p','Browser storage was unavailable. Check your browser’s site data settings.'))}
    }
  }
  byId('showCampus').onclick=()=>{
    byId('atlas').close()
    shared(byId('campusPick').value)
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
