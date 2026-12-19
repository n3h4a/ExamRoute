const assert=require('node:assert/strict')
const {backupBytes,restorePreview}=require('../backup.js')
async function run(){
  const p={venue:'Centre',report:'2030-01-01T10:00',travel:'45',buffer:'30',done:[0,1]}
  const data={saved:['Centre'],trips:[['Centre',p]]}
  const secret='Test phrase with four words'
  const encrypt=async()=>new Uint8Array(await (await backupBytes(data,secret)).arrayBuffer())
  const bytes=await encrypt()
  assert.notDeepEqual(bytes,await encrypt())
  assert.deepEqual(await backupBytes(bytes,secret,true),data)
  bytes[40]^=1
  await assert.rejects(backupBytes(bytes,secret,true))
  const check=(plan,local=new Map())=>restorePreview({saved:data.saved,trips:[['Centre',plan]]},local,new Set(),new Set(['Centre']),new Map())
  for(const invalid of [{report:'2030-02-30T10:00'},{done:[1,1]},{buffer:'-1'},{privateAddress:'wrong'},{exam:'invalid'},{finish:'2029-01-01T12:00'}])
    assert.throws(()=>check({...p,...invalid}))
  assert.equal(check(p).incoming.size,1)
  const local=new Map([['Centre',{...p,done:[3]}]])
  assert.equal(check(p,local).skipped.length,1)
  assert.deepEqual(local.get('Centre').done,[3])
  console.log('Backup encryption, tamper rejection, validation and conflict handling passed')
}
run().catch(error=>{console.error(error);process.exitCode=1})
