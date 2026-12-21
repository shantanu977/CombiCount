import { truthTable } from './truth-math.mjs'
const get = id => document.getElementById(id)
const first = get('first'), second = get('second')
const examples = [['P → Q','¬P ∨ Q'],['P ∨ ¬P',''],['P ∧ ¬P',''],['¬(P ∧ Q)','¬P ∨ ¬Q'],['P ⊕ Q','P ∨ Q']]
let active = first
function clear() {
  get('results').hidden = true
  get('error').textContent = ''
}
function generate() {
  clear()
  try {
    const data = truthTable(first.value, second.value)
    const table = document.querySelector('table')
    table.replaceChildren()
    const header = table.createTHead().insertRow()
    const body = table.createTBody()
    data.columns.forEach(name=>{
      const th = document.createElement('th')
      th.scope = 'col'
      const label = [name===data.first && 'A',name===data.second && 'B'].filter(Boolean).join('/')
      th.textContent = (label ? label+' · ' : '')+name
      if (label) th.className = 'final'
      header.append(th)
    })
    data.rows.forEach((values,i)=>{
      const row = body.insertRow()
      if (i === data.mismatch) row.className = 'different'
      values.forEach((value,j)=>{
        const cell = row.insertCell()
        cell.textContent = value ? 'T' : 'F'
        cell.className = value+' '+header.cells[j].className
      })
    })
    get('kind').textContent = data.kind+' · A is true in '+data.matches+' of '+data.rows.length+' rows'
    get('verdict').textContent = !data.second ? 'Compare the final column with its inputs.' :
      data.mismatch < 0 ? 'Equivalent. A and B agree in every row.' :
      'Not equivalent. A and B first differ in row '+(data.mismatch+1)+', outlined below.'
    get('results').hidden = false
  } catch (err) { get('error').textContent = err.message }
}
for (const input of [first,second]) {
  input.onfocus = () => { active = input }
  input.oninput = () => { get('examples').selectedIndex = -1; clear() }
}
get('symbols').onclick = e=>{
  if (e.target.tagName !== 'BUTTON') return
  active.setRangeText(e.target.textContent,active.selectionStart,active.selectionEnd,'end')
  active.oninput()
  active.focus()
}
get('examples').onchange = e=>{
  const [a,b] = examples[e.target.selectedIndex]
  first.value = a
  second.value = b
  generate()
}
get('logic').onsubmit = e=>{ e.preventDefault(); generate() }
get('logic').onreset = e=>{
  e.preventDefault()
  first.value = second.value = ''
  first.oninput()
  first.focus()
}
generate()
