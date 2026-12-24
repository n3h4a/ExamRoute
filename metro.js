// Coordinates © OpenStreetMap contributors, ODbL, via Mapcarta.
// Each source ID resolves at https://mapcarta.com/{id}. These are not entrances.
const metroStops=[
  ['Mansarovar',26.87944,75.75024,'N8140108469'],
  ['New Aatish Market',26.88015,75.76447,'N8149193789'],
  ['Vivek Vihar',26.88845,75.76841,'N8149193788'],
  ['Shyam Nagar',26.89648,75.77063,'N8149193787'],
  ['Ram Nagar',26.90176,75.77465,'W867387882'],
  ['Civil Lines',26.90968,75.78125,'N6783208321'],
  ['Railway Station',26.91811,75.79013,'N5391527174'],
  ['Sindhi Camp',26.92247,75.79964,'N5391526672'],
  ['Chandpole',26.9266,75.80789,'N8044083221'],
  ['Chhoti Chaupar',26.92473,75.81846,'N8044083222'],
  ['Badi Chaupar',26.92296,75.82682,'N8044083223']
]
const campusPoints=[
  ['Subodh PG',26.89547,75.80972,'N2725536819',['ss-jain-subodh-pg-college']],
  ['Kanoria PG',26.88544,75.81189,'N3081604833',['kanoria-pg-mahila-mahavidyalaya']],
  ['University of Rajasthan',26.88674,75.81937,'W1554719758',['pg-school-of-commerce','school-of-humanities','university-pg-school-of-social-sciences']],
  ['VMOU',26.8761,75.81119,'N2725287779',['vmou-regional-centre']],
  ['Biyani group',26.95671,75.77927,'N9926090617',['biyani-girls-college']],
  ['JECRC · Sitapura',26.78191,75.82067,'W1312980064',['jaipur-engineering-college-research-centre']],
  ['JEC · Kukas',27.02854,75.89475,'W237964454',['jaipur-engineering-college']],
  ['Shankara',27.02791,75.89596,'W237964677',['shankara-institute-of-technology']]
]
function distanceKm(a,b){
  const rad=Math.PI/180
  const h=Math.sin((b[1]-a[1])*rad/2)**2+Math.cos(a[1]*rad)*Math.cos(b[1]*rad)*Math.sin((b[2]-a[2])*rad/2)**2
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)))
}
function stationOrder(point){
  return metroStops.map((stop,i)=>({i,km:distanceKm(stop,point)})).sort((a,b)=>a.km-b.km)
}
function ride(start,exit){
  const line=metroStops.slice(Math.min(start,exit),Math.max(start,exit)+1)
  return start>exit?line.reverse():line
}
function drawMetro(point,exit,overview,pick){
  const station=metroStops[exit]
  const extent=overview?[...metroStops,...campusPoints]:[station,point]
  const xy=p=>[p[2]*Math.cos(26.9*Math.PI/180),-p[1]]
  const bounds=[0,1].map(k=>{
    const values=extent.map(p=>xy(p)[k])
    return [Math.min(...values),Math.max(...values)]
  })
  const scale=Math.min(...bounds.map(([lo,hi],i)=>(i?154:258)/(hi-lo)))
  const plot=p=>xy(p).map((v,i)=>(i?112:170)+(v-(bounds[i][0]+bounds[i][1])/2)*scale)
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  function add(tag,attrs,label){
    const node=document.createElementNS(svg.namespaceURI,tag)
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v)
    if(label)node.textContent=label
    svg.append(node)
    return node
  }
  svg.setAttribute('viewBox','0 0 340 224')
  svg.setAttribute('role','img')
  svg.setAttribute('aria-label',station[0]+' Metro to '+point[0]+', '+distanceKm(point,station).toFixed(1)+' km straight line, north up')
  add('text',{x:8,y:17},'↑ N')
  add('polyline',{points:metroStops.map(plot).join(' '),stroke:'#b42d61','stroke-width':3,fill:'none'})
  add('polyline',{points:[plot(station),plot(point)].join(' '),stroke:'#235248','stroke-width':2,'stroke-dasharray':'4 5',fill:'none'})
  function marker(p,metro,active,index){
    const [x,y]=plot(p)
    if(x<0||y<0||x>340||y>224)return
    const size=active?8:4
    const dot=add(metro?'rect':'circle',{...(metro?{x:x-size,y:y-size,width:size*2,height:size*2,transform:'rotate(45 '+x+' '+y+')'}:{cx:x,cy:y,r:size}),
      fill:metro?'#b42d61':'#10483f',stroke:'white','stroke-width':1.6})
    const hint=document.createElementNS(svg.namespaceURI,'title')
    hint.textContent=p[0]
    dot.append(hint)
    dot.onclick=()=>pick(metro,index)
    if(active){
      const label=p[0]+(metro?' Metro':'')
      const pad=label.length*3.8
      add('text',{x:Math.max(pad+5,Math.min(335-pad,x)),y:y+(y<112?-16:22),'text-anchor':'middle',class:'geoName'},label)
    }
  }
  metroStops.forEach((p,i)=>{if(i!==exit)marker(p,true,false,i)})
  if(overview)campusPoints.forEach((p,i)=>{if(p!==point)marker(p,false,false,i)})
  marker(station,true,true,exit)
  marker(point,false,true,campusPoints.indexOf(point))
  byId('geoPlot').replaceChildren(svg)
}
let showMetro
function setupMetro(){
  const network=railNetwork(metroStops,distanceKm)
  const mode=byId('railMode'),budget=byId('railBudget'),choices=byId('routeChoices')
  const time=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
  function compareExits(point,s,i){
    byId('exitCompare').hidden=!point
    choices.replaceChildren()
    if(!point)return
    const routes=network.compare(s,point,mode.value,+budget.value)
    for(const option of routes){
      const button=element('button','')
      button.type='button'
      button.setAttribute('aria-pressed',String(option.exit===i))
      button.append(element('strong',metroStops[option.exit][0]),
        element('span',option.minutes?option.minutes+' min · ₹'+option.fare:studentText('No metro ride')),
        element('span',option.km.toFixed(1)+' km'))
      button.onclick=()=>{
        exit.value=String(option.exit)
        display()
        byId('metroSteps').focus()
      }
      choices.append(button)
    }
  }
  const dialog=byId('atlas'),campus=byId('campusPick'),exit=byId('metroExit'),start=byId('metroStart')
  const lookup=new Map()
  const mapped=element('optgroup',''),unmapped=element('optgroup','')
  mapped.label='Approximate campus points'
  unmapped.label='Address only · choose a station manually'
  campus.append(mapped,unmapped)
  for(const point of campusPoints)for(const id of point[4]){
    const row=venues.find(v=>v[9]===id)
    mapped.append(new Option(row[0]+' · '+row[5],id))
    lookup.set(id,point)
  }
  for(const row of venues.filter(v=>!lookup.has(v[9])).sort((a,b)=>a[0].localeCompare(b[0])))
    unmapped.append(new Option(row[0]+' · '+row[5],row[9]))
  byId('mapCoverage').textContent=lookup.size+' of '+venues.length+' listings mapped · '+campusPoints.length+' campus points · '+metroStops.length+' metro stations. All other listings use addresses.'
  metroStops.forEach(([name],i)=>start.add(new Option(name,i)))
  start.value='6'
  let overview=false
  function display(){
    const point=lookup.get(campus.value),i=+exit.value,s=+start.value
    const station=metroStops[i]
    const row=venues.find(v=>v[9]===campus.value)
    byId('geoPlot').hidden=byId('atlas').querySelector('.atlasSwitch').hidden=byId('geoPlot').nextElementSibling.hidden=!point
    byId('metroExit').previousElementSibling.textContent=point?'Compare stations by straight-line distance':'Choose an exit station manually'
    if(point){
    const km=distanceKm(point,station)
    byId('pinNote').textContent=point[0]+' · Approximate campus only. Confirm the building and entrance on your notice.'+(row[8]?' '+row[4]:'')
    byId('distanceNote').textContent=station[0]+' Metro → '+point[0]+' · '+km.toFixed(1)+' km straight line. Allow for a separate last-mile trip.'
    byId('focusMap').setAttribute('aria-pressed',!overview)
    byId('fullMap').setAttribute('aria-pressed',overview)
    drawMetro(point,i,overview,(metro,index)=>{
      if(metro){exit.value=String(index);display()}
      else{campus.value=campusPoints[index][4][0];changeCampus()}
    })
    }else{
      byId('geoPlot').replaceChildren()
      byId('pinNote').textContent=row[0]+' · '+row[1]+'. '+(row[4]||'Verify the address and gate.')
      byId('distanceNote').textContent='No campus pin. No nearest station or distance is inferred. Confirm your exit and onward route separately.'
    }
    byId('lastMile').hidden=!exit.value
    compareExits(point,s,i)
    byId('railExample').replaceChildren()
    byId('railExample').hidden=!exit.value||i===s
    byId('metroSteps').hidden=!exit.value
    byId('mapCredits').replaceChildren()
    if(!exit.value)return
    const route=network.paths(s,mode.value,i)
    const line=route.path.map(index=>metroStops[index])
    if(route.minutes){
      const card=byId('railExample')
      card.append(element('strong',time(route.board)+' → '+time(route.board+route.minutes)+' IST'),
        element('span',route.minutes+' min · ₹'+route.fare))
      if(point&&route.fare>+budget.value)card.append(element('small','Selected fare exceeds your comparison limit.'))
    }
    const steps=byId('metroSteps')
    steps.replaceChildren(element('strong',s===i?'Already at your exit station':
      'Towards '+metroStops[s<i?metroStops.length-1:0][0]+' · '+(line.length-1)+' stop'+(line.length===2?'':'s')),
      element('p',line.map(p=>p[0]).join(' → ')))
    const params=new URLSearchParams({api:'1',origin:station.slice(1,3).join(','),destination:point?point.slice(1,3).join(','):row[0]+', '+row[1]+', Jaipur, Rajasthan'})
    byId('lastMile').href='https://www.google.com/maps/dir/?'+params
    const credits=byId('mapCredits')
    credits.replaceChildren()
    for(const [label,p] of [['Campus source',point],['Station source',station]]){
      if(!p)continue
      const link=element('a',label+' ↗')
      link.href='https://mapcarta.com/'+p[3]
      link.target='_blank'
      link.rel='noopener noreferrer'
      credits.append(link)
    }
  }
  function changeCampus(){
    exit.replaceChildren()
    if(!lookup.has(campus.value)){
      exit.add(new Option('Select a station',''))
      metroStops.forEach(([name],i)=>exit.add(new Option(name,i)))
    }else for(const {i,km} of stationOrder(lookup.get(campus.value))){
      exit.add(new Option(metroStops[i][0]+' · '+km.toFixed(1)+' km',i))
    }
    display()
  }
  campus.onchange=changeCampus
  mode.onchange=budget.onchange=exit.onchange=start.onchange=display
  byId('focusMap').onclick=()=>{overview=false;display()}
  byId('fullMap').onclick=()=>{overview=true;display()}
  showMetro=id=>{
    if(id)campus.value=id
    byId('exitCompare').open=false
    changeCampus()
    dialog.showModal()
    dialog.scrollTop=0
  }
  byId('explore').onclick=()=>showMetro()
}
if(typeof module!=='undefined')module.exports={metroStops,campusPoints,distanceKm,stationOrder,ride}
else setupMetro()
