function openPoll(outcome='skip'){
  const modal=byId('poll'),include=byId('includeOutcome'),link=byId('reviewPoll')
  const friction=byId('friction'),price=byId('price'),preview=byId('pollPreview')
  function reset(){
    include.checked=false
    friction.value=preview.textContent=''
    price.value='skip'
    byId('discovery').value=''
    link.hidden=true
    link.removeAttribute('href')
  }
  function update(){
    link.hidden=!friction.value
    if(link.hidden){
      preview.textContent=''
      link.removeAttribute('href')
      return
    }
    const body=['ERL1','difficulty='+friction.value,'price='+price.value,'arrival='+(include.checked?outcome:'skip')].join('\n')
    const source=byId('discovery').value
    preview.textContent=body+(source?'\nsource='+source:'')
    link.href='https://github.com/n3h4a/ExamRoute/issues/new?title=ExamRoute%20feedback&body='+encodeURIComponent(preview.textContent)
  }
  reset()
  byId('outcomeRow').hidden=outcome==='skip'
  modal.onchange=update
  modal.onclose=reset
  modal.showModal()
}
byId('giveFeedback').onclick=()=>openPoll()
byId('closePoll').onclick=()=>byId('poll').close()

function setupDemo(){
  const demo=byId('demo'),delay=byId('demoDelay'),protect=byId('protectDemo')
  const travel=byId('demoTravel'),buffer=byId('demoBuffer')
  const clock=ms=>new Date(ms+19800000).toISOString().slice(11,16)
  function show(keep){
    const extra=Number(delay.value)
    const plan={report:'2030-01-01T09:00',travel:Number(travel.value),buffer:Number(buffer.value)+(keep?extra:0)}
    const {leave,arrival,spare}=simulateTrip(plan,[extra],0)
    byId('demoLeave').textContent=clock(leave)
    byId('demoReach').textContent=clock(arrival)
    const status=byId('demoStatus')
    status.classList.toggle('late',spare<0)
    status.textContent=spare===0?studentText('Exactly at reporting time. No margin left.'):
      Math.abs(spare)+' '+studentText(spare<0?'minutes late':'minutes to spare')
    protect.disabled=keep||!extra
  }
  function reset(){
    travel.value='45'
    buffer.value='20'
    delay.value='0'
    byId('copyResult').textContent=''
    show(false)
  }
  function open(){
    reset()
    demo.showModal()
  }
  byId('resetDemo').onclick=reset
  delay.onchange=travel.onchange=buffer.onchange=()=>show(false)
  protect.onclick=()=>show(true)
  byId('tryDemo').onclick=open
  byId('closeDemo').onclick=()=>demo.close()
  byId('demoSearch').onclick=()=>{demo.close();byId('findLink').click()}
  byId('shareDemo').onclick=async()=>{
    const url='https://n3h4a.github.io/ExamRoute/#demo'
    try{
      await navigator.clipboard.writeText(url)
      byId('copyResult').textContent='Demo link copied'
    }catch{byId('copyResult').textContent=url}
  }
  function deepLink(){
    if(location.hash==='#demo'&&!demo.open)open()
    if(location.hash==='#feedback'&&!byId('poll').open)openPoll()
  }
  window.addEventListener('hashchange',deepLink)
  document.addEventListener('DOMContentLoaded',deepLink)
}
setupDemo()
