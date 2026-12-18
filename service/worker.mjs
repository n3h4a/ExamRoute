// The build injects the public venue and facility allowlists only.
const {venues,facilities}=/*CATALOG*/{venues:{},facilities:{}}
const home='https://n3h4a.github.io/ExamRoute/'
/*DASHBOARD*/
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const headers={'Cache-Control':'private, no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}
function page(title,content,status=200){
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · ExamRoute</title>
  <style>*{box-sizing:border-box}body{margin:0 auto;padding:20px;max-width:720px;background:#f6f6f0;color:#143e38;font:16px/1.55 system-ui}header,nav{display:flex;gap:14px;flex-wrap:wrap;justify-content:space-between}header{background:#10483f;padding:18px;border-radius:16px;color:white}header a{color:white}section{background:white;border:1px solid #dae3dd;border-radius:18px;padding:18px;margin:16px 0}label,select,input{display:block;width:100%}select,input,button{font:inherit;padding:11px;border-radius:10px;border:1px solid #b4c7c1;margin:6px 0 14px;background:white;color:inherit}button,.cta{display:inline-block;background:#105448;color:white;padding:12px;border-radius:10px;cursor:pointer;margin-right:8px}h1{font-size:28px;line-height:1.2}h2{font-size:19px}a{color:#105448}small{font-size:14px}nav{margin:12px 0}span{color:#955126}</style>
  <header><b>ExamRoute</b><a href="${home}">Back to directory</a></header><h1>${title}</h1>${content}</html>`,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}})
}
async function identity(id){
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('examroute:v1:'+id))
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
}
const opts=(list,selected)=>Object.entries(list).map(([id,label])=>`<option value="${id}" ${selected===id?'selected':''}>${escape(label)}</option>`).join('')
const fail=(code,message)=>page('Request unavailable',`<p>${message}</p><a href="/">Return to reports</a>`,code)
async function handle(req,env){
  const url=new URL(req.url),path=url.pathname
  const db=env.DB
  if(path==='/count')return recordAction(req,db)
  if(path==='/summary'&&req.method==='GET'){
    const {results}=await db.prepare(`WITH ranked AS (
      SELECT venue,facility,observation,observed,reviewed,
        ROW_NUMBER() OVER (PARTITION BY author,venue,facility ORDER BY observed DESC,id DESC) AS pos
      FROM observations WHERE status='approved' AND observed<=?
    ) SELECT venue,facility,observation,MAX(observed) AS observed,MAX(reviewed) AS reviewed,
      SUM(CASE WHEN observed>=date(?,'-90 days') THEN 1 ELSE 0 END) AS accounts
      FROM ranked WHERE pos=1 GROUP BY venue,facility,observation ORDER BY observed DESC`).bind(today(),today()).all()
    return Response.json(results,{headers:{...headers,'Access-Control-Allow-Origin':'https://n3h4a.github.io'}})
  }
  if(!['/','/admin','/dashboard','/mine','/submit','/decision'].includes(path))return fail(404,'Page not found.')
  const id=req.headers.get('oai-authenticated-user-id')
  const admin=!!id && !!env.REVIEWER_EMAIL && req.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.REVIEWER_EMAIL
  const selected=url.searchParams.get('venue')
  if(!id){
    if(req.method!=='GET')return fail(401,'Sign in first.')
    let target=path==='/'&&Object.hasOwn(venues,selected)?'/?venue='+selected:path
    if(url.searchParams.get('lang')==='hi')target+=(target.includes('?')?'&':'?')+'lang=hi'
    return page('Exam centre reports',`<section><p>Sign in to submit an observation or manage your reports. The reviewer sees the venue, facility, availability and date. Approved observations are public without a profile or name.</p><a class="cta" target="_top" href="/signin-with-chatgpt?return_to=${encodeURIComponent(target)}">Sign in with ChatGPT</a></section>`)
  }
  if((path==='/admin'||path==='/dashboard')&&!admin)return fail(403,'Owner access required.')
  if(path==='/dashboard')return req.method==='GET'?dashboard(db,url):fail(405,'Read only.')
  const author=await identity(id)
  const nav=`<nav><a href="/">Report a visit</a><a href="/mine">My reports</a>${admin?'<a href="/dashboard">Analytics</a><a href="/admin">Review queue</a>':''}<a target="_top" href="/signout-with-chatgpt?return_to=/">Sign out</a></nav>`
  if(req.method==='POST'){
    if(req.headers.get('origin')!==url.origin||req.headers.get('content-type')?.split(';')[0]!=='application/x-www-form-urlencoded')return fail(403,'Submit directly from the reporting page.')
    if(Number(req.headers.get('content-length')||Infinity)>2048)return fail(413,'Invalid form size.')
    const form=new URLSearchParams(await req.text())
    if(path==='/submit'){
      const venue=form.get('venue'),observed=form.get('observed')
      const legacy=form.has('facility')||form.has('observation')
      const allowed=['venue','observed',...(legacy?['facility','observation']:Object.keys(facilities))]
      if([...form.keys()].some(k=>!allowed.includes(k)||form.getAll(k).length!==1))return fail(400,'Invalid visit form.')
      const entries=legacy?[[form.get('facility'),form.get('observation')]]:
        Object.keys(facilities).filter(k=>form.get(k)).map(k=>[k,form.get(k)])
      if(!Object.hasOwn(venues,venue)||!entries.length||entries.some(([f,o])=>!Object.hasOwn(facilities,f)||!['available','unavailable'].includes(o))||
        !/^\d{4}-\d{2}-\d{2}$/.test(observed)||!Number.isFinite(Date.parse(observed))||new Date(observed).toISOString().slice(0,10)!==observed||
        observed>today()||Date.parse(today())-Date.parse(observed)>90*86400000)return fail(400,'Check the venue and enter a real date in the past 90 days.')
      const day=today()
      const result=await db.prepare(`WITH visit(facility,observation) AS (VALUES ${entries.map(()=>'(?,?)').join(',')})
        INSERT INTO observations(author,venue,facility,observation,observed,created)
        SELECT ?,?,facility,observation,?,? FROM visit
        WHERE (SELECT count(*) FROM observations WHERE author=? AND created=?)+?<=12
        AND NOT EXISTS (SELECT 1 FROM observations WHERE author=? AND venue=? AND observed=? AND facility IN (SELECT facility FROM visit))`)
        .bind(...entries.flat(),author,venue,observed,day,author,day,entries.length,author,venue,observed).run()
      if(!result.meta.changes)return fail(409,'Nothing submitted. A facility was already reported for that date or this visit exceeds 12 answers today. Check My reports and skip duplicates.')
    }else if(path==='/decision'){
      const decision=form.get('status'),number=Number(form.get('id'))
      if(!Number.isSafeInteger(number)||number<1)return fail(400,'Invalid report.')
      let change
      if(decision==='withdrawn'){
        change=await db.prepare("UPDATE observations SET status='withdrawn' WHERE id=? AND status IN ('pending','approved') AND (author=? OR ?=1)").bind(number,author,admin?1:0).run()
      }else{
        if(!admin||!['approved','rejected'].includes(decision))return fail(403,'Owner access required.')
        change=await db.prepare("UPDATE observations SET status=?,reviewed=? WHERE id=? AND status='pending'").bind(decision,today(),number).run()
      }
      if(!change.meta.changes)return fail(409,'No eligible report found.')
    }else return fail(405,'Invalid request.')
    return new Response(null,{status:303,headers:{...headers,Location:admin&&path==='/decision'?'/admin':'/mine'}})
  }
  if(req.method!=='GET')return fail(405,'Invalid request.')
  if(path==='/'){
    return page('What did you find?',nav+`<section><form action="/submit" method="post">
    <label>Exam centre<select name="venue" required><option value="">Select centre</option>${opts(venues,selected)}</select></label>
    <label>Date observed (India)<input type="date" min="${new Date(Date.parse(today())-90*86400000).toISOString().slice(0,10)}" max="${today()}" required name="observed"></label>
    <p>Confirm or dispute a listing with your own visit. Choose at least one answer. Skip anything you did not check. Each answer is reviewed separately. Limit 12 answers per day.</p>
    ${Object.entries(facilities).map(([key,label])=>'<label>'+escape(label)+'<select name="'+key+'"><option value="">Skip · did not check</option><option value="available">Available</option><option value="unavailable">Unavailable</option></select></label>').join('')}
    <p>Submit only what you observed in the last 90 days. The app stores a hashed account identifier for access control. Pending reports are private to you and the reviewer. Approved venue, facility, availability and dates become public. You can withdraw a report from My reports.</p>
    <button>Submit for review</button></form></section>`)
  }
  if(!['/mine','/admin'].includes(path))return fail(405,'Open the report form first.')
  const managing=path==='/admin'
  const offset=Math.max(0,Math.min(1000000,parseInt(url.searchParams.get('offset'))||0))
  const sql="SELECT id,venue,facility,observation,observed,status FROM observations WHERE "+(managing?"status IN ('pending','approved')":"author=?")+" ORDER BY (status='pending') DESC,id DESC LIMIT 31 OFFSET ?"
  const {results}=await db.prepare(sql).bind(...(managing?[offset]:[author,offset])).all()
  const items=results.slice(0,30).map(r=>{
    const actions=managing&&r.status==='pending'?[['approved','Approve'],['rejected','Reject']]:['pending','approved'].includes(r.status)?[['withdrawn','Withdraw']]:[]
    return `<section><span>${escape(r.status)}</span><h2>${escape(venues[r.venue])}</h2><p>${escape(facilities[r.facility])} · ${escape(r.observation)} · ${escape(r.observed)}</p><form method="post" action="/decision"><input type="hidden" name="id" value="${r.id}">${actions.map(([value,text])=>'<button name="status" value="'+value+'">'+text+'</button>').join('')}</form></section>`
  }).join('')
  return page(managing?'Review queue':'My reports',nav+(managing?'<p>Approve only corroborated observations. Reject uncertain reports. A single visit cannot establish an exam policy.</p>':'')+(items||'<section>No reports yet.</section>')+(offset?'<a href="?offset='+Math.max(0,offset-30)+'">Previous</a> ':'')+(results.length>30?'<a href="?offset='+(offset+30)+'">Next</a>':''))
}
const hindiLabels={
  'Back to directory':'सूची पर लौटें','Exam centre reports':'परीक्षा केंद्र की रिपोर्ट','Sign in with ChatGPT':'ChatGPT से साइन इन करें',
  'Sign in to submit an observation or manage your reports. The reviewer sees the venue, facility, availability and date. Approved observations are public without a profile or name.':'रिपोर्ट भेजने या देखने के लिए साइन इन करें। समीक्षक केंद्र, सुविधा, उपलब्धता और तारीख देखेंगे। स्वीकृत जानकारी बिना नाम या प्रोफ़ाइल के सार्वजनिक होगी।',
  'What did you find?':'केंद्र पर क्या मिला?','Report a visit':'अनुभव साझा करें','My reports':'मेरी रिपोर्ट','Sign out':'साइन आउट',
  'Exam centre':'परीक्षा केंद्र','Select centre':'केंद्र चुनें','Date observed (India)':'केंद्र पर जाने की तारीख (भारत)',
  'Confirm or dispute a listing with your own visit. Choose at least one answer. Skip anything you did not check. Each answer is reviewed separately. Limit 12 answers per day.':'अपने अनुभव के आधार पर कम से कम एक उत्तर चुनें। जो नहीं देखा उसे छोड़ दें। हर उत्तर की अलग समीक्षा होगी। रोज़ अधिकतम 12 उत्तर भेज सकते हैं।',
  'Skip · did not check':'छोड़ें · जाँच नहीं की','Available':'उपलब्ध','Unavailable':'अनुपलब्ध','Bag storage':'बैग रखने की जगह','Drinking water':'पीने का पानी','Toilets':'शौचालय','Step-free entrance':'बिना सीढ़ियों वाला प्रवेश','Parking':'पार्किंग','Waiting area':'प्रतीक्षा की जगह',
  'Submit only what you observed in the last 90 days. The app stores a hashed account identifier for access control. Pending reports are private to you and the reviewer. Approved venue, facility, availability and dates become public. You can withdraw a report from My reports.':'केवल पिछले 90 दिनों की जानकारी दें। पहुँच नियंत्रण के लिए खाते की पहचान हैश के रूप में रखी जाती है। लंबित रिपोर्ट सिर्फ़ आप और समीक्षक देख सकते हैं। मंज़ूरी के बाद केंद्र, सुविधा, उपलब्धता और तारीखें सार्वजनिक होंगी। आप मेरी रिपोर्ट से रिपोर्ट वापस ले सकते हैं।',
  'Submit for review':'समीक्षा के लिए भेजें','Withdraw':'वापस लें','approved':'स्वीकृत','pending':'लंबित','withdrawn':'वापस ली गई','rejected':'अस्वीकृत',
  'No reports yet.':'अभी कोई रिपोर्ट नहीं है।','Next':'आगे','Previous':'पीछे','Request unavailable':'अनुरोध पूरा नहीं हुआ','Return to reports':'रिपोर्ट पर लौटें',
  'Check the venue and enter a real date in the past 90 days.':'केंद्र जाँचें और पिछले 90 दिनों की सही तारीख दें।',
  'Nothing submitted. A facility was already reported for that date or this visit exceeds 12 answers today. Check My reports and skip duplicates.':'कुछ नहीं भेजा गया। उस तारीख की रिपोर्ट पहले भेजी गई है या आज के 12 उत्तर पूरे हो गए हैं। मेरी रिपोर्ट देखें।',
  'Invalid visit form.':'रिपोर्ट फ़ॉर्म जाँचें।','No eligible report found.':'कोई योग्य रिपोर्ट नहीं मिली।','Service unavailable. Please retry later.':'सेवा उपलब्ध नहीं है। बाद में प्रयास करें।'
}
async function languageResponse(req,response){
  const url=new URL(req.url)
  if(url.searchParams.get('lang')!=='hi'||!['/','/mine','/submit','/decision'].includes(url.pathname))return response
  if(response.status===303&&response.headers.get('Location')==='/mine'){
    response.headers.set('Location','/mine?lang=hi')
    return response
  }
  if(!response.headers.get('Content-Type')?.includes('text/html'))return response
  const translate=s=>Object.hasOwn(hindiLabels,s)?hindiLabels[s]:s
  const html=(await response.text()).replace('<html lang="en">','<html lang="hi">')
    .replace(/>([^<>]+)</g,(_,text)=>'>'+text.split(' · ').map(s=>translate(s==='available'?'Available':s==='unavailable'?'Unavailable':s)).join(' · ')+'<')
    .replaceAll('Skip · did not check',hindiLabels['Skip · did not check'])
    .replace(/(action|href)="(\/(?:mine|submit|decision)?)"/g,'$1="$2?lang=hi"')
    .replaceAll('href="?offset=','href="?lang=hi&amp;offset=')
  return new Response(html,{status:response.status,headers:response.headers})
}
export default {async fetch(req,env){
  try{return await languageResponse(req,await handle(req,env))}
  catch{return languageResponse(req,fail(503,'Service unavailable. Please retry later.'))}
}}
