// ER01 | 16-byte salt | 12-byte nonce | AES-GCM ciphertext + tag
async function backupBytes(data,password,reading=false){
  const encoder=new TextEncoder()
  const magic=encoder.encode('ER01')
  const header=reading?data.slice(0,32):crypto.getRandomValues(new Uint8Array(32))
  if(!reading)header.set(magic)
  if(!magic.every((b,i)=>header[i]===b))throw Error('format')
  const source=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey'])
  const key=await crypto.subtle.deriveKey({
    name:'PBKDF2',salt:header.slice(4,20),hash:'SHA-256',iterations:600000
  },source,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
  const options={name:'AES-GCM',iv:header.slice(20),additionalData:header}
  if(reading){
    const plain=await crypto.subtle.decrypt(options,key,data.slice(32))
    return JSON.parse(new TextDecoder().decode(plain))
  }
  const bytes=await crypto.subtle.encrypt(options,key,encoder.encode(JSON.stringify(data)))
  return new Blob([header,bytes],{type:'application/octet-stream'})
}

function restorePreview(data,local,bookmarks,directory,guides){
  const ensure=ok=>{if(!ok)throw Error('Invalid or incompatible backup')}
  const text=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[\x00-\x1f\x7f]/.test(s)
  const date=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\dT\d\d:\d\d$|^2100-\d\d-\d\dT\d\d:\d\d$/.test(s)&&
    new Date(s+':00Z').toISOString().slice(0,16)===s&&s>='2025-01-01T00:00'
  const minutes=(s,min,max)=>typeof s==='string'&&/^\d{1,5}$/.test(s)&&+s>=min&&+s<=max
  ensure(Array.isArray(data.trips)&&data.trips.length<=1000&&Array.isArray(data.saved)&&data.saved.length<=1000)
  const additions=new Set()
  for(const name of data.saved){
    ensure(directory.has(name))
    if(!bookmarks.has(name))additions.add(name)
  }
  const incoming=new Map(),skipped=[]
  const identity=(id,p)=>JSON.stringify([p.venue||id,p.report])
  const known=new Set([...local].map(([id,p])=>identity(id,p)))
  for(const entry of data.trips){
    ensure(Array.isArray(entry)&&entry.length===2)
    const [id,p]=entry
    const name=p.venue??id
    ensure(text(id,200)&&text(name,200)&&(id===name||/^trip-[0-9a-f-]{36}$/.test(id)))
    if(p.privateAddress!==undefined)ensure(text(p.privateAddress,220)&&name.length<=75&&!directory.has(name))
    else ensure(directory.has(name))
    ensure(p.exam===undefined||p.exam===''||guides.has(p.exam))
    ensure(Array.isArray(p.done)&&p.done.length<=6&&new Set(p.done).size===p.done.length&&
      p.done.every(n=>Number.isInteger(n)&&n>=0&&n<(p.exam?6:4)))
    ensure((p.report===''?(p.travel===''||minutes(p.travel,1,2880)):date(p.report)&&minutes(p.travel,1,2880))&&minutes(p.buffer,0,720))
    ensure(p.finish===undefined||p.finish===''||(date(p.finish)&&p.finish>p.report&&p.report))
    if(p.extras!==undefined)ensure((typeof module==='undefined'?validExtras:require('./family.js').validExtras)(p.extras))
    const fingerprint=identity(id,p)
    if(local.has(id)||incoming.has(id)||known.has(fingerprint)){
      skipped.push(name)
      continue
    }
    known.add(fingerprint)
    incoming.set(id,{venue:name,privateAddress:p.privateAddress,exam:p.exam||'',done:p.done,
      report:p.report,finish:p.finish||'',travel:p.travel,buffer:p.buffer,extras:p.extras})
  }
  return {incoming,additions,skipped}
}

function setupBackup(plans,key,refresh){
  byId('backup').onclick=()=>{
    const body=tool('Back up or restore')
    if(!crypto.subtle)return body.append(element('p','Open ExamRoute over HTTPS to use encrypted backups.'))
    const directory=new Set(venues.map(v=>v[0]))
    const contents=()=>({saved:[...saved],trips:[...plans].map(([id,{journey,...trip}])=>[id,trip])})
    const preview=data=>restorePreview(data,plans,saved,directory,examGuides)
    const form=element('div','')
    form.id='vault'
    form.innerHTML='<p>Move your trips, addresses, checklists and saved centres between devices. Card files and analytics preferences stay out of the backup.</p>'+
      '<label for="secret">Backup passphrase</label><input id="secret" type="password" autocomplete="off" maxlength="256" placeholder="At least 12 characters">'+
      '<p>Use a unique passphrase. Keep it separately. We cannot recover it.</p>'+
      '<button id="exportFile" class="action">Download encrypted backup</button>'+
      '<hr><label for="importFile">Restore from an .examroute file</label><input id="importFile" type="file" accept=".examroute">'+
      '<button id="inspect">Preview restore</button><p id="backupStatus" role="status"></p><div id="restoreSummary"></div>'
    body.append(form)
    const secret=byId('secret'),file=byId('importFile'),status=byId('backupStatus'),summary=byId('restoreSummary')
    const download=byId('exportFile'),inspect=byId('inspect')
    const clear=()=>{summary.replaceChildren();status.textContent=''}
    file.onchange=secret.oninput=clear
    byId('tool').addEventListener('close',()=>{secret.value=file.value='';form.remove()},{once:true})
    async function handle(reading){
      clear()
      const password=secret.value,selected=file.files[0]
      if(password.trim().length<12){status.textContent='Enter at least 12 characters.';return}
      if(reading&&(!selected||selected.size>2097152)){status.textContent='Choose a backup up to 2 MB.';return}
      secret.value=''
      download.disabled=inspect.disabled=file.disabled=secret.disabled=true
      status.textContent=reading?'Checking file…':'Encrypting…'
      try{
        if(!reading){
          const data=contents()
          preview(data)
          const blob=await backupBytes(data,password)
          if(!form.isConnected)return
          if(blob.size>2097152)throw Error('size')
          const link=element('a','')
          link.href=URL.createObjectURL(blob)
          link.download='examroute-'+new Date().toISOString().slice(0,10)+'.examroute'
          link.click()
          setTimeout(()=>URL.revokeObjectURL(link.href),30000)
          status.textContent='Download requested · '+plans.size+' trips · '+saved.size+' saved centres. Preview the file below to verify your passphrase before clearing this device.'
          return
        }
        const data=await backupBytes(new Uint8Array(await selected.arrayBuffer()),password,true)
        if(!form.isConnected)return
        const {incoming,additions,skipped}=preview(data)
        status.textContent=incoming.size+' new trips · '+additions.size+' new centres · '+skipped.length+' trips skipped'
        summary.append(element('p','Existing trip IDs and matching venue and reporting times are skipped. Nothing is replaced.'))
        for(const p of incoming.values())summary.append(element('p',p.venue+' · '+(p.report?p.report.replace('T',' ')+' IST':'No time set')+' · '+p.done.length+' checks'))
        for(const name of additions)summary.append(element('p','Save · '+name))
        for(const name of skipped)summary.append(element('small','Skipped · '+name))
        if(!incoming.size&&!additions.size)return
        const apply=element('button','Restore new items')
        apply.className='action'
        apply.onclick=()=>{
          try{
            const old=localStorage.getItem(key)
            const stored=JSON.parse(localStorage.getItem(storageKey)||'[]')
            if((old||'[]')!==JSON.stringify([...plans])||stored.length!==saved.size||stored.some(s=>!saved.has(s))){
              status.textContent='Storage changed. Reload ExamRoute and preview again.'
              return
            }
            const next=new Set([...saved,...additions])
            localStorage.setItem(key,JSON.stringify([...plans,...incoming]))
            try{localStorage.setItem(storageKey,JSON.stringify([...next]))}
            catch(error){
              if(old===null)localStorage.removeItem(key)
              else localStorage.setItem(key,old)
              throw error
            }
            for(const [id,p] of incoming)plans.set(id,p)
            saved=next
            refresh()
            summary.replaceChildren()
            file.value=''
            status.textContent='Restored. Open My trips or Saved to review.'
          }catch{status.textContent='Storage unavailable. Check device space and reload.'}
        }
        summary.prepend(apply)
      }catch{
        status.textContent=reading?'Check the passphrase and file. Damaged or incompatible backups cannot be restored.':'Backup unavailable. Check your saved trips and browser storage.'
      }finally{download.disabled=inspect.disabled=file.disabled=secret.disabled=false}
    }
    download.onclick=()=>handle(false)
    inspect.onclick=()=>handle(true)
  }
}
if(typeof module!=='undefined')module.exports={backupBytes,restorePreview}
