import test from 'node:test'
import assert from 'node:assert/strict'
import {natural, arrangements, choose} from '../public/js/counting.mjs'
test('exact ordered and unordered counts',()=>{
  assert.equal(arrangements(5,2,true).value,20n)
  assert.equal(choose(5,2),10n)
  assert.equal(choose(0,0),1n)
  assert.equal(choose(100,50),100891344545564193334812497256n)
  assert.equal(choose(1000,999),1000n)
  assert.throws(()=>choose(2,3))
  assert.throws(()=>choose(1001,0))
  for(const v of ['',' ', -1, '1.0000000000000001','2e20','9'.repeat(31)]) assert.throws(()=>natural(v))
})
