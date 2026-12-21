import assert from 'node:assert/strict'
import legacy from './legacy.js'
export default async p => {
  await legacy(p,[30,25,20,10,8,5,3],async submit=>{
    assert.equal(await p.innerText('#answer'),'55 Elements')
    assert.deepEqual((await p.locator('svg text').allTextContents()).slice(3),['18','10','10','7','2','5','3'])
    await p.fill('#ab','29')
    await submit()
    assert.ok(await p.innerText('#error'))
  })
}
