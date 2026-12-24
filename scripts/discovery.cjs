// Generate public pages exclusively from the app's reviewed snapshot.
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {metroStops,campusPoints,stationOrder}=require('../metro.js')
const guides=require('../exams.js')
const base='https://n3h4a.github.io/ExamRoute/'
const {venues}=JSON.parse(fs.readFileSync(path.join(__dirname,'../directory.js'),'utf8').trim().replace(/^const publicDirectory=/,''))
function esc(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function source(url,label){
  assert.equal(new URL(url).protocol,'https:')
  return '<a href="'+esc(url)+'">'+esc(label)+' ↗</a>'
}
const css=`
*{box-sizing:border-box}body{margin:0;background:#fbf8ee;color:#123e37;font:17px/1.55 system-ui,sans-serif}
main{max-width:900px;margin:auto;padding:18px clamp(16px,4vw,36px) 48px;overflow-wrap:anywhere}
nav,.actions{display:flex;align-items:center;gap:14px;flex-wrap:wrap}nav strong{margin-right:auto;font-size:21px}
a{color:#105b50;text-underline-offset:4px}a:focus-visible{outline:3px solid #db693d;outline-offset:4px}
header{background:#103e37;color:white;border-radius:24px;margin:22px 0;padding:clamp(21px,5vw,42px)}
header small{letter-spacing:.12em;font-weight:700;color:#ffc695}h1{font-size:clamp(30px,5vw,48px);letter-spacing:-.035em;line-height:1.1;margin:14px 0}
header p{color:#e4f6ee}header a,.btn{padding:12px 16px;display:inline-block;font-weight:700;border-radius:13px;background:#ffcc99;color:#103e37;text-decoration:none}
article,aside{border:1px solid #d6dfd8;border-radius:18px;padding:20px;margin:15px 0;background:white}
aside{background:#ffebd6;border-color:#e7bd99;color:#713317}h2{font-size:22px;line-height:1.25;margin:0 0 10px}
ul{padding-left:22px}li{margin:9px 0}article p:last-child,aside p:last-child{margin-bottom:0}
footer{border-top:1px solid #c0d3ca;margin-top:26px;padding-top:18px;font-size:15px}small{font-size:14px}
`
function build(){
 const pages=new Map(),urls=[base,base+'demo/']
 function page(route,title,description,content,index=true){
   assert(!pages.has(route)&&/^(venues|exams)\/([a-z0-9-]+\/)?$/.test(route))
   const root=route.split('/').length===3?'../../':'../'
   const canonical=base+route
   if(index)urls.push(canonical)
   pages.set(route,`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer"><meta name="theme-color" content="#103e37">
<title>${esc(title)} | ExamRoute</title>
<link rel="canonical" href="${canonical}">${index?'':'<meta name="robots" content="noindex,follow">'}
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:type" content="website">
<meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}">
<meta property="og:image" content="${base}demo/poster.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}icon-192.png"><style>${css}</style>
<main><nav><strong>↗ ExamRoute</strong><a href="${root}venues/">All centres</a><a href="${root}exams/">Exam guides</a></nav>
${content}
<footer><a href="${root}quality/">Directory quality and source checks</a> · Independent Jaipur student project. Confirm your assigned venue and reporting time with your exam authority.
<p lang="hi">अपने प्रवेश पत्र पर केंद्र, गेट और रिपोर्टिंग समय ज़रूर मिलाएँ।</p>
<div class="actions"><a href="${root}">Open planner</a><a href="${root}demo/">Watch the tour</a><a href="${root}#feedback">Give feedback</a></div></footer></main></html>`)
 }
 const areas=[...new Set(venues.map(v=>v[5]))].sort()
 const list=(rows,prefix)=>'<ul>'+rows.map(v=>`<li><a href="${prefix}${v[9]}/">${esc(v[0])}</a>${v[1]===v[5]?' · Locality only':v[8]?' · PIN conflict':''}</li>`).join('')+'</ul>'
 page('venues/','Jaipur exam centre directory','Browse Jaipur exam venues by locality. Check source dates, incomplete addresses and PIN conflicts.',
 `<header><small>JAIPUR / DIRECTORY</small><h1>Find your centre by area</h1><p>${venues.length} listings across ${areas.length} areas and nearby towns. Includes historical venues and university records.</p><a href="../">Search by name or code →</a></header>`+
 areas.map(area=>`<article><h2>${esc(area)}</h2>${list(venues.filter(v=>v[5]===area),'')}</article>`).join(''))
 page('exams/','Jaipur exam day checklists and authority links','Look up reporting and venue checks for JEE, NEET, SSC, REET, banking, railways and university exams.',
 '<header><small>JAIPUR / EXAM DAY</small><h1>What to check before leaving</h1><p>Use the current authority notice for your paper and shift. A city slip alone cannot identify your entrance.</p><a href="../venues/">Look up the venue →</a></header>'+
 [...guides].filter(([id])=>id!=='other').map(([id,[name,url,a,b]])=>`<article id="${id}"><h2>${esc(name)}</h2><ul><li>${esc(a)}</li><li>${esc(b)}</li></ul>${source(url,'Exam authority')}</article>`).join(''))
 for(const row of venues){
   const [name,address,record,url,note,area,alias,campus,pins,id,checked]=row
   const route='venues/'+id+'/',limited=area===address
   const point=campusPoints.find(p=>p[4].includes(id))
   const near=point&&stationOrder(point)[0]
   const related=venues.filter(v=>v!==row&&v[5]===area)
   const share='https://wa.me/?text='+encodeURIComponent(name+' · Jaipur. Confirm the entrance on your admit card. '+base+route)
   const title=name+' · '+area+', Jaipur'
   const warning=limited?'Locality only. Get the building and street from your current notice before planning.':pins?'Sources disagree on the PIN. Confirm the correct address before travelling.':'Check the exact gate and shift against your current admit card.'
   page(route,title,address+'. '+warning,`
<header><small>JAIPUR / ${esc(area)}</small><h1>${esc(name)}</h1><p>${esc(address)}</p>
<a href="../../#${id}">Open this listing in the planner →</a></header>
<aside><h2>${limited?'Incomplete address':pins?'PIN conflict':'Before you travel'}</h2>${warning}${note?'<p>'+esc(note)+'</p>':''}</aside>
<article><h2>Where this listing comes from</h2>
<p>${source(url,record)}${campus?' · '+source(campus,'Campus website'):''}</p>
<small>Source checked ${esc(checked)}</small>
${alias?'<p>Directory search terms · '+esc(alias)+'</p>':''}</article>
<article><h2>Getting there</h2>
${near?`<p>${esc(metroStops[near.i][0])} is the closest of the 11 mapped stations by straight-line distance, about ${near.km.toFixed(1)} km from the approximate campus point. Check the road route and entrance separately.</p><small>© OpenStreetMap contributors · ${source('https://mapcarta.com/'+point[3],'Campus point')} · ${source('https://mapcarta.com/'+metroStops[near.i][3],'Station')} · <a href="https://www.openstreetmap.org/copyright">ODbL</a></small>`:
 '<p>No campus point is mapped for this listing. Use the address on your admit card to check the onward route. Include time to walk from the drop-off to the gate.</p>'}
<p lang="hi">केंद्र का पूरा नाम और पता मिलाएँ। गेट तक पैदल जाने का समय भी जोड़ें।</p>
<div class="actions"><a class="btn" href="../../#demo">Test a delay</a><a href="${share}" rel="noreferrer">Share on WhatsApp</a></div></article>
${related.length?'<article><h2>Other listings in '+esc(area)+'</h2>'+list(related,'../')+'</article>':''}`,!limited)
 }
 pages.set('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'<url><loc>'+esc(url)+'</loc></url>').join('\n')+'\n</urlset>')
 return pages
}
module.exports={build,base,venues}
