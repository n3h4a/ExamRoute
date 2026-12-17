// Compare only explicit identifiers. Matching text is never proof of the venue.
function identifiers(value){
  const text=value.toLowerCase().replace(/[०-९]/g,d=>String(d.charCodeAt(0)-2406))
    .replace(/गेट/g,'gate').replace(/फेज़?/g,'phase').replace(/नंबर/g,'no')
  const roman={i:'1',ii:'2',iii:'3',iv:'4',v:'5',vi:'6',vii:'7',viii:'8',ix:'9',x:'10'}
  const phase=text.match(/\bphase[\s:.-]*(\d+|[ivx]+)\b/)?.[1]||
    text.match(/\b(\d+)(?:st|nd|rd|th)\s+phase\b/)?.[1]
  return {
    Gate:text.match(/\bgate[\s:.-]*(?:no[\s:.-]*)?(\d+[a-z]?)\b/)?.[1],
    Phase:roman[phase]||phase,
    PIN:text.match(/\b\d{6}\b/)?.[0],
    Sector:text.match(/\bsector[\s:.-]*(\d+[a-z]?)\b/)?.[1],
    'Plot (SP)':text.match(/\bsp[\s-]*(\d+)\b/)?.[1]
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
function correction(name){
  const body=tool('Report a facility')
  body.append(element('strong',name))
  const form=document.createElement('form')
  form.innerHTML='<label>Facility<select required><option value="">Choose a facility</option></select></label>'+
    '<label>What did you observe?<select required><option value="">Choose one</option><option value="available">Available on my visit</option><option value="unavailable">Unavailable on my visit</option></select></label>'+
    '<label>Date observed<input type="date" min="2020-01-01" required></label>'+
    '<p>GitHub sign-in required. If you submit, your GitHub username, venue, observation and date will be public immediately. Keep the generated report unchanged. Never attach an admit card or personal details. Only reviewed reports appear in ExamRoute.</p>'+
    '<button class="action">Review on GitHub ↗</button>'
  const [topic,observation,date]=form.elements
  for(const [code,label] of Object.entries(publicDirectory.facilities))topic.add(new Option(label,code))
  const venue=venues.find(row=>row[0]===name)[9]
  date.max=new Date(Date.now()+19800000).toISOString().slice(0,10)
  form.onsubmit=e=>{
    e.preventDefault()
    const params=new URLSearchParams({title:'Facility · '+publicDirectory.facilities[topic.value]+' · '+name,
      body:['EXAMROUTE1',venue,topic.value,observation.value,date.value].join('|')})
    window.open('https://github.com/n3h4a/ExamRoute/issues/new?'+params,'_blank','noopener,noreferrer')
  }
  body.append(form)
}
function setupGuide(plans,openPlan,format){
  byId('myTrips').onclick=()=>{
    const body=tool('My trips')
    if(!plans.size)body.append(element('p','Open a centre and choose Plan trip, or enter your own address.'))
    const entries=[...plans].sort((a,b)=>(departure(a[1])||Infinity)-(departure(b[1])||Infinity))
    for(const [name,plan] of entries){
      const button=element('button',name)
      button.className='tripRow'
      const exam=examGuides.get(plan.exam)
      button.append(element('small',(exam?exam[0]+' · ':'')+(plan.report?'Leave by '+format(departure(plan))+' IST':'Time not set')+' · '+plan.done.length+'/'+(exam?6:4)+' checks'))
      button.onclick=()=>{byId('tool').close();openPlan(name)}
      body.append(button)
    }
    const create=element('button','＋ Add your own centre')
    create.onclick=()=>byId('custom').click()
    body.append(create)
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
        const status=!a||!b?'Unknown':a===b?'Matches':'Different'
        const row=element('p',key+' · '+status)
        row.className='comparison'+(status==='Different'?' late':'')
        row.append(element('small','Listing: '+(a||'—')+'   /   Your card: '+(b||'—')))
        results.append(row)
      }
      if(!results.childElementCount)results.append(element('p','No supported identifiers found. Compare the full address manually.'))
    }
    select.onchange=input.oninput=compare
    body.append(label,address,second,results,element('p','Local text check only. Compares the first recognised number per field. It cannot confirm an entrance or assignment. Follow your exam authority’s instructions.'))
    compare()
  }
}
