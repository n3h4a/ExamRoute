// ER1 encodes OCR fidelity and two ranked outcomes, never input strings.
function studyRank(list,expected){
  if(!list.length)return 'N'
  if(list[0].conflicts.length)return 'C'
  if(list[0].name===expected)return 'T'
  return list.some(r=>r.name===expected&&!r.conflicts.length)?'L':'W'
}

if(typeof module!=='undefined')module.exports=studyRank
else {
  const dialog=byId('study'),agree=byId('agreeStudy'),inputs=byId('studyInputs')
  const truth=byId('truth'),text=byId('transcript'),file=byId('crop'),hi=byId('studyHindi')
  const result=byId('studyResult'),link=byId('sendScore'),match=buildMatcher(venues)
  let job
  venues.map(([name],i)=>new Option(name,i)).sort((a,b)=>a.text.localeCompare(b.text))
    .forEach(option=>truth.add(option))

  function clearStudy(){
    job?.abort()
    inputs.disabled=true
    agree.checked=hi.checked=false
    file.value=text.value=truth.value=result.textContent=''
    link.hidden=true
    link.removeAttribute('href')
  }
  function openStudy(){
    clearStudy()
    dialog.showModal()
    dialog.scrollTop=0
  }
  byId('joinStudy').onclick=openStudy
  byId('leaveStudy').onclick=()=>dialog.close()
  dialog.onclose=clearStudy
  agree.onchange=()=>agree.checked?inputs.disabled=false:clearStudy()
  byId('evaluateCrop').onclick=async()=>{
    const crop=file.files[0],typed=text.value.trim(),mode=hi.checked
    if(!agree.checked||inputs.disabled)return
    if(!truth.value||!typed||!crop||crop.size>10485760||!['image/png','image/jpeg'].includes(crop.type)){
      result.textContent='Check all three fields and image size · तीनों फ़ील्ड और फ़ाइल आकार जाँचें'
      return
    }
    const expected=venues[truth.value]?.[0]
    const score=value=>studyRank(match(value),expected)
    const manual=score(cardFields(typed).address||typed)
    const current=job=new AbortController()
    inputs.disabled=true
    result.textContent='Reading locally… · जाँच जारी है…'
    function finish(fidelity,scan){
      if(current.signal.aborted)return
      const code=['ER1',mode?'H':'E',expected?'I':'O',fidelity,manual,scan].join('-')
      const labels={T:'first / पहला',L:'lower / नीचे',W:'other / अन्य',C:'conflict / विरोध',N:'none / कोई नहीं',F:'scan failed / विफल'}
      result.textContent=code+' · Typed / लिखा — '+labels[manual]+' · Scan / स्कैन — '+labels[scan]
      link.href='https://github.com/n3h4a/ExamRoute/issues/new?title=Reader%20study&body='+code
      link.hidden=false
    }
    const timer=setTimeout(()=>{finish('F','F');current.abort()},60000)
    try{
      const raw=await scanCard(crop,mode,current.signal,()=>{})
      const compact=s=>s.normalize('NFC').replace(/\s+/g,' ').trim()
      finish(compact(raw)===compact(typed)?'S':'D',score(scannedFields(raw,match).address))
    }catch{finish('F','F')}
    finally{clearTimeout(timer)}
  }
  if(location.hash==='#study')openStudy()
  window.addEventListener('hashchange',()=>{if(location.hash==='#study'&&!dialog.open)openStudy()})
  window.addEventListener('pagehide',clearStudy)
}
