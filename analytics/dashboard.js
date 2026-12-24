const by=id=>document.getElementById(id)
function add(parent,tag,text,cls){
  const node=document.createElement(tag)
  node.textContent=text
  if(cls)node.className=cls
  parent.append(node)
  return node
}
async function read(url){
  const r=await fetch(url,{cache:'no-store'})
  if(!r.ok)throw Error('Unavailable')
  return r.json()
}
function bar(parent,label,value,total){
  const row=add(parent,'div','','line')
  add(row,'span',label)
  add(row,'strong',value+' / '+total+' · '+(value*100/total).toFixed(1)+'%')
  const meter=add(parent,'progress','')
  meter.max=total
  meter.value=value
  meter.setAttribute('aria-label',label)
}
read('../quality/sources.json').then(({rows,sources,asOf})=>{
  by('asOf').textContent='Directory snapshot · '+asOf+' IST'
  const links=Object.values(sources)
  const stats=[['Listings',rows.length],['Sources fetched',links.length?links.filter(l=>l.status==='Fetched').length+'/'+links.length:'—'],
    ['PIN conflicts',rows.filter(r=>r.flags.includes('PIN conflict')).length],['Reviews due',rows.filter(r=>r.flags.includes('Review due')).length]]
  for(const [label,val] of stats){
    const box=add(by('cards'),'div','')
    add(box,'b',val)
    box.append(label)
  }
}).catch(()=>by('asOf').textContent='Directory snapshot unavailable.')
read('benchmark.json').then(({sizes,methods})=>{
  const target=by('models')
  function render(){
    target.replaceChildren()
    const i=by('metric').selectedIndex
    const high=i===0||i===2
    add(target,'p',high?'Higher is better.':'Lower is better.','note')
    for(const m of methods)bar(target,m.name,m.values[i],sizes[i])
  }
  by('metric').onchange=render
  render()
}).catch(()=>by('models').textContent='Benchmark unavailable.')
const names={search:'Web search',friend:'Friend or classmate',linkedin:'LinkedIn',whatsapp:'WhatsApp',telegram:'Telegram',reddit:'Reddit',other:'Other',
  'on-time':'On time',late:'Late',scan:'Reading the card',route:'Getting there',time:'Planning departure',none:'No difficulty',maybe:'Maybe',yes:'Yes',no:'No'}
read('feedback.json').then(({counts,asOf})=>{
  function render(){
    const target=by('answers'),field=by('group').value
    target.replaceChildren()
    const answers=Object.entries(counts[field]||{}).filter(([k])=>k!=='skip')
    const total=answers.reduce((n,[,v])=>n+v,0)
    add(target,'p',total+' answered · '+(counts.responses-total)+' skipped','note')
    if(!total)add(target,'p',counts.responses?'No answers to this question yet.':'No valid responses yet.')
    if(field==='arrival'&&total)add(target,'b',((counts.arrival['on-time']||0)*100/total).toFixed(1)+'% on time')
    for(const [k,v] of answers.sort((a,b)=>b[1]-a[1]))bar(target,field==='difficulty'&&k==='search'?'Finding the centre':names[k],v,total)
    add(target,'p','Snapshot · '+new Date(asOf).toUTCString())
  }
  by('group').onchange=render
  render()
}).catch(()=>by('answers').textContent='Feedback snapshot unavailable.')
let activity=[],generation=0
for(const [i,label] of measures.entries())by('event').add(new Option(label,i))
function renderActivity(){
  if(!activity.length)return
  const metric=+by('event').value,size=+by('days').value
  const {recent,total,previous,peak}=activityStats(activity,metric,size)
  const panel=by('trend')
  panel.replaceChildren()
  add(panel,'b',total.toLocaleString('en-IN')+' '+measures[metric].toLowerCase())
  const delta=total-previous
  const change=previous===null?'Insufficient days to compare.':
    (delta>0?'+':'')+delta+' vs previous '+size+' days'+(previous?' ('+(delta*100/previous).toFixed(1)+'%)':' (previously zero)')
  add(panel,'p',recent[0].day+' – '+recent.at(-1).day+' IST · '+recent.length+' days · '+change)
  const ns='http://www.w3.org/2000/svg'
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('viewBox','0 0 720 154')
  svg.setAttribute('role','img')
  svg.setAttribute('aria-label',measures[metric]+' by day. Daily values follow.')
  const width=720/recent.length
  by('daily').replaceChildren()
  by('measure').textContent=measures[metric]
  recent.forEach((r,i)=>{
    const value=r.values[metric],height=value*132/(peak||1)
    const rect=document.createElementNS(ns,'rect')
    for(const [k,v] of Object.entries({x:width*(i+.12),y:144-height,width:width*.76,height,fill:value===peak?'#a74820':'#157162'}))rect.setAttribute(k,v)
    const tip=document.createElementNS(ns,'title')
    tip.textContent=r.day+' · '+value
    rect.append(tip)
    svg.append(rect)
    const tr=add(by('daily'),'tr','')
    add(tr,'td',r.day)
    add(tr,'td',value)
  })
  panel.append(svg)
  add(panel,'p',peak?'Peak · '+peak+' on '+recent.find(r=>r.values[metric]===peak).day:'No events in this window.')
}
function reset(){
  generation++
  activity=[]
  by('file').value=''
  by('trend').replaceChildren()
  by('daily').replaceChildren()
  by('clear').hidden=by('chart').hidden=true
  by('state').textContent='No activity data loaded.'
  by('state').className=''
}
function load(rows,sample){
  activity=rows
  by('state').classList.toggle('sample',sample)
  by('state').textContent=sample?'Synthetic example · No real activity shown':'Local CSV · '+rows.length+' days · Private to this tab'
  by('clear').hidden=by('chart').hidden=false
  renderActivity()
}
by('file').onchange=async()=>{
  const file=by('file').files[0]
  if(!file)return
  reset()
  const job=generation
  try{
    if(file.size>16384)throw Error()
    const text=await file.text()
    if(generation===job)load(parseActivity(text),false)
  }catch{
    if(generation===job)by('state').textContent='Could not read file. Use the original dashboard CSV with 1–90 consecutive days.'
  }
}
by('sample').onclick=()=>{reset();load(sampleActivity(),true)}
by('clear').onclick=reset
by('event').onchange=by('days').onchange=renderActivity
window.addEventListener('pagehide',reset)
