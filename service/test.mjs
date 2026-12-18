import assert from 'node:assert/strict'
import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
const catalog=JSON.parse(fs.readFileSync('directory.js','utf8').slice('const publicDirectory='.length))
const venues=Object.fromEntries(catalog.venues.map(v=>[v[9],v[0]]))
import code from './build.cjs'
const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('service/0001.sql','utf8'))
db.exec(fs.readFileSync('service/0002.sql','utf8'))
const env={REVIEWER_EMAIL:'owner@example.test',DB:{prepare(sql){const query=db.prepare(sql);return {bind(...args){return {all:()=>({results:query.all(...args)}),run:()=>({meta:query.run(...args)})}},all:()=>({results:query.all()})}}}}
const site='https://example.test'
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
assert.deepEqual(await (await call('/summary')).json(),[{...submit,reviewed:submit.observed}])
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
