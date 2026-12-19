const {venues,rtu,ru,vm,shortNames}=publicDirectory
const aliases={
  'कूकस':'kukas','कुकस':'kukas','जगतपुरा':'jagatpura','कानोता':'kanota','भांकरोटा':'bhankrota',
  'सांगानेर':'sanganer','झोटवाड़ा':'jhotwara','झोटवाडा':'jhotwara','विद्याधर':'vidyadhar',
  'वैशाली':'vaishali','प्रताप':'pratap','रामबाग':'rambagh','अजमेर':'ajmer','रोड':'road',
  'शास्त्री':'shastri','मुरलीपुरा':'murlipura','राजा':'raja','पार्क':'park','आगरा':'agra',
  'बापू':'bapu','महेश':'mahesh','कलवाड़':'kalwar','सी':'c','स्कीम':'scheme','पूर्णिमा':'poornima',
  'जगत':'jagat','पुरा':'pura','लूणियावास':'luniyawas','हनुमान':'hanuman','राम':'ram',
  'सिंह':'singh','अग्रसेन':'agrasen','कटला':'katla','जेईसीआरसी':'jecrc',
  'एसकेआईटी':'skit','आर्य':'arya','आर्या':'arya','सुबोध':'subodh','रामबाघ':'rambagh',
  'सीतापुरा':'sitapura','जयपुर':'jaipur','गेट':'gate',
  'मानसरोवर':'mansarovar','मालवीय':'malviya','नगर':'nagar','तिलक':'tilak',
  'जवाहर':'jawahar','सर्किल':'circle','मार्ग':'marg','गोनेर':'goner',
  'राजस्थान':'rajasthan','विश्वविद्यालय':'university','एलबीएस':'lbs',
  'जेएलएन':'jln','कॉलेज':'college','स्कूल':'school','पूजा':'pooja'
}
function normalize(text){
  return text.toLowerCase()
    .replace(/[०-९]/g,d=>String(d.charCodeAt(0)-0x966))
    .replace(/[\u0900-\u097f]+/g,w=>aliases[w]||w)
    .replace(/\bgate\s*(?:no\.?\s*)?(\d+)\b/g,'gate $1')
    .replace(/\bsita pura\b/g,'sitapura')
    .replace(/mansarover/g,'mansarovar').replace(/vidhyadhar/g,'vidyadhar')
    .replace(/mahavidhyalaya/g,'mahavidyalaya').replace(/jhotwada/g,'jhotwara')
    .replace(/\bagarwal\b/g,'agrawal').replace(/\bcukas\b/g,'kukas')
}
const clean=s=>s.replace(/[^\p{L}\p{N}]/gu,'')
const abbreviations=new Set(shortNames)
function search(q){
  const query=normalize(q)
  const gate=query.match(/\bgate (\d+)\b/)
  const terms=query.split(/\s+/).map(clean).filter(Boolean)
  return venues.filter(([name,area,,,,locality,alias,,pins])=>{
    const text=normalize([name,area,locality,alias,...(pins||[]),'Jaipur'].join(' '))
    if(gate && text.match(/\bgate (\d+)\b/)?.[1]!==gate[1])return false
    const letters=clean(text)
    const numbers=text.match(/\d+/g)||[]
    return terms.every(term=>{
      if(abbreviations.has(term))return alias?.split(' ')[0].toLowerCase()===term
      return /^\d+$/.test(term)?numbers.includes(term):letters.includes(term)
    })
  })
}
const byId=id=>document.getElementById(id)
function route(name,area){
  const params=new URLSearchParams({api:1,destination:name+', '+area+', Jaipur, Rajasthan'})
  if(byId('origin').value)params.set('origin',byId('origin').value+', Jaipur')
  if(byId('mode').value)params.set('travelmode',byId('mode').value)
  return 'https://www.google.com/maps/dir/?'+params
}
const storageKey='examroute.saved.v1'
let saved=new Set()
let onlySaved=false
try {
  const stored=JSON.parse(localStorage.getItem(storageKey)||'[]')
  saved=new Set(venues.map(v=>v[0]).filter(name=>stored.includes(name)))
} catch {
  byId('notice').textContent='Saved centres are available for this session only.'
}
function updateSaved(){
  const button=byId('saved')
  const label='Saved ('+saved.size+')'
  if(button.querySelector?.('svg'))button.lastChild.textContent=label
  else button.textContent=label
  byId('saved').setAttribute('aria-pressed',onlySaved)
}
const areas=[...new Set(venues.map(row=>row[5]))].sort()
byId('locality').innerHTML='<option value="">All Jaipur areas</option>'+areas.map(area=>
  `<option value="${area}">${area} (${venues.filter(v=>v[5]===area).length})</option>`).join('')
byId('coverage').textContent=venues.length+' listings across '+areas.length+' Jaipur areas and nearby towns'
function resetFilters(){
  byId('locality').value=''
  byId('kind').value=''
}
const directoryNotes=new Map(venues.map(([name,address,type,,,,,,,,checked])=>[name,sourceDetails(name,address,type,checked)]))
function sourceDetails(name,address,type,checked){
  const notes=['Source review · '+checked]
  const canonical=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
  const key=canonical(name)
  for(const [other,,,,,area] of venues){
    if(other===name){
      if(canonical(address)===canonical(area))notes.push('Locality only. Confirm the full street address and gate.')
    }else if(canonical(other).startsWith(key)||key.startsWith(canonical(other))){
      notes.push('Different listing with a similar name · '+other+' ('+area+')')
    }
  }
  if(type.includes('ExamStay'))notes.push('Third-party listing. Confirm with the exam authority.')
  return notes.map(s=>'<small>'+s+'</small>').join('')
}
function render(){
  updateSaved()
  const locality=byId('locality').value
  const kind=byId('kind').value
  const list=search(byId('query').value).filter(([name,,,url,,area])=>{
    const group=url===ru?'ru':url===rtu?'rtu':url===vm?'vm':url.includes('rrbajmer.gov.in')?'rrb':'other'
    return (!onlySaved||saved.has(name))&&(!locality||area===locality)&&(!kind||kind===group)
  })
  byId('count').textContent=list.length+(onlySaved?' saved':' listing'+(list.length===1?'':'s'))
  byId('results').innerHTML=list.map(([name,area,type,url,note,,,campus,pins,venueId])=>
    `<div class="card" data-id="${venues.findIndex(v=>v[0]===name)}">
      <details>
        <summary>${name}<small>${area}</small><em>${type}</em>${pins?'<em class="conflict">PIN conflict</em>':campus?'<em>Campus source</em>':''}</summary>
        <article>
          <a href="${url}">${type} ↗</a>
          ${campus?'<a class="campus" href="'+campus+'">Campus address ↗</a>':''}
          <p class="${pins?'conflict':''}">${note||'Compare this listing with your current exam notice before travelling.'}</p>
          <div class="examEvidence"></div>
          <div class="evidenceDetail">${directoryNotes.get(name)}</div>
          <button class="metroLink" aria-haspopup="dialog">Plan from a metro station</button>
          <div class="actions">
            <button class="plan action">Plan trip</button>
            <button class="driver">Show driver</button>
            <button class="map" aria-expanded="false">Show map</button>
            <a class="action" href="${route(name,area)}">Directions ↗</a>
            <button class="share">Share</button>
          </div>
          <div class="preview"></div>
          <div class="extras">
            <a href="tel:+917726010937">Call Jaipur city bus control room</a>
            <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('print shop near '+name+', '+area+', Jaipur')}">Printing nearby ↗</a>
            <a class="report" target="_blank" rel="noopener noreferrer" href="${reportsOrigin}/?venue=${venueId}">Report a facility</a>
            <a href="https://github.com/n3h4a/ExamRoute/issues/new?title=${encodeURIComponent('Check address · '+name)}&body=Please+review+the+address.+This+issue+is+public.+Do+not+include+personal+details.">Flag address (public GitHub issue)</a>
          </div>
          <small class="feedback" role="status"></small>
        </article>
      </details>
      <button class="bookmark" aria-label="Save ${name}" aria-pressed="${saved.has(name)}">${saved.has(name)?'Saved':'Save'}</button>
    </div>`
  ).join('')||'<p>'+(onlySaved&&!saved.size?'No saved centres yet. Tap Save beside a venue.':'No matches. Check your filters or add your own centre above.')+'</p>'+
    (byId('query').value.trim()?'<button class="nearbyNames">Check similar names across Jaipur</button> ':'')+'<button class="addMissing">Add a missing centre</button> <button class="reset">Show all centres</button>'
  if(typeof facilityPanel==='function'){
    document.querySelectorAll('.card').forEach(card=>{
      const details=card.querySelector('details')
      details.ontoggle=()=>{
        if(details.open)recordActivity('view',venues[card.dataset.id][9])
        if(details.open&&!details.querySelector('.facilityPanel')){
          details.querySelector('.preview').after(facilityPanel(venues[card.dataset.id]))
          askForCounts(details.querySelector('.extras'))
        }
      }
    })
  }
  if(typeof refreshEvidence==='function')refreshEvidence()
}
byId('locality').onchange=byId('kind').onchange=render
byId('saved').onclick=()=>{
  resetFilters()
  onlySaved=!onlySaved
  byId('query').value=''
  render()
}
byId('query').oninput=render
byId('mode').onchange=byId('origin').onchange=()=>{
  document.querySelectorAll('.card').forEach(card=>{
    card.querySelector('a.action').href=route(...venues[card.dataset.id])
  })
}
byId('results').onclick=event=>{
  const button=event.target.closest('button')
  if(!button)return
  if(button.className==='addMissing')return byId('custom').click()
  if(button.className==='nearbyNames'){
    byId('readCard').click()
    const field=byId('venueBlock')
    field.value=byId('query').value.slice(0,500)
    field.oninput()
    return
  }
  if(button.className==='reset'){
    resetFilters()
    onlySaved=false
    byId('query').value=''
    render()
    return
  }
  const card=button.closest('.card')
  if(!card||button.id==='skipCounts'||button.id==='allowCounts')return
  const [name,area]=venues[card.dataset.id]
  if(button.className==='metroLink')return showMetro(venues[card.dataset.id][9])
  if(button.matches('.plan,.share,.driver,.report'))return
  if(button.className==='bookmark'){
    if(saved.has(name))saved.delete(name)
    else saved.add(name)
    try { localStorage.setItem(storageKey,JSON.stringify([...saved])) }
    catch { byId('notice').textContent='Changes will be lost when you reload.' }
    button.setAttribute('aria-pressed',saved.has(name))
    button.textContent=saved.has(name)?'Saved':'Save'
    if(onlySaved)render()
    else updateSaved()
    return
  }
  const preview=card.querySelector('.preview')
  if(!preview.childElementCount && !navigator.onLine){
    card.querySelector('.feedback').textContent='Reconnect to load Google Maps. The centre address and trip planner work offline.'
    return
  }
  card.querySelector('.feedback').textContent=''
  const show=!preview.childElementCount
  button.textContent=show?'Hide map':'Show map'
  button.setAttribute('aria-expanded',show)
  preview.replaceChildren()
  if(show){
    const frame=document.createElement('iframe')
    frame.title='Map search for '+name
    frame.src='https://maps.google.com/maps?output=embed&q='+encodeURIComponent(name+', '+area+', Jaipur, Rajasthan')
    preview.append('Google Maps search result. Confirm the gate independently.',frame)
  }
}
render()
