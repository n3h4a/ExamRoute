const el=id=>document.getElementById(id)
document.querySelector('form').onsubmit=event=>event.preventDefault()
function add(parent,tag,text){
  const node=document.createElement(tag)
  node.textContent=text
  parent.append(node)
  return node
}
function show({rows,asOf,checked,sources,compared}){
  const links=Object.values(sources)
  el('date').textContent='Review snapshot · '+asOf+' IST · '+(checked?'Source scan '+new Date(checked).toUTCString()+(compared?'':' · Initial baseline'):'Link checks unavailable')
  const flags=['PIN conflict','Source changed','Check link','Review due','Locality only','Compare listings']
  const total=flag=>rows.filter(row=>row.flags.includes(flag)).length
  for(const [label,value] of [['Listings',rows.length],['Sources fetched',checked?links.filter(s=>s.status==='Fetched').length+'/'+links.length:'—'],['PIN conflicts',total(flags[0])],['Review due',total(flags[3])],['Locality only',total(flags[4])]]){
    const box=add(el('stats'),'div','')
    add(box,'b',value)
    box.append(label)
  }
  for(const label of flags)el('reason').add(new Option(label+' ('+total(label)+')',label))
  function render(){
    const q=el('query').value.toLowerCase().trim(),reason=el('reason').value
    const selected=rows.filter(r=>(!reason||r.flags.includes(reason))&&[r.name,r.address,r.area].join(' ').toLowerCase().includes(q))
    el('rows').replaceChildren()
    el('count').textContent=selected.length+' of '+rows.length+' listings · Most flags first'
    for(const row of selected){
      const card=add(el('rows'),'article','')
      const tags=add(card,'div','')
      tags.className='meta'
      for(const flag of row.flags)add(tags,'span',flag)
      add(add(card,'h2',''),'a',row.name).href='../venues/'+row.id+'/'
      add(card,'p',row.address)
      add(card,'strong','Address fields · '+row.score+'/4')
      if(row.missing.length)add(card,'small','Missing · '+row.missing.join(', '))
      add(card,'p','Reviewed '+row.date+' · '+row.age+' days ago')
      row.links.forEach((link,i)=>{
        const line=add(card,'small','')
        add(line,'a',i?'Campus':row.label).href=link.href
        line.append(' · '+link.status+(link.changed?' · Changed since review':''))
      })
      for(const pair of row.pairs)add(add(card,'p',pair.reason+' · '),'a',pair.name).href='../venues/'+pair.id+'/'
    }
  }
  el('query').oninput=el('reason').onchange=render
  render()
}
fetch('sources.json',{cache:'no-store'}).then(r=>r.json()).then(show).catch(()=>{
  el('date').textContent='Could not load the review queue. Reconnect and reload.'
})
