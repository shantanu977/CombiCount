import assert from 'node:assert/strict'
import legacy from './legacy.js'
export default async p => {
  await legacy(p,[10,3],async submit=>{
    assert.equal(await p.innerText('#answer'),'4 Objects')
    assert.equal(await p.locator('#boxVisualization>div').count(),3)
    await p.fill('#boxes','100000000000000000')
    await submit()
    assert.equal(await p.locator('#boxVisualization>div').count(),2)
  })
}
