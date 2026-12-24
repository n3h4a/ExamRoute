// All inputs are user scenarios. No location, network, or historical observations.
/** @param {number[]} limits @param {string} model @param {number} target
 * @param {number} available Whole minutes of spare time if leaving as planned or now. */
function sampleDelays(limits,model,target,available){
  if(limits.length!==3||limits.some((n,i)=>!Number.isInteger(n)||n<0||n>[120,120,60][i])||
     !['short','uniform','linked'].includes(model)||![80,90,95,99].includes(target)||
     !Number.isSafeInteger(available))throw RangeError('Invalid delay scenario')
  const runs=4096
  // Fixed seed makes edits directly comparable. One stream per run, same draws across modes.
  let seed=173
  function draw(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
  const histogram=new Uint16Array(301)
  const recovered=[0,0,0]
  let late=0
  for(let i=0;i<runs;i++){
    const shared=draw()
    const delays=limits.map(limit=>{
      const u=draw()
      const fraction=model==='linked'?shared:model==='short'?1-Math.sqrt(1-u):u
      return limit*fraction
    })
    const total=delays[0]+delays[1]+delays[2]
    // Round the combined extra time up once so a partial minute needs a full minute.
    histogram[Math.ceil(total)]++
    if(total>available){
      late++
      for(let j=0;j<3;j++){
        if(delays[(j+1)%3]+delays[(j+2)%3]<=available)recovered[j]++
      }
    }
  }
  /** @param {number} percentile */
  function quantile(percentile){
    let cumulative=0
    for(let minute=0;minute<histogram.length;minute++){
      cumulative+=histogram[minute]
      if(cumulative*100>=runs*percentile)return minute
    }
    throw Error('Incomplete simulation')
  }
  return {runs,late,recovered,median:quantile(50),required:quantile(target),histogram}
}
if(typeof module!=='undefined')module.exports={sampleDelays}
