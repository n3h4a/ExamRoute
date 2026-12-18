// Accept reviewed codes only. Do not echo invalid input or retain participant IDs.
function summarize(lines){
  const groups={}
  for(const code of lines){
    const m=/^ER1-([EH])-([IO])-([SDF])-([TLWCN])-([TLWCNF])$/.exec(code)
    if(!m)throw Error('Invalid study code')
    const [,mode,coverage,ocr,typed,scan]=m
    if((ocr==='F')!==(scan==='F')||coverage==='O'&&/[TL]/.test(typed+scan))throw Error('Inconsistent score')
    const key=mode+'-'+coverage
    const group=groups[key]??={total:0,ocr:{},typed:{},scan:{},paired:{}}
    group.total++
    for(const [bucket,value] of [[group.ocr,ocr],[group.typed,typed],[group.scan,scan],[group.paired,typed+scan]])
      bucket[value]=(bucket[value]||0)+1
  }
  return groups
}
module.exports=summarize
if(require.main===module){
  const lines=require('node:fs').readFileSync(0,'utf8').split(/\r?\n/).filter(Boolean)
  console.log(JSON.stringify(summarize(lines),null,2))
}
