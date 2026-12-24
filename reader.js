// Accept only explicitly labelled fields. Never infer reporting time from exam start.
function cardFields(raw){
  const text=raw.slice(0,16000).replace(/[०-९]/g,d=>String(d.charCodeAt(0)-2406))
  const dates=[...text.matchAll(/\b(?:exam(?:ination)? date|date of (?:the )?exam(?:ination)?)\s*[:–-]?\s*(\d{1,2})[./-](\d{1,2})[./-](20\d\d)\b/gi)]
  const times=[...text.matchAll(/\breporting time\s*[:–-]?\s*(\d{1,2}):(\d\d)\s*([ap]\.?m\.?)?\b/gi)]
  let report=''
  if(dates.length===1 && times.length===1 &&
    !/^\s*(?:to\b|[-–/]\s*\d|or\b)/i.test(text.slice(times[0].index+times[0][0].length)) &&
    !/^\s*(?:to\b|[-–/]\s*\d|or\b)/i.test(text.slice(dates[0].index+dates[0][0].length))){
    const [,day,month,year]=dates[0], [,hour,min,ampm]=times[0]
    const pad=n=>String(n).padStart(2,'0')
    const date=year+'-'+pad(month)+'-'+pad(day)
    const h=ampm?hour%12+(/p/i.test(ampm)?12:0):+hour
    if((!ampm||(+hour>=1&&+hour<=12))&&h<24&&+min<60&&
      new Date(Date.UTC(+year,month-1,+day)).toISOString().startsWith(date))
      report=date+'T'+pad(h)+':'+min
  }
  const block=text.split(/(?:\b(?:exam(?:ination)?\s+)?(?:venue|cent[er]{2})(?:\s+(?:name|address|details))?|परीक्षा केन्द्र)\s*[:–-]\s*/i)
  const address=block.slice(1).map(part=>part.split(/\b(?:candidate|name of candidate|roll|dob|date of|instructions?|exam(?:ination)? date|reporting|time|gate closing|registration|application|signature|shift|father|mother|gender|category|mobile|email)\b/i)[0].split(/\r?\n/).slice(0,4).join(' ').trim()).join(' ').slice(0,500)
  return {address,report:block.length===2?report:''}
}

// Bounded single-edit comparison, including a neighbouring letter swap.
function nearWord(a,b,minLength=5){
  if(Math.min(a.length,b.length)<minLength||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false
  if(a.length<b.length)return nearWord(b,a,minLength)
  let i=0
  while(i<a.length&&a[i]===b[i])i++
  if(a.length>b.length)return a.slice(i+1)===b.slice(i)
  return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
function buildMatcher(rows){
  const tokens=s=>normalize(s).match(/[\p{L}\p{M}\d]+/gu)||[]
  const phrase=s=>' '+tokens(s).join(' ')+' '
  const areas=[...new Set(rows.map(v=>v[5]))].filter(a=>a!=='University of Rajasthan')
  const words=value=>[...new Set(normalize(value).match(/[\p{L}\p{M}\d]+/gu)||[])]
    .filter(w=>w.length>1&&!/^(of|the|and|in|on|at|gate|phase|plot|sector|road|area|jaipur|rajasthan|no|sp|\d{6})$/.test(w))
  const freq=new Map()
  const index=rows.map(([name,address,source,url,note,area,alias,,pins,,checked])=>{
    const names=words(name+' '+(alias||''))
    const all=words([name,address,area,alias].join(' '))
    for(const w of all)freq.set(w,(freq.get(w)||0)+1)
    return {name,address,names,all,ids:identifiers(address),area,source,url,note,pins,checked,title:tokens(name)}
  })
  return (value,includeAll=false)=>{
    const query=words(value),ids=identifiers(value)
    const repeated=Object.keys(ids).filter(key=>ids[key]?.includes(' / '))
    const input=tokens(value),line=phrase(value)
    const places=areas.filter(a=>line.includes(phrase(a)))
    return index.map(row=>{
      const conflicts=[...repeated],unknown=[],confirmed=[]
      for(const key of Object.keys(ids)){
        if(!ids[key]||repeated.includes(key))continue
        if(key==='PIN'&&row.pins&&!row.pins.includes(ids.PIN))conflicts.push(key)
        else if(!row.ids[key])unknown.push(key)
        else if(ids[key]!==row.ids[key])conflicts.push(key)
        else confirmed.push(key)
      }
      // Compare the full name in order, retaining city and state words.
      const exact=line.includes(' '+row.title.join(' ')+' ')
      const similar=!exact&&input.some((_,i)=>{
        if(i+row.title.length>input.length)return false
        let edits=0
        return row.title.every((word,j)=>word===input[i+j]||
          (++edits===1&&nearWord(word,input[i+j],row.title.length>1&&word.length===5?4:5)))
      })
      const prefix=row.title.length>3&&line.includes(' '+row.title.slice(0,3).join(' ')+' ')
      let score=(exact||similar)?(exact?50:42)+row.title.length*3:prefix?14:0,strong=score>0
      if(places.includes(row.area)){score+=24;confirmed.push('Area')}
      else if(places.length&&!places.some(a=>phrase(row.address).includes(phrase(a))))conflicts.push('Area')
      const hits=[]
      for(const q of query){
        const w=row.all.includes(q)?q:row.all.find(x=>nearWord(q,x))
        if(!w||hits.includes(w))continue
        hits.push(w)
        const weight=Math.log2(1+rows.length/freq.get(w))
        if(row.names.includes(w)&&freq.get(w)<=5&&(!/^\d+$/.test(w)||w.length>=3))strong=true
        score+=weight*(w===q?1:.65)*(row.names.includes(w)?2:1)
      }
      return {...row,hits,score,strong,exact,similar,conflicts:[...new Set(conflicts)],unknown,confirmed}
    }).filter(r=>includeAll||r.strong||r.hits.some(w=>freq.get(w)<=5)&&r.hits.length>=2)
      .sort((a,b)=>b.score-a.score).slice(0,includeAll?rows.length:4)
  }
}

async function scanCard(file,hindi,signal,progress){
  if(file.size>10*1024*1024)throw Error('size')
  const canvas=document.createElement('canvas')
  const fit=(w,h)=>{
    const scale=Math.min(2100/Math.max(w,h),2)
    canvas.width=Math.ceil(w*scale)
    canvas.height=Math.ceil(h*scale)
    return scale
  }
  if(file.type==='application/pdf'){
    const pdf=await import('./vendor/pdf.min.mjs')
    pdf.GlobalWorkerOptions.workerSrc=new URL('vendor/pdf.worker.min.mjs',location.href).href
    const task=pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,maxImageSize:16000000,useSystemFonts:true})
    try{
      const doc=await task.promise
      const page=await doc.getPage(1)
      const text=(await page.getTextContent()).items.map(i=>(i.str||'')+(i.hasEOL?'\n':' ')).join('')
      if(cardFields(text).address||text.trim().length>100)return text
      const view=page.getViewport({scale:1})
      await page.render({canvasContext:canvas.getContext('2d'),viewport:page.getViewport({scale:fit(view.width,view.height)})}).promise
    }finally{await task.destroy()}
  }else{
    if(!['image/png','image/jpeg'].includes(file.type))throw Error('type')
    const bitmap=await createImageBitmap(file)
    fit(bitmap.width,bitmap.height)
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
    bitmap.close()
  }
  signal.throwIfAborted()
  progress('Preparing text recognition…')
  await import('./vendor/tesseract.min.js')
  const base=new URL('vendor/',location.href).href
  const worker=await window.Tesseract.createWorker(hindi?'eng+hin':'eng',1,{
    workerPath:base+'worker.min.js',workerBlobURL:false,corePath:base+'tesseract-core-lstm.wasm.js',
    langPath:base.slice(0,-1),cacheMethod:'none',
    logger:m=>{if(m.status==='recognizing text')progress('Reading image · '+Math.round(m.progress*100)+'%')}
  })
  try{
    signal.throwIfAborted()
    return (await worker.recognize(canvas)).data.text
  }finally{await worker.terminate()}
}

function scannedFields(raw,match){
  const data=cardFields(raw)
  // Only accept short unlabelled crops without common personal fields.
  if(!data.address && raw.length<=240 && !/candidate|roll|registration|birth|dob|name|email|@|\d{7}|application|phone|mobile|father|mother|signature|gender|category/i.test(raw)
    && match(raw).some(row=>row.strong))data.address=raw.trim()
  return data
}

function setupReader(open){
  const match=buildVenueSearch(venues,venueWeights)
  const dialog=byId('reader'),field=byId('venueBlock'),file=byId('cardFile')
  const status=byId('scanStatus'),output=byId('matches')
  let controller,report=''
  function render(){
    output.replaceChildren()
    const list=match(field.value)
    const close=list.length>1&&list[1].score>=list[0].score*.8&&!list[1].conflicts.length
    byId('matchCount').textContent=!field.value.trim()?'':list.length?
      close?'Several names match. Compare the locality and full institution name before choosing.':
      'Compare every detail with your card. Suggestions are not verified assignments.':
      'No clear match. Add the institution name or use the manual planner.'
    for(const row of list){
      const box=element('article','')
      if(row.recovered){
        box.append(element('small',row.translated?'Hindi name match · Verify the address':'Approximate name · Verify the address'))
        const why=element('details','')
        why.append(element('summary','Why this suggestion?'),element('p',
          row.wordEvidence?'Name fragments and matching words support this suggestion. Check every number separately.':
          'Similar letter groups can recover missing spaces or spelling errors. Check every number separately.'))
        box.append(why)
      }
      const source=element('a',row.source+' ↗')
      source.href=row.url
      source.target='_blank'
      source.rel='noopener noreferrer'
      box.append(element('small',row.area+' · '+(row.exact?'Full name found':row.similar?'Possible spelling correction':'Partial match')),
        element('strong',row.name),element('p',row.address),source,element('small','Source checked '+row.checked))
      const limited=row.source.includes('archive')||row.source.includes('ExamStay')||row.source.includes('JVBI')||row.address===row.area
      if(row.pins||limited){
        const warning=element('p',row.note)
        if(!row.pins)warning.textContent=(row.address===row.area?'Locality only. ':'')+(row.note||'Historical or third-party source. Check your current notice.')
        warning.className='mismatch'
        box.append(warning)
      }
      if(row.confirmed.length)box.append(element('p','Agrees on '+row.confirmed.join(', ')))
      if(row.unknown.length)box.append(element('p','Check separately · '+row.unknown.join(', ')))
      if(row.conflicts.length){
        const entered=identifiers(field.value)
        const details=row.conflicts.map(k=>k==='Area'?'Area':k+' ('+entered[k]+' vs '+(row.ids[k]||row.pins?.join(' / ')||'unknown')+')')
        const warning=element('p','Mismatch · '+details.join(', ')+'. Check the original notice.')
        warning.className='mismatch'
        box.append(warning)
      }else{
        const button=element('button','I checked this centre · Review trip')
        if(!row.exact||row.recovered||close||row.pins||limited||row.unknown.length||row!==list[0]){
          const check=document.createElement('input')
          check.type='checkbox'
          const label=element('label','')
          label.append(check,' I verified the full address against my official notice.')
          button.disabled=true
          button.textContent='Review trip'
          check.onchange=()=>{button.disabled=!check.checked}
          box.append(label)
        }
        button.onclick=()=>{
          const draft=report
          reset()
          dialog.close()
          open(row.name,draft)
        }
        box.append(button)
      }
      output.append(box)
    }
  }
  function reset(){
    controller?.abort()
    report=field.value=file.value=status.textContent=''
    render()
  }
  byId('readCard').onclick=()=>{reset();dialog.showModal();field.focus()}
  byId('exitReader').onclick=()=>dialog.close()
  dialog.addEventListener('close',reset)
  field.oninput=()=>{controller?.abort();report=status.textContent='';render()}
  byId('sampleCard').onclick=()=>{reset();field.value='iDZ Sitaprua, Gate 2, Phase III, 302022';render()}
  file.onchange=async()=>{
    const selected=file.files[0]
    if(!selected)return
    reset()
    const job=controller=new AbortController()
    const progress=msg=>{if(!job.signal.aborted)status.textContent=msg}
    const timer=setTimeout(()=>{progress('Scan timed out. Enter the venue below.');job.abort()},60000)
    try{
      progress('Reading on this device…')
      const raw=await scanCard(selected,byId('hindiOCR').checked,job.signal,progress)
      const data=scannedFields(raw,match)
      if(job.signal.aborted)return
      field.value=data.address
      report=data.address?data.report:''
      progress(!data.address?'No labelled venue found. Type the centre below.':report?
        'Check reporting time · '+report.replace('T',' ')+' IST. Used for new trips only. Editing the address clears this time.':
        'Check the address. Set reporting time manually.')
      render()
    }catch{
      progress(selected.size>10485760?'File too large. Choose up to 10 MB.':'Could not read this file. Try a clear crop, reconnect or enter the venue below.')
    }finally{clearTimeout(timer)}
  }
}
