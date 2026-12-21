import assert from 'node:assert/strict'
import {calculate} from '../public/js/modular-math.mjs'
export default async p=>{
  const read = selector=>p.innerText(selector)
  const go = ()=>p.click('#arithmetic button:first-child')
  assert.match(await read('#formula'),/= 3$/)
  await p.click('#dial button:nth-of-type(5)')
  assert.equal(await p.inputValue('#a'),'4')
  for(const op of ['−','×','+']){
    await p.selectOption('#op',op)
    await p.fill('#b','-3')
    await p.fill('#m','7')
    await go()
    assert.equal(await read('#dial [aria-pressed=true]'),String(calculate(4,op,-3,7).result))
    await p.click('#replay')
  }
  for(const value of ['','1','2.5','25']){
    await p.fill('#m',value)
    await go()
    assert.ok(await read('#mathError'))
    assert.ok(await p.isHidden('#visual'))
  }
  await p.click('#arithmetic [type=reset]')
  assert.match(await read('#formula'),/= 3$/)
  for(let index=0;index<3;index++){
    await p.selectOption('#level',{index})
    await p.click('#hint')
    assert.match(await read('#feedback'),/multiples/)
    await p.click('#check')
    assert.match(await read('#feedback'),/whole/)
    const question=await read('#question')
    const [a,b,m]=question.match(/-?\d+/g)
    const answer=calculate(a,question.match(/[+−×]/)[0],b,m).result
    if(index===0){
      await p.fill('#guess','999')
      await p.click('#check')
      assert.match(await read('#feedback'),/Try again/)
    }
    await p.fill('#guess',String(answer))
    await p.click('#check')
    assert.ok(await p.isDisabled('#check'))
    assert.ok((await read('#score')).includes((index?1:0)+' of 1'))
    await p.click('#next')
    await p.click('#quiz [type=reset]')
    assert.match(await read('#score'),/0 of 0/)
  }
  await p.fill('#message','Z z! 4')
  await p.fill('#shift','1')
  assert.equal(await read('#transformed'),'A a! 4')
  await p.selectOption('#direction','Decrypt')
  await p.click('#mapping button')
  assert.equal(await read('#transformed'),'Y y! 4Z')
  await p.fill('#shift','')
  assert.ok(await read('#cipherError'))
  await p.click('#cipher [type=reset]')
  assert.match(await read('#transformed'),/^Phhw/)
}
