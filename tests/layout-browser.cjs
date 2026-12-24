const assert=require('node:assert/strict')
const {chromium}=require('playwright-core')
const server=require('../scripts/serve.cjs')
async function check(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const p=await browser.newPage()
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(process.argv[2]||'http://localhost:'+server.address().port+'/ExamRoute/')
    await p.waitForSelector('#network:has-text("Offline ready")')
    await p.context().setOffline(true)
    await p.reload()
    await p.evaluate(async()=>{
      const art=new Image()
      art.src='jaipur.svg'
      await art.decode()
    })
    for(const lang of ['en','hi']){
      if(lang==='hi')await p.click('#language')
      assert.equal(await p.getAttribute('html','lang'),lang)
      for(const width of [320,360,390,480,600,680,681,768,830,831,960,991,1024,1280,1440]){
        await p.setViewportSize({width,height:870})
        const faults=await p.evaluate(()=>{
          const issues=[]
          if(document.documentElement.scrollWidth>innerWidth)issues.push('horizontal scroll')
          for(const e of document.querySelectorAll('header button,.shortcuts button,#seeResults')){
            const r=e.getBoundingClientRect()
            if(!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(e.id)
          }
          return issues
        })
        assert.deepEqual(faults,[],lang+' '+width+'px '+faults)
      }
      await p.click('#findLink')
      assert.equal(await p.evaluate(()=>document.activeElement.id),'query')
      await p.fill('#query','41683')
      await p.click('#seeResults')
      await p.click('.card summary')
      await p.click('.plan')
      for(const width of [320,830,831,1200]){
        await p.setViewportSize({width,height:770})
        assert(await p.locator('#planner').evaluate(e=>e.scrollWidth<=e.clientWidth+1),lang+' planner '+width)
      }
      await p.keyboard.press('Escape')
      await p.click('#homeLink')
      await p.fill('#query','')
      await p.evaluate(()=>window.scrollTo(0,0))
    }
    assert.deepEqual(errors,[])
    console.log('Offline artwork, navigation and planner passed at phone, tablet and desktop widths in English and Hindi')
  }finally{await browser.close()}
}
server.listen(0,'localhost',()=>check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
