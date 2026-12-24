const {chromium}=require('playwright-core')
const server=require('../scripts/serve.cjs')
const assert=require('node:assert/strict')
async function test(){
  const pdf=await import('pdfjs-dist/legacy/build/pdf.mjs')
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const p=await browser.newPage({viewport:{width:320,height:720},timezoneId:'America/Chicago'})
    p.setDefaultTimeout(15000)
    await p.clock.setFixedTime(new Date('2029-12-28T12:00:00+05:30'))
    await p.goto(process.argv[2]||'http://localhost:'+server.address().port+'/ExamRoute/',{timeout:35000})
    await p.waitForSelector('#network:has-text("Offline ready")')
    await p.context().setOffline(true)
    await p.evaluate(()=>{
      const rows=['Third','Second','First'].map((name,i)=>{
        const day='2030-01-0'+(3-i)
        return [name,{venue:name,privateAddress:name+' campus '+('A'.repeat(180)),exam:'neet',
          report:day+'T00:30',finish:day+'T03:00',done:[1],travel:'45',buffer:'20',
          extras:{mode:'bus',start:day+'T04:00',minutes:45,budget:null,food:987654,stay:null,other:null,outbound:null,returnFare:null}}]
      })
      localStorage.setItem('examroute.trips.v1',JSON.stringify(rows))
    })
    await p.reload()
    for(const hi of [false,true]){
      if(hi)await p.click('#language')
      await p.click('#myTrips')
      await p.click('#openPack')
      assert(await p.isDisabled('#packPrint'))
      const boxes=p.locator('#packList input')
      await boxes.nth(2).check()
      await boxes.nth(1).check()
      await boxes.nth(0).check()
      await boxes.nth(1).uncheck()
      assert.deepEqual(await p.locator('.sheet h2').allTextContents(),['First','Third'])
      assert(await p.locator('#pack').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
      assert.match(await p.innerText('#packPages'),hi?/वापसी पर आगमन/:/Return arrival/)
      const data=await p.pdf({format:'A4',margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'}})
      const task=pdf.getDocument({data:new Uint8Array(data),useSystemFonts:true})
      const doc=await task.promise
      assert.equal(doc.numPages,2)
      for(const n of [1,2]){
        const page=await doc.getPage(n)
        const text=(await page.getTextContent()).items.map(i=>i.str).join(' ')
        assert.match(text,n===1?/First campus/:/Third campus/)
        assert.doesNotMatch(text,/Second|9876|9,876/)
        assert.match(text,hi?/[\u0900-\u097f]/:/Gate and pickup notes/)
        if(!hi&&n===1)assert.match(text,/31 Dec,? 2029/)
      }
      await task.destroy()
      await p.click('#pack .close')
      await p.click('#openPack')
      assert(await p.isDisabled('#packPrint'))
      await p.keyboard.press('Escape')
      await p.keyboard.press('Escape')
    }
    console.log('Offline A4 pack, private selection, page order, return times, Hindi and midnight passed')
  }finally{await browser.close()}
}
server.listen(0,'localhost',()=>test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
