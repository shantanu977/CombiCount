import { arrangements, balance, natural, triangle, venn } from './counting.mjs'

const byId = id => document.getElementById(id)
const inputs = [...document.querySelectorAll('main input')]
const [submit, reset] = document.querySelectorAll('main button')
const output = byId('result') || byId('output')

function clear() {
  output.classList.add('hidden')
  byId('error').textContent = ''
  for (const id of ['boxVisualization','triangle','samples','answer','steps','key']) byId(id)?.replaceChildren()
}

function showCounting([n,r]) {
  const ordered = byId('operation').value === 'permutation'
  const { numerator, denominator, value } = arrangements(n,r,ordered)
  byId('answer').textContent = value
  byId('steps').textContent = [
    ordered ? 'Order matters. nPr = n! / (n−r)!' : 'Divide out the r! orderings of each selection. nCr = n! / [r! × (n−r)!]',
    n+'! / ['+(ordered ? '' : r+'! × ')+(n-r)+'!] = '+numerator+' / '+denominator,
    '= '+value
  ].join('\n')
  if (n <= 26n && r > 0n) {
    const samples = []
    function visit(prefix,start) {
      if (prefix.length === Number(r)) return samples.push(prefix)
      // For a combination, reserve enough letters for the rest of the sample.
      const limit = ordered ? Number(n) : Number(n-r)+prefix.length+1
      for (let i=start; i<limit && samples.length<12; i++) {
        const letter = String.fromCharCode(65+i)
        if (!prefix.includes(letter)) visit(prefix+letter, ordered ? 0 : i+1)
      }
    }
    visit('',0)
    byId('samples').textContent = samples.join(' · ') + (value>12n ? ' …' : '')
  }
}

function showTriangle([rows]) {
  const matrix = triangle(Number(rows))
  const pyramid = document.createElement('div')
  pyramid.className = 'pyramid'
  pyramid.style.setProperty('--cell', Math.max(2.7, String(matrix.at(-1)[Math.floor(Number(rows)/2)]).length*.68+1)+'rem')
  byId('detail').textContent = 'Choose a number to see its combination.'
  matrix.forEach((row,n) => {
    const line = document.createElement('div')
    row.forEach((value,r) => {
      const cell = document.createElement('button')
      cell.textContent = value
      cell.title = 'C('+n+', '+r+')'
      cell.setAttribute('aria-label',cell.title+' = '+value)
      cell.onclick = () => {
        const parents = r && r<n ? matrix[n-1][r-1]+' + '+matrix[n-1][r]+' = ' : ''
        byId('detail').textContent = cell.title+' = '+parents+value+' ways to choose '+r+' of '+n+'.'
      }
      line.append(cell)
    })
    pyramid.append(line)
  })
  byId('triangle').append(pyramid)
}

function showBoxes([n,k]) {
  const { minimum, base, extra } = balance(n,k)
  byId('answer').textContent = minimum+' Objects'
  byId('steps').textContent = n+' = '+k+' × '+base+' + '+extra+'.\nGive each box '+base+', then share the remaining '+extra+' among distinct boxes.\n⌈'+n+' / '+k+'⌉ = '+minimum+'. '+(minimum ? 'With at most '+(minimum-1n)+' per box, only '+(minimum-1n)*k+' would fit.' : 'All boxes are empty.')
  function add(label,count) {
    const cell = document.createElement('div')
    cell.className = 'p-4 rounded-xl bg-slate-800 text-center'
    const number = document.createElement('p')
    number.className = 'text-blue-300 font-bold'
    number.textContent = count + ' each'
    const dots = document.createElement('span')
    dots.setAttribute('aria-hidden','true')
    dots.textContent = '●'.repeat(Number(count>10n ? 10n : count)) + (count>10n ? '…' : '')
    cell.append(label,number,dots)
    byId('boxVisualization').append(cell)
  }
  if (k <= 24n) {
    for (let i=0n;i<k;i++) add('Box '+(i+1n), base+(i<extra ? 1n : 0n))
  } else {
    if (extra) add(extra+' boxes',base+1n)
    add((k-extra)+' boxes',base)
  }
}

function showSets(values) {
  const { regions, union } = venn(values)
  const [a,b,c,ab,bc,ac,t] = values
  byId('answer').textContent = union+' Elements'
  byId('steps').textContent = ['Add all memberships → '+a+' + '+b+' + '+c+' = '+(a+b+c),
    'Remove duplicate pairs → − ('+ab+' + '+bc+' + '+ac+') = −'+(ab+bc+ac),
    'Restore the triple once → '+(a+b+c-ab-bc-ac)+' + '+t+' = '+union].join('\n')
  const names = ['A','B','C','AB','BC','AC','ABC']
  const long = regions.some(v=>v>9999n)
  names.forEach((name,i) => {
    byId((i===6 ? 'common' : 'only')+name).textContent = long ? name : regions[i]
  })
  byId('key').textContent = names.map((name,i)=>name+' only = '+regions[i]).join(' · ')
}

const render = byId('operation') ? showCounting : byId('rows') ? showTriangle : byId('boxes') ? showBoxes : showSets
submit.onclick = () => {
  clear()
  try {
    render(inputs.map(input => natural(input.value)))
    output.classList.remove('hidden')
  } catch (err) {
    byId('error').textContent = err.message
  }
}
inputs.forEach(input => {
  input.oninput = clear
  input.onkeydown = e => { if (e.key === 'Enter') submit.click() }
})
if (byId('operation')) byId('operation').onchange = clear
reset.onclick = () => {
  inputs.forEach(input => { input.value = '' })
  if (byId('operation')) byId('operation').selectedIndex = 0
  clear()
  inputs[0].focus()
}
