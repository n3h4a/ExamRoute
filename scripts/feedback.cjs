// Read public issue drafts only after submission. Output aggregate counts only.
function summarizeFeedback(issues){
  const seen=new Set()
  const counts={responses:0,excluded:0,difficulty:{},price:{},arrival:{}}
  for(const issue of issues){
    if(issue.pull_request||issue.title!=='ExamRoute feedback')continue
    const match=/^ERL1\ndifficulty=(none|search|scan|time|route|other)\nprice=(skip|yes|maybe|no)\narrival=(skip|on-time|late)(?:\nsource=(search|whatsapp|linkedin|telegram|reddit|friend|other))?$/.exec((issue.body||'').replaceAll('\r','').trim())
    const id=issue.user?.id
    if(!match||!id||issue.user.type!=='User'||seen.has(id)){
      counts.excluded++
      continue
    }
    seen.add(id)
    counts.responses++
    if(match[4]){
      counts.source??={}
      counts.source[match[4]]=(counts.source[match[4]]||0)+1
    }
    for(const [key,value] of [['difficulty',match[1]],['price',match[2]],['arrival',match[3]]]){
      counts[key][value]=(counts[key][value]||0)+1
    }
  }
  return counts
}
async function report(){
  const issues=[]
  for(let page=1;;page++){
    const response=await fetch('https://api.github.com/repos/n3h4a/ExamRoute/issues?state=all&sort=created&direction=asc&per_page=100&page='+page)
    if(!response.ok)throw Error('Issue read failed, HTTP '+response.status)
    const rows=await response.json()
    issues.push(...rows)
    if(rows.length<100)break
  }
  console.log(JSON.stringify(summarizeFeedback(issues),null,2))
}
if(require.main===module)report().catch(error=>{console.error(error.message);process.exitCode=1})
module.exports=summarizeFeedback
