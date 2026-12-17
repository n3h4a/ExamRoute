import assert from 'node:assert/strict'
import fs from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
const catalog=JSON.parse(fs.readFileSync('directory.js','utf8').slice('const publicDirectory='.length))
const venues=Object.fromEntries(catalog.venues.map(v=>[v[9],v[0]]))
const code=fs.readFileSync('service/worker.mjs','utf8').replace('/*CATALOG*/{venues:{},facilities:{}}',JSON.stringify({venues,facilities:catalog.facilities}))
const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('service/0001.sql','utf8'))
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
