// Compare only explicit identifiers. Matching text is never proof of the venue.
function identifiers(value){
  const text=value.toLowerCase().replace(/[०-९]/g,d=>String(d.charCodeAt(0)-2406))
    .replace(/गेट/g,'gate').replace(/फेज़?/g,'phase').replace(/नंबर|नम्बर|number/g,'no')
    .replace(/सेक्टर/g,'sector').replace(/\b(\d+)(?:st|nd|rd|th)\s+phase\b/g,'phase $1')
    .replace(/\b(\d{3})[ \t]+(\d{3})\b/g,'$1$2')
    .replace(/\bgates?[\s:#.-]*(?:no[\s:#.-]*)?(\d+[a-z]?)\s*(?:\/|&|or|and)\s*(\d+[a-z]?)\b/g,'gate $1 gate $2')
  const roman={i:'1',ii:'2',iii:'3',iv:'4',v:'5',vi:'6',vii:'7',viii:'8',ix:'9',x:'10'}
  function values(pattern){
    const found=[...text.matchAll(pattern)].map(m=>roman[m[1]]||m[1].replace(/^0+(?=\d)/,''))
    return [...new Set(found)].join(' / ')||undefined
  }
  return {
    Gate:values(/\bgate[\s:#.-]*(?:no[\s:#.-]*)?(\d+[a-z]?)\b/g),
    Phase:values(/\bphase[\s:.-]*(\d+|[ivx]+)\b/g),
    PIN:values(/\b(\d{6})\b/g),
    Sector:values(/\bsector[\s:.-]*(\d+[a-z]?)\b/g),
    'Plot (SP)':values(/\bs\.?\s*p\.?[\s:-]*(\d+)\b/g)
  }
}
if(typeof module!=='undefined')module.exports={identifiers}

function tool(title){
  const modal=byId('tool')
  byId('toolTitle').textContent=title
  const body=byId('toolBody')
  body.replaceChildren()
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  return body
}
function element(tag,text){
  const node=document.createElement(tag)
  node.textContent=text
  return node
}
function driverCard(name,address){
  const body=tool('Show driver')
  const panel=element('div','')
  panel.className='ticket'
  const hindi=element('p','कृपया मुझे इस परीक्षा केंद्र पर ले चलें।')
  hindi.lang='hi'
  panel.append(hindi,element('small','Please take me to this exam centre'),element('h2',name),
    element('strong',address),element('p','गेट की पुष्टि प्रवेश पत्र से करें।'),element('small','Confirm the gate on your admit card.'))
  const download=element('button','Download card · PNG')
  download.className='action'
  download.onclick=()=>{
    const canvas=document.createElement('canvas')
    canvas.width=1080
    canvas.height=3000
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#10483f'
    ctx.fillRect(0,0,1080,3000)
    let y=92
    function line(text,size,color){
      ctx.font='bold '+size+'px sans-serif'
      ctx.fillStyle=color
      let row=''
      for(const word of text.split(/\s+/)){
        if(row && ctx.measureText(row+' '+word).width>950){
          ctx.fillText(row,64,y,950)
          row=''
          y+=size*1.45
        }
        row+=(row?' ':'')+word
      }
      ctx.fillText(row,64,y,950)
      y+=size*1.45+35
    }
    line('EXAMROUTE    /    DESTINATION',34,'#ffca98')
    for(const child of panel.children)line(child.textContent,child.tagName==='H2'?58:44,child.tagName==='SMALL'?'#ffca98':'white')
    const output=document.createElement('canvas')
    output.width=1080
    output.height=Math.ceil(y)
    output.getContext('2d').drawImage(canvas,0,0)
    const a=element('a','')
    a.href=output.toDataURL()
    a.download='examroute-destination.png'
    a.click()
  }
  body.append(panel,download,element('p','Only the destination is shown. Your exam time and checklist stay private.'))
}
function showTransfers(body,entries,format){
  const pairs=examPairs(entries,Date.now())
  if(!pairs.length)return
  body.append(byId('transferTemplate').content.cloneNode(true))
  const panel=byId('transfer'),pick=byId('pairPick'),exit=byId('releaseTime')
  const travel=byId('transferMinutes'),delay=byId('transferDelay'),result=byId('transferResult')
  pairs.forEach(({from,to},i)=>pick.add(new Option(
    (i+1)+' · '+from[1].report.replace('T',' ')+' → '+to[1].report.replace('T',' '),String(i))))
  function render(){
    const {from:[,first],to:[,second]}=pairs[pick.selectedIndex]
    const now=Date.now()
    result.classList.remove('fits')
    if(exit.value&&(!exit.validity.valid||exit.value<=first.report)){
      result.textContent='Use a release time after first reporting and no earlier than exam finish.'
      return
    }
    if(!exit.validity.valid||!travel.validity.valid||!delay.validity.valid){
      result.textContent='Enter a release time, 0–2880 travel minutes and 0–720 delay minutes.'
      return
    }
    const t=examTransfer(first,second,exit.value,travel.valueAsNumber+delay.valueAsNumber,now)
    if(!t){result.textContent='Keep total travel and delay within 2880 minutes.';return}
    const labels={fits:'Full buffer available',short:'Below the planned buffer',tight:'No full minute to spare',late:'After reporting time'}
    result.classList.toggle('fits',t.status==='fits')
    result.replaceChildren(element('strong',labels[t.status]))
    if(t.fromNow)result.append(element('small','Release time passed. Using the current time.'))
    for(const [label,value] of [
      ['Estimated arrival',format(t.arrival)],
      ['Latest exit with full buffer',format(t.latest)],
      ['Reporting margin',t.margin<0?-t.margin+' min late':t.margin+' min before reporting'],
      [t.reserve<0?'Time needed to restore buffer':'Extra delay possible beyond buffer',Math.abs(t.reserve)+' min']
    ]){
      const line=element('div','')
      line.append(element('span',label),element('b',value))
      result.append(line)
    }
  }
  function choose(){
    const {from:[a,first],to:[b,second]}=pairs[pick.selectedIndex]
    byId('transferFrom').textContent=first.venue||a
    byId('transferTo').textContent=second.venue||b
    byId('firstSlot').textContent='Report by '+format(Date.parse(first.report+':00+05:30'))
    byId('secondSlot').textContent='Report by '+format(Date.parse(second.report+':00+05:30'))+' · '+second.buffer+' min buffer'
    exit.min=first.finish||first.report
    exit.value=first.finish||''
    travel.value=''
    delay.value='0'
    render()
  }
  pick.onchange=choose
  for(const input of [exit,travel,delay])input.oninput=render
  choose()
  let timer
  panel.ontoggle=()=>{
    clearInterval(timer)
    if(panel.open&&byId('tool').open){
      render()
      timer=setInterval(render,30000)
    }
  }
  byId('tool').addEventListener('close',()=>clearInterval(timer),{once:true})
}
function examPack(next,plans,tasks,format){
  const modal=byId('pack'),list=byId('packList'),pages=byId('packPages'),print=byId('packPrint')
  function preview(){
    pages.replaceChildren()
    for(const input of list.querySelectorAll(':checked')){
      const [id,p]=next[input.value],name=p.venue||id
      const guide=examGuides.get(p.exam)
      const page=element('div','')
      page.className='sheet'
      const place=element('div','')
      place.className='paperPlace'
      place.append(element('h2',name),element('div',p.privateAddress||venues.find(v=>v[0]===name)[1]+', Jaipur'))
      page.append(element('b','ExamRoute   /   IST   /   '+(guide?.[0]||'Jaipur')),place)
      function line(label,time){
        const row=element('p','')
        row.append(element('span',label),element('b',format(time)))
        page.append(row)
      }
      line('Leave by',departure(p))
      line('Report by',Date.parse(p.report+':00+05:30'))
      if(p.finish)line('Exam ends',endTime(p))
      if(overlaps(id,p,plans).length)page.append(element('strong','Schedule overlap'))
      if(p.extras?.start){
        const back=returnSummary(p,p.extras)
        if(back.invalid)page.append(element('strong','Check return time'))
        else{
          line('Leave the centre (IST)',back.start)
          line('Return arrival',back.end)
        }
      }
      page.append(element('h3','Before you leave'))
      tasks.concat(guide?.slice(2)||[]).forEach((task,i)=>{
        const row=element('div','')
        row.append(element('b',p.done.includes(i)?'[x] ':'[  ] '),element('span',task))
        page.append(row)
      })
      page.append(element('h3','Gate and pickup notes'),element('hr',''),
        element('small','Confirm your gate on the admit card.'))
      pages.append(page)
    }
    print.disabled=!pages.childElementCount
  }
  list.replaceChildren(...next.map(([id,p],i)=>{
    const label=element('label',''),box=document.createElement('input')
    box.type='checkbox'
    box.value=String(i)
    const text=element('div','')
    text.append(element('b',p.venue||id),element('div',format(Date.parse(p.report+':00+05:30'))+' IST'))
    label.append(box,text)
    return label
  }))
  list.onchange=preview
  print.onclick=()=>window.print()
  preview()
  modal.showModal()
  modal.scrollTop=0
  modal.addEventListener('close',()=>{
    list.replaceChildren()
    pages.replaceChildren()
    list.onchange=null
  },{once:true})
}
function setupGuide(plans,openPlan,format,openDay,openFamily,tasks){
  byId('myTrips').onclick=()=>{
    const body=tool('My trips')
    if(!plans.size)body.append(element('p','Open a centre and choose Plan trip, or enter your own address.'))
    const entries=[...plans].sort((a,b)=>(departure(a[1])||Infinity)-(departure(b[1])||Infinity))
    const next=entries.filter(([,p])=>Date.parse(p.report+':00+05:30')>Date.now())
    showTransfers(body,entries,format)
    if(next.length){
      const download=element('button','Export upcoming trips ('+next.length+')')
      download.className='action'
      download.onclick=()=>{
        const link=document.createElement('a')
        link.href=URL.createObjectURL(new Blob([agendaText(next)],{type:'text/calendar'}))
        link.download='examroute-schedule.ics'
        link.click()
        setTimeout(()=>URL.revokeObjectURL(link.href),10000)
      }
      body.append(download,element('p','Calendar files include venue names and times. Check that your calendar accepted the 30-minute departure reminders.'))
      const pack=element('button','Exam-week pack')
      pack.id='openPack'
      pack.onclick=()=>examPack(next,plans,tasks,format)
      body.append(pack)
    }
    for(const [heading,group] of [['Upcoming',next],['Time not set',entries.filter(([,p])=>!p.report)],['Reporting time passed',entries.filter(e=>e[1].report&&!next.includes(e)).reverse()]]){
      if(!group.length)continue
      body.append(element('h3',heading+' · '+group.length))
      for(const [name,plan] of group){
        const button=element('button',plan.venue||name)
        button.className='tripRow'
        const exam=examGuides.get(plan.exam)
        button.append(element('small',(exam?exam[0]+' · ':'')+(plan.report?'Leave by '+format(departure(plan))+' IST':'Time not set')+' · '+plan.done.length+'/'+(exam?6:4)+' checks'))
        if(plan.report){
          button.append(element('small','Report by '+format(Date.parse(plan.report+':00+05:30'))+' IST'))
          if(overlaps(name,plan,plans).length)button.append(element('strong','Schedule overlap'))
          if(plan.extras?.start){
            const back=returnSummary(plan,plan.extras)
            button.append(element('small',back.invalid?'Check return time':studentText('Return arrival')+' · '+format(back.end)+' IST'))
          }
        }
        button.onclick=()=>{byId('tool').close();openPlan(name)}
        body.append(button)
        if(plan.report){
          const journey=journeyState(plan,Date.now())
          const day=element('button',journey?.arrived?'Arrived · View journey':journey?'Resume journey':'Exam day view')
          day.onclick=()=>{byId('tool').close();openDay(name)}
          body.append(day)
          const family=element('button','Return, costs & family')
          family.className='familyOpen'
          family.onclick=()=>openFamily(name)
          body.append(family)
          if(canReviewTrip(plan,Date.now())){
            const venue=venues.find(v=>v[0]===(plan.venue||name))
            if(venue){
              const prompt=element('div','')
              prompt.className='visitPrompt'
              prompt.append(element('strong','Visited this centre?'),element('p','Help future students check storage, water and access. Only the public venue ID goes in the link. Sign in to report what you saw.'),feedbackLink(venue))
              body.append(prompt)
            }
          }
        }
      }
    }
    const create=element('button','＋ Add your own centre')
    create.onclick=()=>byId('custom').click()
    const backup=element('button','Back up or restore')
    backup.onclick=()=>byId('backup').click()
    body.append(create,backup)
  }
  byId('custom').onclick=()=>{
    const body=tool('Add your own centre')
    body.innerHTML='<p>Use the exact address from your admit card. Do not enter your name or roll number. This stays in this browser.</p><form><label>Centre name or unique trip label<input required maxlength="75" placeholder="e.g. Central School, morning shift"></label><label>Full address, gate and city<textarea required maxlength="220" rows="4"></textarea></label><p role="alert"></p><button class="action">Continue to planner</button></form>'
    const form=body.querySelector('form')
    form.onsubmit=e=>{
      e.preventDefault()
      const name=form.elements[0].value.trim()
      const address=form.elements[1].value.trim().replace(/\s+/g,' ')
      if(!name||!address||[...venues.map(v=>v[0]),...plans.keys()].some(s=>s.toLowerCase()===name.toLowerCase())){
        form.querySelector('p').textContent='Enter an address and a unique label. Try adding the exam date to the label.'
        return
      }
      byId('tool').close()
      openPlan(name,address)
    }
  }
  byId('compare').onclick=()=>{
    const body=tool('Compare address details')
    const label=element('label','Choose a directory listing')
    const select=element('select','')
    venues.forEach(([name],i)=>select.add(new Option(name,i)))
    const active=document.querySelector('details[open]')?.closest('.card')
    if(active)select.value=active.dataset.id
    const address=element('p','')
    const input=element('textarea','')
    input.placeholder='e.g. Gate 2, SP-1013, Phase III'
    input.maxLength=350
    const second=element('label','Type just the address from your admit card')
    label.append(select)
    second.append(input)
    const results=element('div','')
    results.setAttribute('aria-live','polite')
    function compare(){
      address.textContent=venues[select.value][1]
      const reference=identifiers(address.textContent)
      const entered=identifiers(input.value)
      results.replaceChildren()
      if(venues[select.value][8])results.append(element('p',venues[select.value][4]))
      for(const key of Object.keys(reference)){
        const a=reference[key], b=entered[key]
        if(!a&&!b)continue
        const status=b?.includes(' / ')?'Multiple values':!a||!b?'Unknown':a===b?'Matches':'Different'
        const row=element('p',key+' · '+status)
        row.className='comparison'+(status==='Different'||status==='Multiple values'?' late':'')
        row.append(element('small','Listing: '+(a||'—')+'   /   Your card: '+(b||'—')))
        results.append(row)
      }
      if(!results.childElementCount)results.append(element('p','No supported identifiers found. Compare the full address manually.'))
    }
    select.onchange=input.oninput=compare
    body.append(label,address,second,results,element('p','Local text check only. Resolve multiple values against the official notice. This cannot confirm an entrance or assignment.'))
    compare()
  }
}
