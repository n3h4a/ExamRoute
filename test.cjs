const assert = require('node:assert/strict')
const html = require('node:fs').readFileSync('index.html','utf8')
const fields = Object.create(null)
const document = { getElementById(id){return fields[id] ??= {value:'',setAttribute(){}}} }
const {search,route} = new Function('document',html.split('<script>')[1].split('</script>')[0]+';return {search,route}')(document)
assert.equal(search('').length,53)
assert.equal(new Set(search('').map(row=>row[5])).size,30)
assert.equal(search('sitapura').length,9)
assert.equal(search('कूकस').length,4)
assert.equal(search('वैशाली नगर').length,1)
assert.equal(search('JECRC').length,1)
assert.equal(search('GIT')[0][0],'Global Institute of Technology')
assert.equal(search('GIT').length,1)
assert.equal(search('SKIT जगतपुरा').length,1)
assert.equal(search('४२३')[0][0],'Biyani Girls College')
assert.equal(search('303101').length,4)
assert.equal(search('41683')[0][0],'iON Digital Zone iDZ Sitapura 2')
for(const row of search('').filter(row=>row[8])){
  for(const pin of row[8]){
    assert(search(pin).includes(row))
    assert(!route(...row).includes(pin))
  }
}
assert.equal(search('gate 2 sitapura').length,1)
assert.equal(search('jd pg').length,1)
assert.equal(search('jln marg').length,3)
assert.equal(search('unknown').length,0)
assert.equal(search('सीतापुरा').length,9)
assert.equal(search('सीतापुरा गेट २')[0][0],'iON Digital Zone iDZ Sitapura 2')
assert.equal(search('Sita Pura gate no. 2').length,1)
assert.equal(search('gate 1').length,0)
assert.equal(search('gate 1013').length,0)
assert.equal(search('मानसरोवर').length,8)
assert.equal(search('302017').length,1)
assert.equal(search('17').length,0)
fields.origin.value = 'Jaipur Junction'
for (const [name,area,,source] of search('')){
  assert.equal(new URL(source).protocol,'https:')
  const params = new URL(route(name,area)).searchParams
  assert.ok(params.get('destination').startsWith(name+', '+area))
  assert.ok(params.get('origin').includes('Jaipur Junction'))
}
console.log('Search, source URL format and route parameters passed')

const capture = new Function('document','localStorage',html.split('<script>')[1].split('</script>')[0])
const storage = {getItem(){return this.value},setItem(key,value){this.value=value}}
const start=()=>capture(document,storage)
start()
const card={dataset:{id:1}}
const button={className:'bookmark',matches:()=>false,closest:()=>card,setAttribute(){}}
const click=()=>fields.results.onclick({target:{closest:()=>button}})
click()
start()
fields.saved.onclick()
assert.match(fields.results.innerHTML,/Pooja Seva/)
assert.doesNotMatch(fields.results.innerHTML,/LBS P.G./)
click()
assert.match(fields.results.innerHTML,/No saved centres/)
console.log('Saved filter, persistence and removal passed')
const {departure,calendarText}=require('./planner.js')
const trip={report:'2030-01-01T00:30',travel:'70',buffer:'20'}
assert.equal(new Date(departure(trip)).toISOString(),'2029-12-31T17:30:00.000Z')
assert.match(calendarText('LBS',trip),/DTSTART:20291231T173000Z/)
assert.match(calendarText('LBS',trip),/DTEND:20291231T190000Z/)
console.log('IST midnight crossover and calendar export passed')
const {identifiers}=require('./guide.js')
assert.equal(identifiers('गेट नंबर २').Gate,'2')
assert.equal(identifiers('3rd Phase').Phase,'3')
assert.equal(identifiers('Phase IV').Phase,'4')
assert.equal(identifiers('302017').PIN,'302017')
assert.equal(identifiers('SP-1013').Gate,undefined)
fields.mode.value='transit'
assert.equal(new URL(route('LBS','Tilak Nagar')).searchParams.get('travelmode'),'transit')
console.log('Address fields and transit passed')
