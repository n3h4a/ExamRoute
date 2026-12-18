// Store integer paise. An empty budget is distinct from a budget of zero.
const costKeys=['budget','outbound','returnFare','food','stay','other']
const transportKeys=['','bus','metro','cab','train','pickup','other']
function paise(input){
  if(input==='')return null
  if(!/^\d{1,7}(?:\.\d{1,2})?$/.test(input))return NaN
  const [whole,fraction='']=input.split('.')
  return Number(whole)*100+Number(fraction.padEnd(2,'0'))
}
function validExtras(x){
  if(!x||typeof x!=='object'||Object.keys(x).some(k=>!['start','mode','minutes',...costKeys].includes(k)))return false
  if(!transportKeys.includes(x.mode)||!costKeys.every(k=>x[k]===null||
    (Number.isSafeInteger(x[k])&&x[k]>=0&&x[k]<=999999999)))return false
  if(x.start===''&&x.minutes===null)return true
  return typeof x.start==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.start)&&
    x.start>='2025-01-01T00:00'&&x.start<='2100-12-31T23:59'&&Number.isFinite(Date.parse(x.start+'Z'))&&
    new Date(x.start+'Z').toISOString().slice(0,16)===x.start&&Number.isInteger(x.minutes)&&x.minutes>=1&&x.minutes<=2880
}
function returnSummary(p,x){
  const total=costKeys.slice(1).reduce((sum,k)=>sum+(x[k]??0),0)
  const remaining=x.budget===null?null:x.budget-total
  const start=x.start?Date.parse(x.start+':00+05:30'):null
  const invalid=!!x.start&&(p.finish?x.start<p.finish:x.start<=p.report)
  return {total,remaining,invalid,start,end:start===null?null:start+x.minutes*60000}
}
function showFamily(plan,name,plans,id,save){
  const hi=document.documentElement.lang==='hi'
  const tr=(a,b)=>hi?b:a
  const fmt=ms=>new Date(ms).toLocaleString(hi?'hi-IN':'en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'})+' IST'
  const time=s=>fmt(Date.parse(s+':00+05:30'))
  const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(n/100)
  const modal=byId('family'),form=byId('familyForm'),start=byId('backStart'),minutes=byId('backMinutes'),mode=byId('backMode')
  const message=byId('familyPreview'),status=byId('familyStatus'),shareStatus=byId('shareStatus')
  const old=validExtras(plan.extras)?plan.extras:null
  const labels=hi?['बजट','जाने का किराया','वापसी का किराया','भोजन','ठहरना','अन्य']:['Budget','Outward fare','Return fare','Food','Stay','Other']
  const fields={}
  byId('familyVenue').textContent=name+' · '+tr('Saved reporting time','सहेजा रिपोर्टिंग समय')+' · '+time(plan.report)
  byId('finishNote').textContent=plan.finish?tr('Expected finish','अनुमानित समाप्ति')+' · '+time(plan.finish):
    tr('No finish saved. Allow time to complete the exam and exit.','समाप्ति का समय सहेजा नहीं है। परीक्षा और बाहर निकलने का समय जोड़ें।')
  start.value=old?.start||''
  minutes.value=old?.minutes??''
  mode.value=old?.mode||''
  byId('costFields').replaceChildren(...costKeys.map((key,i)=>{
    const label=element('label',labels[i])
    const input=fields[key]=document.createElement('input')
    input.id='cost-'+key
    input.inputMode='decimal'
    input.maxLength=10
    input.placeholder='₹ 0.00'
    input.value=old?.[key]==null?'':(old[key]/100).toFixed(2)
    label.append(input)
    return label
  }))
  const options=[
    ['venue',tr('Centre name','केंद्र का नाम')],
    ['address',tr('Full address','पूरा पता')],
    ['schedule',tr('Departure and reporting','प्रस्थान और रिपोर्टिंग')],
    ['back',tr('Return plan','वापसी की योजना')],
    ['cost',tr('Total expenses','कुल खर्च')]
  ]
  const choices={}
  byId('shareChoices').replaceChildren(...options.map(([key,text])=>{
    const label=element('label',''),check=choices[key]=document.createElement('input')
    check.type='checkbox'
    check.id='include-'+key
    check.onchange=preview
    label.append(check,text)
    return label
  }))
  const costs=byId('expenseResult'),back=byId('backResult')
  status.textContent=shareStatus.textContent=''
  function preview(){
    shareStatus.textContent=''
    const lines=[]
    if(choices.venue.checked)lines.push(tr('Centre','केंद्र')+' · '+name)
    if(choices.address.checked)lines.push(tr('Address','पता')+' · '+(plan.privateAddress||venues.find(v=>v[0]===name)[1]+', Jaipur'))
    if(choices.schedule.checked)lines.push(tr('Leave by ','निकलें ')+fmt(departure(plan)),tr('Report by ','रिपोर्ट करें ')+time(plan.report))
    if(choices.back.checked)lines.push(back.dataset.message)
    if(choices.cost.checked)lines.push(costs.dataset.message)
    message.value=lines.filter(Boolean).join('\n')
    byId('copyFamily').disabled=byId('shareFamily').disabled=!message.value
  }
  function recalc(){
    status.textContent=''
    const x={start:start.value,mode:mode.value,minutes:minutes.value===''?null:minutes.valueAsNumber}
    let entered=false
    for(const k of costKeys){
      x[k]=paise(fields[k].value.trim().replace(/[०-९]/g,d=>String(d.charCodeAt(0)-2406)))
      fields[k].setCustomValidity(Number.isNaN(x[k])?tr('Use up to 7 digits and 2 decimal places.','अधिकतम 7 अंक और दशमलव के बाद 2 अंक लिखें।'):'')
      if(k!=='budget'&&x[k]!==null)entered=true
    }
    const s=returnSummary(plan,x)
    start.required=minutes.value!==''
    minutes.required=!!start.value
    start.setCustomValidity(s.invalid?tr('Return must start after reporting and no earlier than exam finish.','वापसी रिपोर्टिंग के बाद और परीक्षा समाप्ति से पहले नहीं हो सकती।'):'')
    const ok=start.validity.valid&&minutes.validity.valid&&!!start.value&&Number.isFinite(s.end)
    const clash=ok&&[...plans].some(([key,p])=>key!==id&&departure(p)<s.end&&s.start<endTime(p))
    back.dataset.message=ok?[tr('Return departure','वापसी प्रस्थान')+' · '+fmt(s.start),
      mode.value?mode.selectedOptions[0].textContent:'',tr('Estimated arrival','अनुमानित आगमन')+' · '+fmt(s.end)].filter(Boolean).join('\n'):''
    back.textContent=back.dataset.message+(clash?tr('\nOverlaps another saved trip.','\nदूसरी यात्रा से टकराव है।'):'')||
      (s.invalid?start.validationMessage:tr('Enter both return time and minutes, or leave both blank.','वापसी का समय और मिनट दोनों भरें या दोनों खाली छोड़ें।'))
    back.classList.toggle('late',s.invalid||clash)
    const valid=Number.isSafeInteger(s.total)&&!Number.isNaN(x.budget)
    costs.dataset.message=valid&&entered?tr('Total expenses · ','कुल खर्च · ')+money(s.total):''
    costs.textContent=valid?(costs.dataset.message||tr('No expenses entered','कोई खर्च दर्ज नहीं है'))+
      (s.remaining===null?'':' · '+(s.remaining<0?tr('Over budget ','बजट से अधिक '):tr('Remaining ','शेष '))+money(Math.abs(s.remaining))):
      tr('Check the amounts. Use non-negative rupees and up to two decimals.','राशि जाँचें। ऋणात्मक राशि न लिखें। दशमलव के बाद अधिकतम दो अंक रखें।')
    costs.classList.toggle('late',!valid||s.remaining<0)
    for(const [control,disabled] of [[choices.back,!ok],[choices.cost,!valid||!entered]]){
      control.disabled=disabled
      if(disabled)control.checked=false
    }
    preview()
    return x
  }
  form.oninput=recalc
  form.onsubmit=e=>{
    e.preventDefault()
    const x=recalc()
    if(form.reportValidity()&&validExtras(x))status.textContent=save(x)
  }
  byId('copyFamily').onclick=async()=>{
    try{await navigator.clipboard.writeText(message.value);shareStatus.textContent=tr('Copied.','कॉपी हो गया।')}
    catch{message.focus();message.select();shareStatus.textContent=tr('Copy the selected text manually.','चुना टेक्स्ट कॉपी करें।')}
  }
  byId('shareFamily').hidden=!navigator.share
  byId('shareFamily').onclick=async()=>{
    try{await navigator.share({text:message.value})}
    catch(e){if(e.name!=='AbortError')shareStatus.textContent=tr('Use Copy message instead.','संदेश कॉपी करें।')}
  }
  recalc()
  modal.showModal()
  modal.scrollTop=0
  modal.addEventListener('close',()=>{
    form.reset()
    message.value=''
    byId('shareChoices').replaceChildren()
    byId('costFields').replaceChildren()
    back.textContent=costs.textContent=back.dataset.message=costs.dataset.message=byId('familyVenue').textContent=''
  },{once:true})
}
if(typeof module!=='undefined')module.exports={paise,validExtras,returnSummary}
