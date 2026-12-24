const assert=require('node:assert/strict')
const {sampleDelays}=require('../risk.js')
for(const model of ['short','uniform','linked']){
  for(const limits of [[0,0,0],[20,15,10],[120,120,60],[0,60,0]]){
    let previous=0
    for(const target of [80,90,95,99]){
      const r=sampleDelays(limits,model,target,20)
      assert.deepEqual(r,sampleDelays(limits,model,target,20))
      assert(r.required>=previous&&r.required<=limits.reduce((a,b)=>a+b))
      previous=r.required
      assert.equal(r.histogram.reduce((a,b)=>a+b),r.runs)
      assert.equal(r.histogram.slice(21).reduce((a,b)=>a+b,0),r.late)
      assert(r.recovered.every((v,i)=>v<=r.late&&(limits[i]||!v)))
      assert(sampleDelays(limits,model,target,r.required).late*100<=r.runs*(100-target))
      assert(sampleDelays(limits,model,target,r.required-1).late*100>r.runs*(100-target))
    }
  }
}
// Analytic one-factor CDF at half the maximum: uniform 0.5, short 0.75.
for(const [model,p] of [['uniform',.5],['linked',.5],['short',.25]]){
  const r=sampleDelays([60,0,0],model,95,30)
  assert(Math.abs(r.late/r.runs-p)<.03)
  assert.deepEqual(r.recovered,[r.late,0,0])
}
for(const limits of [[-1,0,0],[1,1,61],[0,NaN,1],[2,1]])assert.throws(()=>sampleDelays(limits,'short',95,20))
assert.throws(()=>sampleDelays([0,0,0],'random',95,20))
assert.throws(()=>sampleDelays([0,0,0],'short',100,20))
console.log('Simulation quantiles, deterministic sampling, analytic checks and sensitivity passed')
