const measures=['Directory loads','Centre views','Direction clicks','Trip saves','Reports received']
function parseActivity(text){
  const [header,...lines]=text.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/)
  if(header!=='Date (IST),'+measures.join(',')||!lines.length||lines.length>90)throw Error('Expected a dashboard CSV with 1–90 days.')
  let previous
  return lines.map(line=>{
    const [day,...fields]=line.split(',')
    const date=Date.parse(day)
    if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(date)||new Date(date).toISOString().slice(0,10)!==day||
      (previous!==undefined&&date!==previous+86400000))throw Error('Expected consecutive calendar dates in ascending order.')
    previous=date
    if(fields.length!==measures.length||fields.some(v=>!/^\d{1,12}$/.test(v)))throw Error('Expected five nonnegative integer counts per day.')
    return {day,values:fields.map(Number)}
  })
}
function activityStats(rows,index,windowSize){
  const recent=rows.slice(-windowSize)
  const sum=part=>part.reduce((n,r)=>n+r.values[index],0)
  const total=sum(recent)
  const previous=rows.length>=2*windowSize?sum(rows.slice(-2*windowSize,-windowSize)):null
  const peak=Math.max(...recent.map(row=>row.values[index]))
  return {recent,total,previous,peak}
}
function sampleActivity(){
  return Array.from({length:90},(_,i)=>{
    const n=20+Math.round(i*.6+12*Math.sin(i*.7))
    return {day:new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10),
      values:[n,Math.round(n*1.7),Math.floor(n*.6),Math.floor(n*.35),i%6]}
  })
}
if(typeof module!=='undefined')module.exports={measures,parseActivity,activityStats,sampleActivity}
