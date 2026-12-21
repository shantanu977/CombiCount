import { calculate, challenge, integer, transform } from './modular-math.mjs'
const get = id => document.getElementById(id)
const display = n => n < 0n ? '('+n+')' : String(n)
const expression = ({a,b,op,m}) => '('+a+' '+op+' '+display(b)+') mod '+m
const division = ({value,quotient,m,result}) => value+' = '+quotient+' × '+m+' + '+result
const dial = get('dial')
const hand = get('hand')
let animation

function rotate({start,m,steps}) {
  animation?.cancel()
  const angle = x => 'rotate('+Number(x)*360/Number(m)+'deg)'
  hand.style.transform = angle(start+steps)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  animation = hand.animate([{transform:angle(start)},{transform:angle(start+steps)}],
    {duration:300+Math.abs(Number(steps))*55,easing:'ease-in-out'})
}

function draw(data) {
  if (dial.childElementCount !== Number(data.m)+1) {
    dial.replaceChildren(hand)
    for (let i=0; i<data.m; i++) {
      const angle = 2*Math.PI*i/Number(data.m)
      const button = document.createElement('button')
      button.type = 'button'
      button.textContent = i
      button.style.left = 50+43*Math.sin(angle)+'%'
      button.style.top = 50-43*Math.cos(angle)+'%'
      button.onclick = ()=>{ get('a').value = i; update() }
      dial.append(button)
    }
  }
  dial.querySelectorAll('button').forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===Number(data.result)))
    button.setAttribute('aria-label','Set first value to '+i+(i===Number(data.result) ? ', current result' : ''))
  })
  rotate(data)
}
function update() {
  get('mathError').textContent = ''
  try {
    const data = calculate(...['a','op','b','m'].map(id=>get(id).value))
    const {a,op,m,start,result,turns,steps,delta} = data
    get('visual').hidden = false
    get('formula').textContent = expression(data)+' = '+result
    get('working').textContent = [
      op==='×' ? 'Start at 0. Move by the product '+delta+'.' : 'Start at '+a+' mod '+m+' = '+start+'. Move by '+delta+'.',
      'Signed full turns = '+turns+'. Remaining steps = '+steps+'.',
      division(data)+'. The remainder is '+result+'.'
    ].join('\n')
    draw(data)
  } catch (error) {
    get('visual').hidden = true
    get('mathError').textContent = error.message
  }
}
get('arithmetic').onsubmit = e=>{ e.preventDefault(); update() }
get('arithmetic').oninput = ()=>{ get('visual').hidden = true; get('mathError').textContent = '' }
function restore(form, render) {
  get(form).onreset = event => {
    event.preventDefault()
    for (const field of event.currentTarget.querySelectorAll('input,textarea')) field.value = field.defaultValue
    for (const select of event.currentTarget.querySelectorAll('select')) select.selectedIndex = 0
    render()
  }
}
restore('arithmetic',update)
get('replay').onclick = update
update()

let current, points, completed, missed
function newQuestion() {
  current = challenge(get('level').selectedIndex)
  missed = false
  get('question').textContent = expression(current)+' = ?'
  get('guess').value = ''
  get('check').disabled = get('hint').disabled = get('guess').disabled = false
  get('next').disabled = true
  get('feedback').textContent = ''
  score()
}
function score() {
  get('score').textContent = 'First-try points · '+points+' of '+completed+' completed'
}
function restart() {
  points = completed = 0
  newQuestion()
}
get('level').onchange = restart
get('quiz').onreset = restart
get('hint').onclick = ()=>{
  get('feedback').textContent = 'The expression gives '+current.value+'. Add or subtract multiples of '+current.m+' to reach 0 through '+(current.m-1n)+'.'
}
get('next').onclick = ()=>{ newQuestion(); get('guess').focus() }
get('quiz').onsubmit = e=>{
  e.preventDefault()
  if (get('check').disabled) return
  const feedback = get('feedback')
  let answer
  try { answer = integer(get('guess').value) }
  catch (err) { feedback.textContent = err.message; return }
  if (answer !== current.result) {
    missed = true
    feedback.textContent = 'Try again. '+division(current)+'. Enter the remainder from 0 through '+(current.m-1n)+'.'
    return
  }
  feedback.textContent = 'Correct. '+division(current)+'.'
  completed++
  if (!missed) points++
  get('next').disabled = false
  get('check').disabled = get('hint').disabled = get('guess').disabled = true
  score()
}
restart()

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const message = get('message')
function convert() {
  const shift = get('shift').value
  const decrypt = get('direction').selectedIndex===1
  get('cipherError').textContent = ''
  try {
    get('transformed').textContent = transform(message.value,shift,decrypt)
    const letters = transform(alphabet,shift,decrypt)
    get('mapping').hidden = false
    get('mapping').querySelectorAll('button').forEach((button,i)=>{
      button.textContent = alphabet[i]+' → '+letters[i]
      button.disabled = message.value.length >= message.maxLength
    })
  } catch (err) {
    get('mapping').hidden = true
    get('transformed').textContent = ''
    get('cipherError').textContent = err.message
  }
}
for (const letter of alphabet) {
  const button = document.createElement('button')
  button.className = 'secondary'
  button.onclick = ()=>{ message.value += letter; convert() }
  get('mapping').append(button)
}
get('cipher').oninput = convert
get('cipher').onsubmit = e=>e.preventDefault()
restore('cipher',convert)
convert()
