import test from 'node:test'
import assert from 'node:assert/strict'
import {calculate,integer,transform,challenge} from '../public/js/modular-math.mjs'
test('signed residues, movement and division identity',()=>{
  for(let m=2;m<=24;m++) for(let a=-30;a<=30;a++) for(const b of [-12,0,15]) for(const op of ['+','−','×']){
    const c = calculate(a,op,b,m)
    assert.equal(c.value,BigInt(op==='+'?a+b:op==='−'?a-b:a*b))
    assert.equal(c.value,c.quotient*c.m+c.result)
    assert.equal(c.delta,c.turns*c.m+c.steps)
    assert.ok(c.result>=0n && c.result<c.m)
    assert.equal((c.start+c.steps+c.m)%c.m,c.result)
  }
  assert.equal(calculate(10n**49n,'×',10n**49n,10).result,0n)
  for(const input of ['', '1.1','1e2', '2'.repeat(51)])assert.throws(()=>integer(input))
  for(const m of [-1,0,1,25])assert.throws(()=>calculate(2,'+',2,m))
  assert.throws(()=>calculate(2,'/',2,12))
})
test('clock levels and known shifts',()=>{
  for(let i=0;i<3;i++) assert.equal(challenge(i,()=>.999).op,['+','−','×'][i])
  assert.equal(transform('AbZ z! 9 π',-1),'ZaY y! 9 π')
  assert.equal(transform('Def',3,true),'Abc')
  assert.equal(transform('Z',27),'A')
  assert.equal(transform('hello',0),'hello')
  assert.throws(()=>transform('A',''))
})
