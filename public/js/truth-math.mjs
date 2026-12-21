// Precedence increases from left to right. Only implication associates right.
const operators = ['↔','→','∨','⊕','∧','¬']
const aliases = new Map([
  ['IFF','↔'],['<->','↔'],['<=>','↔'],['IMPLIES','→'],['->','→'],['=>','→'],
  ['OR','∨'],['||','∨'],['|','∨'],['XOR','⊕'],['^','⊕'],
  ['AND','∧'],['&&','∧'],['&','∧'],['NOT','¬'],['!','¬'],['~','¬']
])
const operations = {
  '¬': a=>!a, '∧': (a,b)=>a && b, '∨': (a,b)=>a || b,
  '⊕': (a,b)=>a !== b, '→': (a,b)=>!a || b, '↔': (a,b)=>a === b
}

function tokenize(source) {
  if (!source.trim()) throw new Error('Enter a proposition such as P → Q.')
  if (source.length > 180) throw new Error('Use at most 180 characters per expression.')
  const pattern = /[A-Za-z][A-Za-z0-9_]*|<[-=]>|[-=]>|&&|\|\||[^\s]/g
  return [...source.matchAll(pattern)].map(([word])=>aliases.get(word.toUpperCase()) || word)
}

function parse(source, variables, steps) {
  const tokens = tokenize(source)
  let position = 0
  function record(op,left,right) {
    const name = right ? '('+left+' '+op+' '+right+')' : '¬'+left
    steps.set(name,{op,left,right})
    return name
  }
  function expression(minimum = 0) {
    const token = tokens[position++]
    let name
    if (token === '(') {
      name = expression()
      if (tokens[position++] !== ')') throw new Error('Expected a closing parenthesis.')
    } else if (token === '¬') {
      name = record(token,expression(5))
    } else if (token && /^[a-z]/i.test(token)) {
      variables.add(token)
      name = token
    } else throw new Error('Expected a variable, NOT or ( at token '+position+'.')

    while (position < tokens.length) {
      const op = tokens[position]
      const precedence = operators.indexOf(op)
      if (precedence < minimum || op === '¬') break
      position++
      const right = expression(precedence + (op === '→' ? 0 : 1))
      name = record(op,name,right)
    }
    return name
  }
  const result = expression()
  if (position !== tokens.length) throw new Error('Unexpected “'+tokens[position]+'”. Check operators and parentheses.')
  return result
}

export function truthTable(source, other = '') {
  const variables = new Set(), steps = new Map()
  const first = parse(source,variables,steps)
  const second = other.trim() ? parse(other,variables,steps) : null
  if (variables.size > 8 || steps.size > 32)
    throw new Error('Limit the table to 8 variables and 32 distinct operations.')
  const names = [...variables].sort()
  const columns = [...names,...steps.keys()]
  const rows = Array.from({length:2**names.length},(_,i)=>{
    const values = new Map(names.map((name,j)=>[name,!(i & (1 << (names.length-j-1)))]))
    for (const [name,{op,left,right}] of steps) {
      values.set(name,operations[op](values.get(left),values.get(right)))
    }
    return columns.map(name=>values.get(name))
  })
  const index = columns.indexOf(first)
  const matches = rows.filter(row=>row[index]).length
  const mismatch = second ? rows.findIndex(row=>row[index]!==row[columns.indexOf(second)]) : null
  return {columns,rows,first,second,matches,mismatch,
    kind: matches===0 ? 'Contradiction' : matches===rows.length ? 'Tautology' : 'Contingency'}
}
