// Secondary name retrieval. Numeric evidence is always checked by the original matcher.
function venueFeatures(rows){
  const dictionary=new Map(Object.entries({
    'इंजीनियरिंग':'engineering','इंजिनियरिंग':'engineering','इंस्टिट्यूट':'institute','इंस्टीट्यूट':'institute',
    'टेक्नोलॉजी':'technology','गर्ल्स':'girls','महिला':'mahila','महाविद्यालय':'mahavidyalaya',
    'कन्या':'kanya','बालिका':'balika','वैदिक':'vedic','ज्ञानदीप':'gyandeep','ऑफ':'of',
    'कानोडिया':'kanoria','कनोड़िया':'kanoria','बियानी':'biyani','टैगोर':'tagore','विवेक':'vivek',
    'आकाशदीप':'akashdeep','रावत':'rawat','महारानी':'maharani','महाराजा':'maharaja',
    'जैन':'jain','पीजी':'pg','शंकरा':'shankara','मेमोरियल':'memorial','ग्लोबल':'global',
    'इंटरनेशनल':'international','पोददार':'podar','अलंकार':'alankar','यूनिवर्सिटी':'university',
    'डिजिटल':'digital','जोन':'zone','आईडीजेड':'idz','आयन':'ion','स्कूल':'school','एंड':'and'
  }))
  const translate=s=>s.replace(/[\u0900-\u097f]+/g,w=>dictionary.get(w)||w)
  const tokens=s=>normalize(translate(s)).match(/[a-z]+/g)||[]
  function counts(items){
    const map=new Map()
    for(const item of items)map.set(item,(map.get(item)||0)+1)
    return map
  }
  function vector(s){
    const words=tokens(s),text=words.join('')
    const grams=counts(Array.from({length:Math.max(0,text.length-2)},(_,i)=>text.slice(i,i+3)))
    return {words:counts(words),len:words.length,grams,text}
  }
  const docs=rows.map(([name])=>vector(name)),n=docs.length
  const avg=docs.reduce((a,d)=>a+d.len,0)/n
  const df=field=>counts(docs.flatMap(d=>[...d[field].keys()]))
  const terms=df('words'),triples=df('grams')
  const weight=k=>1+Math.log((n+1)/(1+(triples.get(k)||0)))
  function length(d){
    let sum=0
    for(const [k,v] of d.grams)sum+=(v*weight(k))**2
    return Math.sqrt(sum)||1
  }
  for(const d of docs)d.norm=length(d)
  return value=>{
    const q=vector(value),norm=length(q)
    return docs.map((d,i)=>{
      let dot=0,bm25=0,matched=0,overlap=0,distinct=0
      for(const [w,tf] of d.words){
        if(!q.words.has(w))continue
        matched++
        const idf=Math.log(1+(n-terms.get(w)+.5)/(terms.get(w)+.5))
        bm25+=idf*tf*2.2/(tf+1.2*(.25+.75*d.len/avg))
      }
      for(const [k,v] of d.grams){
        const f=q.grams.get(k)||0
        if(f&&triples.get(k)<=3)distinct++
        dot+=v*f*weight(k)**2
        overlap+=Math.min(v,f)
      }
      const cosine=dot/(norm*d.norm)
      const x=[1,cosine,bm25/10,matched/d.words.size,overlap/Math.max(1,d.text.length-2),
        overlap/Math.max(1,q.text.length-2),Number(q.text===d.text)]
      return {name:rows[i][0],x,bm25,cosine,distinct}
    })
  }
}
function venueScore(x,weights){
  return x.reduce((total,v,i)=>total+weights[i]*v,0)
}
function buildVenueSearch(rows,weights){
  const original=buildMatcher(rows),features=venueFeatures(rows)
  return input=>{
    const value=input.slice(0,500)
    // A generic institution type alone cannot distinguish a campus.
    const first=original(value).filter(row=>row.exact||row.similar||
      row.hits.some(w=>!/^(school|college|university|centre|engineering|institute|technology|girls|mahila|mahavidyalaya|pg)$/.test(w)))
    if(first.length||value.trim().length<6)return first
    const ranked=features(value).map(r=>({...r,margin:venueScore(r.x,weights)}))
      .sort((a,b)=>b.margin-a.margin)
    const eligible=r=>r.margin>=0&&r.cosine>=.55&&r.x[4]>=.55&&r.x[5]>=.55&&(r.x[6]||r.distinct>=2)
    if(!ranked.length||!eligible(ranked[0]))return []
    // Preserve the original text for gate, area and PIN checks, even for joined names.
    const details=new Map(original(value,true).map(row=>[row.name,row]))
    return ranked.filter(eligible)
      .slice(0,4).map(r=>({...details.get(r.name),score:r.margin+1,recovered:true,
        translated:/[\u0900-\u097f]/.test(value),wordEvidence:r.bm25>0}))
  }
}
