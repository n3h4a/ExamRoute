const assert=require('node:assert/strict')
const feedback=require('../scripts/feedback.cjs')
const issue={title:'ExamRoute feedback',user:{id:1,type:'User'},body:'ERL1\r\ndifficulty=route\r\nprice=skip\r\narrival=late'}
assert.deepEqual(feedback([{...issue,body:issue.body+'\nsource=linkedin'}]).source,{linkedin:1})
assert.equal(feedback([{...issue,body:issue.body+'\nsource=unexpected'}]).responses,0)
assert.deepEqual(feedback([issue,issue,{...issue,body:'withdrawn'},{...issue,pull_request:{}}]),
  {responses:1,excluded:2,difficulty:{route:1},price:{skip:1},arrival:{late:1}})
const rank=require('../study.js'),summarize=require('../scripts/study.cjs')
const good={name:'A',conflicts:[]},other={name:'B',conflicts:[]}
assert.equal(rank([good],'A'),'T')
assert.equal(rank([other,good],'A'),'L')
assert.equal(rank([{...good,conflicts:['Gate']}],'A'),'C')
assert.equal(rank([other],undefined),'W')
assert.equal(rank([],undefined),'N')
const sampleStats=summarize(['ER1-E-I-D-T-N','ER1-E-I-F-T-F','ER1-H-O-S-N-N'])
assert.equal(sampleStats['E-I'].total,2)
assert.equal(sampleStats['E-I'].paired.TN,1)
assert.equal(sampleStats['H-O'].scan.N,1)
for(const bad of ['ER1-E-I-S-T-F','ER1-H-O-S-T-T','ER1-E-I-S-T-T extra'])assert.throws(()=>summarize([bad]))
const fs=require('node:fs')
const source=['directory','app','guide','reader','retrieval','venue-model'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
const {venues,match,cardFields}=new Function('document',"const reportsOrigin='https://example.test';"+source+
  '\nreturn {venues,match:buildVenueSearch(venues,venueWeights),cardFields}')({getElementById:()=>({value:'',setAttribute(){}})})
const sample='Venue: iDZ Sitapura\nExam Date: 17/12/2030\nReporting Time: 12:15 PM'
assert.equal(cardFields(sample).report,'2030-12-17T12:15')
assert.equal(cardFields(sample.replace('PM','AM')).report,'2030-12-17T00:15')
for(const bad of ['31/02/2030','29/02/2031','17/12/2030 or 18/12/2030'])
  assert.equal(cardFields(sample.replace('17/12/2030',bad)).report,'')
for(const bad of ['13:45 PM','25:00','10:90','09:30 to 10:00','09:30 AM\nReporting Time: 11:00 AM'])
  assert.equal(cardFields(sample.replace('12:15 PM',bad)).report,'')
assert.equal(cardFields(sample.replace('Reporting','Gate closing')).report,'')
assert.equal(cardFields('Roll No: 3444444\n'+sample).address,'iDZ Sitapura')
for(const bad of ['Gate 1','Phase IV','302011','SP-2000','Gate 2 Gate 1','गेट १'])
  assert.ok(match('iDZ Sitapura '+bad)[0].conflicts.length,bad)
assert.deepEqual(match('iDZ Sitapura Gate 02 Phase III 302022')[0].conflicts,[])
assert.deepEqual(match('Jaipur 302022'),[])
let exact=0,first=0,top=0,changed=0
for(const [name] of venues){
  if(match(name)[0]?.name===name)exact++
  const typo=name.replace(/([a-z])([a-z])(?!\2)([a-z])([a-z]{2,})/i,'$1$3$2$4')
  if(typo===name)continue
  changed++
  const results=match(typo)
  if(results[0]?.name===name)first++
  if(results.some(r=>r.name===name))top++
}
console.log({total:venues.length,exact,changed,first,top})
assert.equal(exact,venues.length)
assert.ok(changed>=50&&first>=changed*.90)
for(const input of ['Gate 2/1','Gate 02 or 3','Gate number 1','गेट २ गेट १','Phase III 4th Phase','302 022 302017'])
  assert.ok(match('iDZ Sitapura '+input)[0].conflicts.length,input)
assert.ok(match('JECRC Kukas')[0].conflicts.includes('Area'))
assert.ok(match('JECRC 302999')[0].conflicts.includes('PIN'))
assert.deepEqual(match('JECRC 302022')[0].unknown,['PIN'])
assert.deepEqual(match('engineering college'),[])
assert.equal(match('SS Jain Subodh Girls College Sanganer')[0].area,'Sanganer')
let variants=0,correct=0
for(const [name,address] of venues){
  const result=match(name+', '+address)[0]
  assert.equal(result.name,name)
  assert.deepEqual(result.conflicts,[],name)
  const word=name.match(/[a-z]{5,}/i)
  if(!word)continue
  const i=word.index+2
  for(const edit of ['',name[i]+name[i],name[i]==='x'?'z':'x']){
    const query=name.slice(0,i)+edit+name.slice(i+1)
    variants++
    if(match(query)[0]?.name===name)correct++
  }
}
console.log({variants,correct})
assert.equal(first,changed)
assert.equal(correct,variants)
