// Regenerate the README walkthrough from the live UI and synthetic inputs.
const {chromium}=require('playwright-core')
const server=require('./serve.cjs')
const assert=require('node:assert/strict')
async function capture(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage({viewport:{width:390,height:900}})
    await page.route('https://**/*',route=>route.abort())
    await page.goto('http://localhost:'+server.address().port+'/ExamRoute/#demo')
    const cards=[]
    async function frame(title,time){
      assert.equal(await page.innerText('#demoReach'),time)
      const data=await page.locator('#demo').screenshot()
      cards.push('<article><h2>'+title+'</h2><img src="data:image/png;base64,'+data.toString('base64')+'"></article>')
    }
    await frame('01 &nbsp; Plan the trip','08:40')
    await page.selectOption('#demoDelay','30')
    await frame('02 &nbsp; Add a delay','09:10')
    await page.click('#protectDemo')
    await frame('03 &nbsp; Leave earlier','08:40')
    const canvas=await browser.newPage({viewport:{width:1200,height:200}})
    await canvas.setContent('<style>body{margin:0;padding:28px 30px 36px;display:flex;justify-content:space-between;background:#e5f2ec;color:#103e37;font:16px system-ui}h2{font-size:23px;margin:0 0 18px 3px}img{display:block;border-radius:22px;box-shadow:0 9px 15px #103e371a}</style>'+cards.join(''))
    await canvas.screenshot({path:'docs/assets/tour.png',fullPage:true})
  }finally{await browser.close()}
}
server.listen(0,'localhost',()=>capture().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>server.close()))
