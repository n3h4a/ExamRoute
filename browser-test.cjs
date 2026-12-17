const {chromium}=require('playwright-core')
const http=require('node:http')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const types={js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',webmanifest:'application/manifest+json'}
const server=http.createServer((req,res)=>{
  let file=req.url.split('?')[0].replace(/^\/ExamRoute\//,'')||'index.html'
  if(!/^[\w.-]+$/.test(file)||!types[file.split('.').pop()]||!fs.existsSync(file))return res.writeHead(404).end()
  res.setHeader('Content-Type',types[file.split('.').pop()])
  res.end(fs.readFileSync(file))
})
async function check(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const base=process.argv[2]||'http://localhost:'+server.address().port+'/ExamRoute/'
    for(const width of [360,1280]){
      const page=await browser.newPage({viewport:{width,height:850},timezoneId:'America/Chicago'})
      page.setDefaultTimeout(12000)
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto(base)
      await page.waitForSelector('#network:has-text("Offline ready")')
      await page.click('.chips button')
      assert.equal(await page.locator('.card').count(),2)
      await page.click('summary')
      await page.click('.plan')
      await page.fill('#report','2030-01-01T00:30')
      await page.fill('#travel','70')
      await page.fill('#buffer','20')
      await page.click('#timing button')
      await page.check('#tasks input')
      assert.match(await page.innerText('#leave'),/31 Dec,? 2029/)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && planner.scrollWidth<=planner.clientWidth))
      await page.click('#planner .close')
      await page.context().setOffline(true)
      await page.reload()
      await page.click('#nextTrip button')
      assert(await page.isChecked('#tasks input'))
      assert.equal(await page.inputValue('#travel'),'70')
      await page.click('#planner .close')
      await page.goto(base+'#lbs-p-g-college')
      await page.waitForSelector('details[open] summary:has-text("LBS")')
      assert.deepEqual(errors,[])
      console.log(width,'px passed including offline reload and shared link')
      await page.close()
    }
  }finally{await browser.close()}
}
server.listen(0,'localhost',()=>check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))

