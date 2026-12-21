import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const axe = createRequire(import.meta.url).resolve('axe-core/axe.min.js')

const examples = {
  permutation:[5,2], pascal:[8], pigeonhole:[10,3], inclusion:[30,25,20,10,8,5,3]
}

export default async function site(page) {
  const links = await page.locator('main a').evaluateAll(nodes=>nodes.map(a=>a.pathname))
  assert.equal(new Set(links).size,11)
  assert.equal(links.length,11)
  assert.equal(await page.locator('.home h3').count(),6)
  const violations = []
  await page.emulateMedia({ reducedMotion:'reduce' })
  for (const url of ['/', ...links]) {
    console.log('Layout and accessibility',url)
    if (url !== '/') {
      await page.locator('main a[href="'+url+'"]').click()
      await page.waitForURL('**'+url)
      await page.waitForLoadState()
      assert.equal(await page.locator('nav [aria-current]').getAttribute('href'),url)
    }
    const name = url.slice(1) || 'home'
    if (examples[name]) {
      const inputs = page.locator('main input')
      for (const [i,value] of examples[name].entries()) await inputs.nth(i).fill(String(value))
      await page.locator('main button').first().click()
      assert.ok(await page.locator('#result,#output').isVisible())
    }
    assert.equal(await page.locator('h1').count(),1)
    assert.deepEqual(await page.locator('nav details a').evaluateAll(nodes=>nodes.map(a=>a.pathname)),links)
    await page.addScriptTag({path:axe})
    const issues = await page.evaluate(async()=>{
      const result = await window.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})
      return result.violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary])
    })
    if (issues.length) violations.push([name,issues])
    for (const width of [320,375,768,1280]) {
      await page.setViewportSize({width,height:900})
      const overflow = await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth)
      if (overflow) violations.push([name,'overflow',width])
    }
    if (process.env.SCREENSHOTS) {
      const panel = page.locator('main section').first()
      if(name==='home') await page.screenshot({path:'docs/home.png',fullPage:true})
      else await panel.screenshot({path:'docs/'+name+'.png',animations:'disabled'})
    }
    await page.locator('nav summary').focus()
    await page.keyboard.press('Enter')
    assert.equal(await page.locator('nav details a:visible').count(),11)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('nav details a:visible').count(),0)
    if(url!=='/') {
      await page.locator('nav .brand').click()
      await page.waitForURL(new URL('/',page.url()).href)
    }
  }
  assert.deepEqual(violations,[])
}
