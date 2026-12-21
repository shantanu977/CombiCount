import test from 'node:test'
import assert from 'node:assert/strict'
import {balance} from '../public/js/counting.mjs'
test('integer ceiling and balanced split',()=>{
  assert.deepEqual(balance(10,3),{minimum:4n,base:3n,extra:1n})
  assert.equal(balance(0,2).minimum,0n)
  assert.equal(balance(10n**29n+1n,10n**29n).minimum,2n)
  assert.throws(()=>balance(2,0))
})
