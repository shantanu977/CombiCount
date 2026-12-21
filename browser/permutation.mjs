import assert from 'node:assert/strict'
import legacy from './legacy.js'
export default async p => {
  await legacy(p,[5,2],async submit=>{
    assert.equal(await p.innerText('#answer'),'20')
    await p.selectOption('#operation','combination')
    await submit()
    assert.equal(await p.innerText('#answer'),'10')
    await p.fill('#n','26')
    await p.fill('#r','26')
    await submit()
    assert.equal(await p.innerText('#samples'),'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    await p.fill('#n','100')
    await p.fill('#r','50')
    await submit()
    assert.equal(await p.innerText('#answer'),'100891344545564193334812497256')
  })
}
