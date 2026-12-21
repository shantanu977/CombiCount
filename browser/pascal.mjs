import assert from 'node:assert/strict'
import legacy from './legacy.js'
export default async p => {
  await legacy(p,[30],async submit=>{
    assert.equal(await p.locator('#triangle button').count(),465)
    await p.locator('#triangle button').nth(12).click()
    assert.match(await p.innerText('#detail'),/3 \+ 3 = 6/)
  })
}
