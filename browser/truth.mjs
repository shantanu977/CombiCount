import assert from 'node:assert/strict'
export default async p=>{
  assert.equal(await p.locator('tbody tr').count(),4)
  assert.match(await p.innerText('#verdict'),/Equivalent/)
  for (let index=1;index<=4;index++) await p.selectOption('#examples',{index})
  assert.equal(await p.locator('.different').count(),1)
  await p.click('[type=reset]')
  assert.equal(await p.inputValue('#second'),'')
  await p.click('#logic button:not([type])')
  assert.ok(await p.innerText('#error'))
  for(const button of await p.locator('#symbols button').all())await button.click()
  assert.equal(await p.inputValue('#first'),'¬∧⊕∨→↔()')
  await p.fill('#first','X OR (NOT X)')
  await p.press('#first','Enter')
  assert.match(await p.innerText('#kind'),/Tautology/)
  await p.fill('#second','X AND')
  await p.press('#second','Enter')
  assert.ok(await p.innerText('#error'))
}
