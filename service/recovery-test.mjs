// Only synthetic data. Never connect this drill to the hosted database.
import {DatabaseSync,backup} from 'node:sqlite'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import assert from 'node:assert/strict'
import code from './build.cjs'

if(!isMainThread){
  const {file,day,venue}=workerData
  const db=new DatabaseSync(file,{timeout:5000})
  const DB={prepare(sql){
    return {bind(...args){return {run:()=>({meta:db.prepare(sql).run(...args)})}}}
  }}
  const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default
  const origin='https://example.test'
  const body=new URLSearchParams({venue,observed:day,water:'available',bags:'available',
    parking:'unavailable',toilets:'available',waiting:'available',stepfree:'unavailable'})
  parentPort.postMessage('ready')
  parentPort.once('message',async()=>{
    const response=await worker.fetch(new Request(origin+'/submit',{method:'POST',body,
      headers:{origin,'content-length':String(body.toString().length),'oai-authenticated-user-id':'test'}}),{DB})
    db.close()
    parentPort.postMessage(response.status)
  })
}else{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'examroute-drill-'))
  const file=path.join(dir,'test.sqlite'),copy=path.join(dir,'copy.sqlite')
  const db=new DatabaseSync(file)
  const workers=[]
  try{
    const migrations=fs.readdirSync('service').filter(s=>s.endsWith('.sql')).sort()
    const apply=name=>db.exec(fs.readFileSync('service/'+name,'utf8'))
    migrations.slice(0,2).forEach(apply)
    db.exec("INSERT INTO daily_activity VALUES ('2026-01-01','load','',4)")
    db.exec("INSERT INTO observations(author,venue,facility,observation,observed,created,status,reviewed) VALUES ('legacy','example','bags','available','2026-01-01','2026-01-02','approved','2026-01-02')")
    migrations.slice(2).forEach(apply)
    const old=db.prepare('SELECT * FROM observations').get()
    assert.equal(old.status,'approved')
    assert.equal(old.receipt,null)
    assert.equal(db.prepare('SELECT total FROM daily_activity').get().total,4)
    const venues=JSON.parse(fs.readFileSync('directory.js','utf8').split('const publicDirectory=')[1]).venues
    const day=new Date(Date.now()+19800000).toISOString().slice(0,10)
    const ready=w=>new Promise((resolve,reject)=>{w.once('message',resolve);w.once('error',reject)})
    const starting=[]
    for(let i=0;i<6;i++){
      const w=new Worker(new URL(import.meta.url),{workerData:{file,venue:venues[i][9],day}})
      workers.push(w)
      starting.push(ready(w))
    }
    await Promise.all(starting)
    const responses=workers.map(w=>{const p=ready(w);w.postMessage('go');return p})
    assert.deepEqual((await Promise.all(responses)).sort(),[303,303,409,409,409,409])
    assert.equal(db.prepare('SELECT count(*) n FROM observations').get().n,13)
    assert.equal(db.prepare('SELECT count(DISTINCT venue) n FROM observations WHERE id>1').get().n,2)
    await backup(db,copy)
    const restored=new DatabaseSync(copy,{readOnly:true})
    try{
      assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
      for(const sql of ['SELECT * FROM observations ORDER BY id','SELECT * FROM daily_activity ORDER BY day,event,venue'])
        assert.deepEqual(restored.prepare(sql).all(),db.prepare(sql).all())
    }finally{restored.close()}
    console.log('Populated upgrade, six concurrent writers, SQLite backup and restore drill passed')
  }finally{
    await Promise.all(workers.map(w=>w.terminate()))
    db.close()
    fs.rmSync(dir,{recursive:true,force:true})
  }
}
