import test from 'node:test'
import assert from 'node:assert/strict'
import {triangle, choose} from '../public/js/counting.mjs'
test('every supported coefficient matches nCr',()=>{
  triangle(30).forEach((row,n)=>row.forEach((v,r)=>assert.equal(v,choose(n,r))))
  for(const v of [0,-1,1.2,31]) assert.throws(()=>triangle(v))
})
