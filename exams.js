// Prompts are reminders to consult the current notice, not universal entry rules.
const examGuides = new Map([
  ['jee',['JEE Main','https://jeemain.nta.nic.in/','Check the session, paper number and shift on the admit card.','Use the full venue address from the admit card. A city slip alone is insufficient.']],
  ['advanced',['JEE Advanced','https://jeeadv.ac.in/','Review the reporting times for both papers.','Check the instructions for entry after the break.']],
  ['neet',['NEET UG','https://neet.nta.nic.in/','Review the latest photograph, ID and declaration instructions.','Check dress rules, screening time and the gate closing time.']],
  ['cuet',['CUET UG','https://cuet.nta.nic.in/','Match each subject to its date and shift.','Compare venue addresses across papers before reusing a trip.']],
  ['gate',['GATE 2027','https://gate2027.iitm.ac.in/','Match the test paper code to the correct session.','Check which original ID corresponds to your application.']],
  ['ssc',['SSC · CGL, CHSL, MTS, GD','https://ssc.gov.in/','Match the examination name, tier and shift to your admission certificate.','Check the latest candidate login notice for any revised venue or timing.']],
  ['ibps',['Banking · IBPS, including regional rural banks','https://www.ibps.in/','Choose the right CRP and stage before downloading your call letter.','Review the information handout for ID, photograph and copy requirements.']],
  ['sbi',['Banking · SBI','https://sbi.bank.in/web/careers/Current-openings','Match your call letter to the advertisement number and recruitment stage.','Check the reporting slot and the accompanying instructions.']],
  ['rrb',['Railway · RRB','https://www.rrbajmer.gov.in/','Check your CEN number and CBT stage with your recruiting board.','Use the e-call letter for the venue and check for rescheduling notices.']],
  ['reet',['REET · Rajasthan Board','https://rajeduboard.rajasthan.gov.in/','Use the board link for your REET year and level.','If taking both levels, compare centre codes and reporting times.']],
  ['upsc',['UPSC · Civil Services, NDA, CDS','https://www.upsc.gov.in/','Check the e-admit card for the exact paper and session.','Review printout and photo ID instructions before leaving.']],
  ['rpsc',['RPSC · Rajasthan','https://rpsc.rajasthan.gov.in/','Check the commission notice against the correct recruitment and paper.','Check whether a revised admit card was issued.']],
  ['rssb',['RSSB · Rajasthan','https://rssb.rajasthan.gov.in/','Match the recruitment name and exam phase to the latest notice.','Use the admit card link from the board and confirm the allotted shift.']],
  ['rtu',['University · RTU','https://www.rtu.ac.in/','Match the programme, semester and main or back paper.','Check the examination centre column separately from your home college.']],
  ['ru',['University · Rajasthan University','https://www.uniraj.ac.in/','Check course, semester and candidate category.','Verify the assigned venue separately from the college code.']],
  ['vm',['University · VMOU','https://vmou.ac.in/','Check the programme and exam term on the permission letter.','Confirm whether theory and practical centres differ.']],
  ['other',['Other exam or university','','Check the latest notice from your exam authority.','Confirm the exact venue, shift and paper code.']]
])

// Match documentary evidence, never guess an allocation from an exam name.
function linkedRecord(id,row){
  if(id==='rrb')return row[6]==='41683'
  if(id==='rtu')return row[3]===rtu
  if(id==='ru')return row[3]===ru
  if(id==='vm')return row[3]===vm
  return false
}
function evidence(id,row){
  if(!id)return ''
  if(row?.[8])return row[4]
  if(id==='rrb' && row?.[6]==='41683')return 'Historical evidence only. RRB Ajmer named this venue for one shift in December 2025. Check your own e-call letter.'
  if(id==='rtu' && row?.[3]===rtu)return 'Listed for RTU BTech / BArch odd semester 2026–27. Match your course and college in the linked table.'
  if(id==='ru' && row?.[3]===ru)return 'Listed as a college for the 2027 exam cycle. The college code does not confirm an assignment.'
  if(id==='vm' && row?.[3]===vm)return 'Found in an archived VMOU centre list. Confirm the current term.'
  return 'No exam-specific venue confirmation here. Follow your admission document.'
}

function refreshEvidence(){
  document.querySelectorAll('.card').forEach(card=>{
    const row=venues[card.dataset.id]
    card.querySelector('.examEvidence').textContent=row[8]?'':evidence(byId('examChoice').value,row)
  })
}

function guidePanel(panel,id){
  panel.replaceChildren()
  const exam=examGuides.get(id)
  if(!exam)return
  const [,url,...checks]=exam
  if(url){
    const link=element('a','Official portal ↗')
    link.href=url
    link.target='_blank'
    link.rel='noopener noreferrer'
    panel.append(link)
  }
  if(panel.id==='examHelp'){
    const list=element('ul','')
    for(const check of checks)list.append(element('li',check))
    const count=venues.filter(row=>linkedRecord(id,row)).length
    panel.append(list,element('strong',count?
      'These records do not confirm your assignment. Check the current admit card.':
      'No Jaipur venue list verified for this exam. Search the directory using the name on your admit card.'))
    if(count){
      const filter=element('button','View '+count+' '+({rrb:'historical RRB notice',ru:'listed colleges',rtu:'RTU venues',vm:'archived VMOU records'})[id])
      filter.type='button'
      filter.onclick=()=>{
        onlySaved=false
        resetFilters()
        byId('query').value=''
        byId('kind').value=id
        render()
        document.querySelector('nav').scrollIntoView({block:'start'})
      }
      panel.append(filter)
    }
  }
}

if(typeof module!=='undefined')module.exports=examGuides
else {
for(const select of [byId('examChoice'),byId('tripExam')]){
  select.add(new Option('Select an exam (optional)',''))
  for(const [id,guide] of examGuides)select.add(new Option(guide[0],id))
}
byId('examChoice').onchange=()=>{
  byId('kind').value=''
  guidePanel(byId('examHelp'),byId('examChoice').value)
  render()
}
}
