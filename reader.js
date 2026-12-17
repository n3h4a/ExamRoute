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
function nearWord(a,b){
  if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false
  if(a.length<b.length)return nearWord(b,a)
  let i=0
  while(i<a.length&&a[i]===b[i])i++
  if(a.length>b.length)return a.slice(i+1)===b.slice(i)
  return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}
function buildMatcher(rows){
  const words=value=>[...new Set(normalize(value).match(/[\p{L}\p{M}\d]+/gu)||[])]
    .filter(w=>w.length>1&&!/^(of|the|and|in|on|at|gate|phase|plot|sector|road|area|jaipur|rajasthan|no|sp|\d{6})$/.test(w))
  const freq=new Map()
  const index=rows.map(([name,address,,,,area,alias])=>{
    const names=words(name+' '+(alias||''))
    const all=words([name,address,area,alias].join(' '))
    for(const w of all)freq.set(w,(freq.get(w)||0)+1)
    return {name,address,names,all,ids:identifiers(address)}
  })
  return value=>{
    const query=words(value),ids=identifiers(value)
    const repeated=Object.keys(ids).filter(key=>{
      const re={Gate:/\bgate\s*(?:no\.?\s*)?\d+[a-z]?/gi,Phase:/\bphase[\s:-]*(?:\d+|[ivx]+)/gi,PIN:/\b\d{6}\b/g,Sector:/\bsector\s*\d+[a-z]?/gi,'Plot (SP)':/\bsp[\s-]*\d+/gi}[key]
      return new Set((normalize(value).match(re)||[]).map(v=>identifiers(v)[key])).size>1
    })
    return index.map(row=>{
      const conflicts=[...repeated],unknown=[],confirmed=[]
      for(const key of Object.keys(ids)){
        if(!ids[key])continue
        if(!row.ids[key])unknown.push(key)
        else if(ids[key].replace(/^0+(?=\d)/,'')!==row.ids[key].replace(/^0+(?=\d)/,''))conflicts.push(key)
        else confirmed.push(key)
      }
      let score=normalize(value).includes(normalize(row.name))?50:0,strong=score>0
      const hits=[]
      for(const q of query){
        const w=row.all.includes(q)?q:row.all.find(x=>nearWord(q,x))
        if(!w||hits.includes(w))continue
        hits.push(w)
        const weight=Math.log2(1+rows.length/freq.get(w))
        if(row.names.includes(w)&&freq.get(w)<=5&&(!/^\d+$/.test(w)||w.length>=3))strong=true
        score+=weight*(w===q?1:.65)*(row.names.includes(w)?2:1)
      }
      return {...row,hits,score,strong,conflicts:[...new Set(conflicts)],unknown,confirmed}
    }).filter(r=>r.strong||r.hits.filter(w=>! /^\d+$/.test(w)).length>=2).sort((a,b)=>b.score-a.score).slice(0,4)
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

function setupReader(open){
  const match=buildMatcher(venues)
  const dialog=byId('reader'),field=byId('venueBlock'),file=byId('cardFile')
  const status=byId('scanStatus'),output=byId('matches')
  let controller,report=''
  function render(){
    output.replaceChildren()
    const list=match(field.value)
    byId('matchCount').textContent=!field.value.trim()?'':list.length?
      'Compare every detail with your card. Suggestions are not verified assignments.':
      'No clear match. Add the institution name or use the manual planner.'
    for(const row of list){
      const box=element('article','')
      box.append(element('strong',row.name),element('p',row.address),element('small','Matched words · '+row.hits.join(', ')))
      if(row.confirmed.length)box.append(element('p','Agrees on '+row.confirmed.join(', ')))
      if(row.unknown.length)box.append(element('p','Check separately · '+row.unknown.join(', ')))
      if(row.conflicts.length){
        const warning=element('p','Mismatch · '+row.conflicts.join(', ')+'. Check the original notice.')
        warning.className='mismatch'
        box.append(warning)
      }else{
        const button=element('button','I checked this centre · Review trip')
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
      const data=cardFields(raw)
      if(job.signal.aborted)return
      // Only accept unlabelled crops when short and free of common personal fields.
      if(!data.address && raw.length<=240 && !/candidate|roll|registration|birth|dob|name|email|@|\d{7}|application|phone|mobile|father|mother|signature|gender|category/i.test(raw)
        && match(raw).some(row=>row.strong))data.address=raw.trim()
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
