import test from 'node:test'
import assert from 'node:assert/strict'
import {venn} from '../public/js/counting.mjs'
test('exclusive regions and validation',()=>{
  assert.deepEqual(venn([30,25,20,10,8,5,3]),{union:55n,regions:[18n,10n,10n,7n,5n,2n,3n]})
  assert.equal(venn(Array(7).fill(0)).union,0n)
  assert.equal(venn(Array(7).fill(10n**29n)).union,10n**29n)
  for(const v of [[3,3,3,2,2,2,0],[3,3,3,1,1,1,2],[]])assert.throws(()=>venn(v))
})
