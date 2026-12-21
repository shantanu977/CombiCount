const assert = require('node:assert/strict')
module.exports = async (p, values, check) => {
  const fields = p.locator('main input')
  const submit = () => p.locator('main button').first().click()
  for (let i=0;i<values.length;i++) await fields.nth(i).fill(String(values[i]))
  for(const value of ['', '-1','1.5','9'.repeat(31)]) {
    await fields.first().fill(value)
    await submit()
    assert.ok(await p.innerText('#error'))
  }
  for (let i=0;i<values.length;i++) await fields.nth(i).fill(String(values[i]))
  await submit()
  assert.equal(await p.innerText('#error'),'')
  await check(submit)
  await p.getByRole('button',{name:'Reset',exact:true}).click()
  assert.ok(await p.locator('#output,#result').isHidden())
  assert.equal(await fields.first().inputValue(),'')
}
