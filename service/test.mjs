import assert from 'node:assert/strict'
import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
const catalog=JSON.parse(fs.readFileSync('directory.js','utf8').slice('const publicDirectory='.length))
const venues=Object.fromEntries(catalog.venues.map(v=>[v[9],v[0]]))
import code from './build.cjs'
import facilities from '../facilities.js'
const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('service/0001.sql','utf8'))
db.exec(fs.readFileSync('service/0002.sql','utf8'))
db.exec(fs.readFileSync('service/0003.sql','utf8'))
const env={REVIEWER_EMAIL:'owner@example.test',DB:{prepare(sql){const query=db.prepare(sql);return {bind(...args){return {all:()=>({results:query.all(...args)}),run:()=>({meta:query.run(...args)})}},all:()=>({results:query.all()})}}}}
const site='https://example.test'
env.DB.batch=statements=>statements.map(statement=>statement.all())
function call(path,user,values,origin=site){
  const body=values?new URLSearchParams(values):null
  const headers={origin}
  if(user){headers['oai-authenticated-user-id']=user;headers['oai-authenticated-user-email']=user+'@example.test'}
  if(body)headers['content-length']=String(body.toString().length)
  return worker.fetch(new Request(site+path,{headers,body,method:values?'POST':'GET'}),env)
}
const submit={venue:Object.keys(venues)[0],facility:'water',observed:new Date(Date.now()+19800000).toISOString().slice(0,10),observation:'available'}
assert.equal((await call('/submit',null,submit)).status,401)
assert.equal((await call('/submit','a',submit,'https://elsewhere.test')).status,403)
assert.equal((await call('/submit','a',{...submit,facility:'other'})).status,400)
assert.equal((await call('/submit','a',submit)).status,303)
assert.equal((await call('/submit','a',submit)).status,409)
assert.equal((await call('/admin','a')).status,403)
assert.match(await (await call('/mine','b')).text(),/No reports yet/)
assert.match(await (await call('/admin','owner')).text(),/Approve/)
assert.deepEqual(await (await call('/summary')).json(),[])
const decision={id:1,status:'approved'}
assert.equal((await call('/decision','a',decision)).status,403)
assert.equal((await call('/decision','owner',decision)).status,303)
assert.deepEqual(await (await call('/summary')).json(),[{...submit,reviewed:submit.observed,accounts:1}])
decision.status='withdrawn'
assert.equal((await call('/decision','b',decision)).status,409)
assert.equal((await call('/decision','a',decision)).status,303)
assert.deepEqual(await (await call('/summary')).json(),[])
console.log('Account isolation, origin, review, summary and withdrawal passed')
const origin='https://n3h4a.github.io'
const view={event:'view',venue:submit.venue}
assert.equal((await call('/dashboard','a')).status,403)
assert.equal((await call('/dashboard?download=csv','b')).status,403)
assert.match(await (await call('/dashboard')).text(),/Sign in with ChatGPT/)
assert.equal((await call('/count',null,view)).status,403)
assert.equal((await call('/count',null,{...view,venue:'private address'},origin)).status,400)
assert.equal((await call('/count',null,{...view,extra:'extra'},origin)).status,400)
for(let i=0;i<2;i++)assert.equal((await call('/count',null,view,origin)).status,204)
const csv=await (await call('/dashboard?days=7&download=csv','owner')).text()
assert.match(csv,/,0,2,0,0,1/)
const html=await (await call('/dashboard?days=7','owner')).text()
assert.match(html,/1 of 59 viewed/)
assert.match(html,/Contributors/)
assert(!html.includes('owner@example.test'))
if(process.env.DASH_PREVIEW)fs.writeFileSync(process.env.DASH_PREVIEW,html)
console.log('Owner analytics, CSV, origin and aggregate counter tests passed')
const daysAgo=n=>new Date(Date.parse(submit.observed)-n*86400000).toISOString().slice(0,10)
const visit={venue:submit.venue,observed:daysAgo(1),water:'available',bags:'unavailable',waiting:''}
const summary=async()=>await (await call('/summary')).json()
const approve=async id=>assert.equal((await call('/decision','owner',{id,status:'approved'})).status,303)
assert.equal((await call('/submit','c',{...visit,water:'maybe'})).status,400)
assert.equal((await call('/submit','c',{...visit,water:'',bags:''})).status,400)
assert.equal((await call('/submit','c',{...visit,observed:daysAgo(91)})).status,400)
assert.equal((await call('/submit','c',visit)).status,303)
assert.equal((await call('/submit','c',{...visit,parking:'available'})).status,409)
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM observations').get().n,3)
assert.deepEqual(await summary(),[])
await approve(2)
await approve(3)
assert.equal((await call('/submit','c',{...submit,observation:'unavailable'})).status,303)
await approve(4)
assert.equal((await call('/submit','d',submit)).status,303)
await approve(5)
const water=async()=>(await summary()).filter(r=>r.facility==='water')
assert.deepEqual((await water()).map(r=>r.accounts),[1,1])
assert.equal(facilities.facilityStatus(await water(),submit.observed),'Conflicting reports')
assert.equal((await call('/decision','c',{id:4,status:'withdrawn'})).status,303)
assert.deepEqual((await water()).map(r=>r.accounts),[2])
assert.equal(facilities.facilityStatus(await water(),submit.observed),'Reported available')
db.exec("UPDATE observations SET observed='"+daysAgo(91)+"' WHERE facility='bags'")
assert.equal((await summary()).find(r=>r.facility==='bags').accounts,0)
assert.equal(facilities.facilityStatus((await summary()).filter(r=>r.facility==='bags'),submit.observed),'Out of date')
const full={...visit,toilets:'available',parking:'available',waiting:'available',stepfree:'unavailable'}
assert.equal((await call('/submit','e',full)).status,303)
assert.equal((await call('/submit','e',{...full,observed:daysAgo(2)})).status,303)
assert.equal((await call('/submit','e',submit)).status,409)
assert.match(await (await call('/?venue='+submit.venue,'e')).text(),/Skip · did not check/)
console.log('Multi-facility visits, daily cap, atomic rejection, expiry and account deduplication passed')
const hindi=await (await call('/?lang=hi&venue='+submit.venue,'h')).text()
assert.match(hindi,/lang="hi"/)
assert.match(hindi,/परीक्षा केंद्र/)
assert.match(hindi,/समीक्षा के लिए भेजें/)
assert.match(hindi,/action="\/submit\?lang=hi"/)
assert.match(await (await call('/?lang=hi&venue='+submit.venue)).text(),/lang%3Dhi/)
assert.equal((await call('/submit?lang=hi','h',submit)).headers.get('Location'),'/mine?lang=hi')
assert.match(await (await call('/mine?lang=hi','h')).text(),/लंबित/)
console.log('Hindi sign-in, report form and account flow passed')

const receipt=(await (await call('/','retry')).text()).match(/name="receipt" value="([^"]+)"/)[1]
const payload={...visit,receipt}
const before=db.prepare('SELECT count(*) n FROM observations').get().n
for(const response of await Promise.all(Array.from({length:8},()=>call('/submit','retry',payload)))){
  assert.equal(response.status,303)
  assert.equal(response.headers.get('Location'),'/mine')
}
assert.equal(db.prepare('SELECT count(*) n FROM observations').get().n,before+2)
assert.equal((await call('/submit','retry',{...payload,water:'unavailable'})).status,409)
assert.equal((await call('/submit','retry',{...payload,parking:'available'})).status,409)
assert.equal((await call('/submit','retry',{...payload,receipt:'x'})).status,400)
assert.equal((await call('/submit','separate',payload)).status,303)
const id=before+1
for(const values of [{id,status:'approved',other:'x'},[['id',id],['status','approved'],['status','withdrawn']],{id:'0'+id,status:'approved'}])
  assert.equal((await call('/decision','owner',values)).status,400)
await approve(id)
assert.equal((await call('/decision','owner',{id,status:'rejected'})).status,409)
assert.equal((await call('/decision','retry',{id,status:'withdrawn'})).status,303)
assert.equal((await call('/submit','retry',payload)).status,303)
assert.equal((await call('/decision','owner',{id,status:'approved'})).status,409)
const row=db.prepare('SELECT * FROM observations WHERE id=?').get(id)
assert.equal(row.status,'withdrawn')
assert.equal(row.withdrawn_by,'author')
assert.equal(row.withdrawn_on,submit.observed)
assert.equal(row.reviewed,submit.observed)
const mine=await (await call('/mine?lang=hi','retry')).text()
assert.match(mine,/वापस लिया गया/)
assert(!mine.includes(receipt)&&!mine.includes(row.author))
const decisionFor=(id,status)=>call('/decision','owner',{id,status})
assert.equal((await decisionFor(id+1,'withdrawn')).status,303)
assert.equal(db.prepare('SELECT withdrawn_by FROM observations WHERE id=?').get(id+1).withdrawn_by,'reviewer')
assert.equal((await call('/submit','owner',submit)).status,303)
const last=()=>db.prepare('SELECT max(id) id FROM observations').get().id
assert.equal((await decisionFor(last(),'approved')).status,409)
assert.equal((await decisionFor(last(),'rejected')).status,303)
assert.equal((await call('/submit','boundary',{...submit,observed:daysAgo(90)})).status,303)
await approve(last())
assert.equal((await call('/submit','old',submit)).status,303)
db.prepare('UPDATE observations SET observed=? WHERE id=?').run(daysAgo(91),last())
assert.equal((await decisionFor(last(),'approved')).status,409)
assert.match(await (await call('/dashboard','owner')).text(),/Outside the review window · 1/)
assert.equal((await decisionFor(last(),'rejected')).status,303)
for(const r of await summary())assert.deepEqual(Object.keys(r).sort(),['accounts','facility','observation','observed','reviewed','venue'])
assert.deepEqual(await (await call('/health')).json(),{status:'ok'})
const down={DB:{prepare(){throw Error('private database error')}}}
for(const path of ['/health','/summary']){
  const res=await worker.fetch(new Request(site+path),down)
  assert.equal(res.status,503)
  assert(!(await res.text()).includes('private database error'))
}
console.log('Receipt retries, stale moderation, self-approval, withdrawal history and failure handling passed')

for(const path of ['/health','/summary','/mine','/admin','/dashboard','/','/count','/submit','/decision']){
  const wrong=await worker.fetch(new Request(site+path,{method:'PATCH'}),env)
  assert.equal(wrong.status,405)
  assert.equal(wrong.headers.get('allow'),['/count','/submit','/decision'].includes(path)?'POST':'GET')
  assert.match(wrong.headers.get('cache-control'),/no-store/)
  assert.match(wrong.headers.get('x-request-id'),/^[0-9a-f-]{36}$/)
}
const raw=(body,headers={})=>worker.fetch(new Request(site+'/count',{method:'POST',body,headers:{
  origin,'content-type':'application/x-www-form-urlencoded',...headers}}),env)
const count=()=>db.prepare('SELECT sum(total) n FROM daily_activity').get().n
const n=count()
assert.equal((await raw('event=load&venue=',{'sec-gpc':'1'})).status,204)
assert.equal(count(),n)
assert.equal((await raw('event=load&venue='+'a'.repeat(300))).status,413)
assert.equal((await raw('event=load&venue=',{'content-length':'1'})).status,413)
assert.equal((await raw('event=load&venue=')).status,204)
assert.equal(count(),n+1)
const firstId=last()+1
for(let i=0;i<36;i++)assert.equal((await call('/submit','queue'+i,submit)).status,303)
const firstPage=await (await call('/admin','owner')).text()
const nextPage=firstPage.match(/href="(\?state=pending&amp;cursor=\d+)"/)[1].replace('&amp;','&')
const edge=Number(nextPage.split('=').at(-1))
await approve(firstId)
const secondPage=await (await call('/admin'+nextPage,'owner')).text()
assert(secondPage.includes('name="id" value="'+(edge+1)+'"'))
assert(!secondPage.includes('name="id" value="'+edge+'"'))
assert.equal((await call('/admin?cursor=0','owner')).status,400)
assert.equal((await call('/admin?state=invalid','owner')).status,400)
assert.equal((await call('/admin?state=approved','a')).status,403)
assert.match(await (await call('/admin?state=approved','owner')).text(),/Withdraw/)
const err=await worker.fetch(new Request(site+'/summary'),down)
assert.equal(err.headers.get('retry-after'),'30')
assert.deepEqual(await err.json(),{error:'temporarily_unavailable'})
assert.equal(err.headers.get('access-control-allow-origin'),origin)
console.log('HTTP methods, bounded bodies, privacy signal, queue continuity and outage contract passed')
