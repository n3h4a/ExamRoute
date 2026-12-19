const {chromium}=require('playwright-core')
const server=require('../scripts/serve.cjs')
const assert=require('node:assert/strict')
const {PDFDocument}=require('pdf-lib')
async function check(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:360,height:800}})
    page.on('pageerror',e=>console.log(e.message))
    page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180))})
    await page.route('**/summary',route=>route.fulfill({json:[],headers:{'Access-Control-Allow-Origin':'*'}}))
    await page.goto(process.argv[2]||'http://localhost:'+server.address().port+'/ExamRoute/')
    await page.waitForSelector('#network:has-text("Offline ready")')
    await page.fill('#query','Jiapur Engineering College')
    await page.click('.nearbyNames')
    assert.equal(await page.locator('#matches strong').first().innerText(),'Jaipur Engineering College')
    assert.equal(await page.locator('#matches button').first().isDisabled(),true)
    await page.fill('#venueBlock','Poornima')
    assert.match(await page.innerText('#matchCount'),/Several names/)
    await page.locator('#matches input').first().check()
    assert.equal(await page.locator('#matches button').first().isEnabled(),true)
    await page.fill('#venueBlock','University Maharaja College')
    assert.match(await page.innerText('#matches'),/Historical UG/)
    assert.equal(await page.locator('#matches button').first().isDisabled(),true)
    await page.fill('#venueBlock','JECRC Kukas')
    assert.equal(await page.locator('#matches article').first().locator('button').count(),0)
    await page.fill('#venueBlock','iDZ Sitapura Gate 2/1')
    assert.match(await page.innerText('#matches'),/Mismatch/)
    await page.click('#sampleCard')
    assert.match(await page.locator('#matches strong').first().innerText(),/iDZ/)
    await page.fill('#venueBlock','iDZ Sitapura Gate 1')
    assert.equal(await page.locator('#matches article').first().locator('button').count(),0)
    const lines=['Venue: iDZ Sitapura Gate 2','Exam Date: 17/12/2030','Reporting Time: 09:30 AM']
    const pdf=await PDFDocument.create()
    pdf.addPage().drawText(lines.join('\n'),{x:55,y:700})
    const png=await page.evaluate(lines=>{
      const c=document.createElement('canvas')
      c.width=950;c.height=260
      const ctx=c.getContext('2d')
      ctx.fillStyle='white';ctx.fillRect(0,0,950,260)
      ctx.fillStyle='black';ctx.font='42px Arial'
      lines.forEach((line,i)=>ctx.fillText(line,30,65+i*70))
      return c.toDataURL().split(',')[1]
    },lines)
    const photo={name:'test.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')}
    for(const file of [{name:'test.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())},photo,photo]){
      if(file===photo && !await page.isChecked('#hindiOCR'))await page.check('#hindiOCR')
      await page.setInputFiles('#cardFile',file)
      await page.waitForFunction(()=>/Check reporting|Could not|No labelled|Set reporting|timed out/.test(document.querySelector('#scanStatus').textContent),null,{timeout:65000})
      console.log(file.name,await page.innerText('#scanStatus'),await page.inputValue('#venueBlock'))
      assert.match(await page.innerText('#scanStatus'),/09:30/)
      assert.equal(await page.evaluate(()=>reader.scrollWidth<=reader.clientWidth),true)
      if(file===photo)await page.context().setOffline(true)
    }
    await page.click('#matches article:first-child button')
    assert.equal(await page.inputValue('#report'),'2030-12-17T09:30')
    assert.equal(await page.inputValue('#venueBlock'),'')
    await page.goto((process.argv[2]||'http://localhost:'+server.address().port+'/ExamRoute/')+'#study')
    await page.waitForSelector('#study[open]')
    assert(await page.isDisabled('#crop'))
    await page.check('#agreeStudy')
    await page.selectOption('#truth',{label:'Jaipur Engineering College'})
    await page.fill('#transcript','Jaipur Engineering College')
    const sampleImage=await page.evaluate(()=>{
      const c=document.createElement('canvas')
      c.width=800;c.height=120
      const ctx=c.getContext('2d')
      ctx.fillStyle='white';ctx.fillRect(0,0,800,120)
      ctx.fillStyle='black';ctx.font='42px Arial'
      ctx.fillText('Jaipur Engineering College',30,75)
      return c.toDataURL().split(',')[1]
    })
    await page.setInputFiles('#crop',{...photo,buffer:Buffer.from(sampleImage,'base64')})
    await page.click('#evaluateCrop')
    await page.waitForSelector('#sendScore:visible',{timeout:65000})
    assert.equal(await page.getAttribute('#sendScore','href'),'https://github.com/n3h4a/ExamRoute/issues/new?title=Reader%20study&body=ER1-E-I-S-T-T')
    assert(await page.evaluate(()=>study.scrollWidth<=study.clientWidth))
    await page.uncheck('#agreeStudy')
    for(const id of ['crop','transcript','truth'])assert.equal(await page.inputValue('#'+id),'')
    assert.equal(await page.getAttribute('#sendScore','href'),null)
    console.log('Reader and offline volunteer study passed')
  }finally{await browser.close()}
}
server.listen(0,'localhost',()=>check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
