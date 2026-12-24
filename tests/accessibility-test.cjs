const server=require('../scripts/serve.cjs')
const {chromium}=require('playwright-core')
const axe=require('axe-core')
async function test(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:360,height:800}})
    await page.addInitScript({content:axe.source})
    await page.goto('http://localhost:'+server.address().port+'/ExamRoute/')
    const scan=async name=>{
      const problems=await page.evaluate(async()=> (await window.axe.run(document,{
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}
      })).violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary.slice(0,140)]))
      console.log(name,JSON.stringify(problems))
      if(problems.length)process.exitCode=1
    }
    for(const lang of ['en','hi']){
      if(lang==='hi')await page.click('#language')
      await page.fill('#query','')
      await scan(lang+' home')
      await page.fill('#query','41683')
      await page.click('.card summary')
      await scan(lang+' listing')
      await page.click('.plan')
      await page.fill('#report','2030-01-10T10:00')
      await page.fill('#travel','45')
      await page.click('#tryDelays')
      await page.click('#riskLab summary')
      await page.waitForSelector('#riskOutput:visible')
      await scan(lang+' risk simulation')
      await page.click('#timing .action')
      await page.click('#familyPlan')
      await scan(lang+' family')
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      for(const id of ['.plan','#scanLink','#explore','#myTrips','#backup','#tryDemo','#giveFeedback']){
        await page.click(id)
        if(id==='#explore')await page.click('#exitCompare summary')
        await scan(lang+' '+id)
        await page.keyboard.press('Escape')
      }
    }
  }finally{await browser.close()}
}
server.listen(0,'localhost',()=>test().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
