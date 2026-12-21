import test from 'node:test'
import assert from 'node:assert/strict'
import { truthTable as table } from '../public/js/truth-math.mjs'
test('precedence, aliases and implication direction',()=>{
  for (const [a,b] of [['a -> b -> c','a → (b → c)'],['P iff Q','(p1 OR NOT p1) AND !(P XOR Q)'],
    ['X OR Y XOR Z AND NOT W','X | (Y ^ (Z & !W))'],['NOT(A AND B)','!A || !B'],['!p -> q','p or q'],
    ['constructor ↔ toString','toString <-> constructor']]) assert.equal(table(a,b).mismatch,-1)
  assert.equal(table('p','q').mismatch,1)
  assert.equal(table('p -> q').matches,3)
  assert.equal(table('p ^ q').matches,2)
  assert.equal(table('p | !p').kind,'Tautology')
  assert.equal(table('p & !p').kind,'Contradiction')
  assert.equal(table('p').kind,'Contingency')
})
test('malformed and oversized input',()=>{
  for(const x of ['', '!', 'x OR', 'x x', 'x!','(x','x)','()','x = y','a();','!'.repeat(33)+'x','x'.repeat(181),'a|b|c|d|e|f|g|h|i'])assert.throws(()=>table(x))
  assert.equal(table('a|b|c|d|e|f|g|h').rows.length,256)
})
