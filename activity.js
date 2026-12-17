// No user ID, device ID, search terms, private destinations or trip details.
const activityKey='examroute.counts.v1'
function countActionsEnabled(){
  try{return localStorage.getItem(activityKey)==='yes' && !navigator.globalPrivacyControl}
  catch{return false}
}
function recordActivity(event,venue=''){
  if(!countActionsEnabled()||!navigator.onLine||location.protocol==='file:')return
  if(event!=='load'&&!publicDirectory.venues.some(v=>v[9]===venue))return
  fetch(reportsOrigin+'/count',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
    body:new URLSearchParams({event,venue}),keepalive:true}).catch(()=>{})
}
function chooseActivity(value){
  try{
    localStorage.setItem(activityKey,value?'yes':'no')
    document.getElementById('activityChoice')?.remove()
    return true
  }catch{return false}
}
function askForCounts(anchor){
  if(document.getElementById('activityChoice'))return
  try{if(localStorage.getItem(activityKey)||navigator.globalPrivacyControl)return}
  catch{return}
  const choice=document.createElement('div')
  choice.id='activityChoice'
  choice.innerHTML='<p><b>Help improve ExamRoute?</b> Share daily counts of page loads, public centre views, directions and trip saves. No search text or personal trip details. Change this in Privacy & device data.</p><button id="allowCounts">Allow counts</button> <button id="skipCounts">No thanks</button>'
  choice.querySelector('#allowCounts').onclick=()=>{
    if(chooseActivity(true))recordActivity('load')
    else choice.remove()
  }
  choice.querySelector('#skipCounts').onclick=()=>{chooseActivity(false);choice.remove()}
  anchor.after(choice)
}
document.addEventListener('DOMContentLoaded',()=>{
  recordActivity('load')
  document.getElementById('results').addEventListener('click',event=>{
    const link=event.target.closest('a.action')
    if(link)recordActivity('route',publicDirectory.venues[link.closest('.card').dataset.id][9])
  })
})
