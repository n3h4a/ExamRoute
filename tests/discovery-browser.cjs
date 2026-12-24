const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const server=require('../scripts/serve.cjs')
async function check(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const base=process.argv[2]||'http://localhost:'+server.address().port+'/ExamRoute/'
    const page=await browser.newPage({viewport:{width:320,height:780}})
    page.setDefaultTimeout(10000)
    await page.route('**/summary',r=>r.fulfill({json:[],headers:{'Access-Control-Allow-Origin':'*'}}))
    const visit=async url=>{
      const response=await page.goto(base+url)
      assert.equal(response.status(),200)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),url)
    }
    await visit('exams/')
    assert.equal(await page.locator('article').count(),16)
    await visit('quality/')
    await page.waitForSelector('#rows article')
    assert.equal(await page.locator('#rows article').count(),59)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await page.selectOption('#reason','PIN conflict')
    assert.equal(await page.locator('#rows article').count(),3)
    await page.fill('#query','research centre')
    assert.match(await page.innerText('#rows'),/Engineering College/)
    if(process.argv[2])assert.match(await page.innerText('#stats'),/\/29/)
    console.log('Quality dashboard, filters and mobile width passed')
    await visit('venues/')
    const id='ion-digital-zone-idz-sitapura-2'
    await page.click('a[href="'+id+'/"]')
    assert.match(await page.innerText('main'),/41683/)
    const publicLink='https://n3h4a.github.io/ExamRoute/venues/'+id+'/'
    assert.equal(await page.getAttribute('link[rel=canonical]','href'),publicLink)
    assert(new URL(await page.getAttribute('a[href^="https://wa.me"]','href')).searchParams.get('text').endsWith(publicLink))
    await page.click('header a')
    await page.waitForSelector('details[open] .share')
    await page.evaluate(()=>{
      history.replaceState(null,'','?unwanted=value'+location.hash)
      Object.defineProperty(navigator,'share',{value:async data=>{window.payload=data}})
    })
    await page.click('details[open] .share')
    const text=await page.evaluate(()=>window.payload.text)
    assert(text.endsWith(publicLink)&&!text.includes('unwanted'))
    await visit('venues/jaipur-engineering-college-research-centre/')
    assert.match(await page.innerText('aside'),/PIN conflict/)
    await visit('venues/school-of-humanities/')
    assert.equal(await page.getAttribute('meta[name=robots]','content'),'noindex,follow')
    const map=await page.request.get(base+'sitemap.xml')
    assert.equal(map.status(),200)
    assert((await map.text()).includes(publicLink))
    console.log('320px directory, exam guide, planner, share privacy, PIN warning and sitemap passed')
  }finally{await browser.close()}
}
server.listen(0,'localhost',()=>check().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()))
