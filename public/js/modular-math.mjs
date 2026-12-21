export function integer(raw) {
  const s = String(raw).trim()
  if (!/^[+-]?\d{1,50}$/.test(s)) throw new Error('Enter a signed or unsigned whole number with up to 50 digits.')
  return BigInt(s)
}

// JavaScript % returns a signed remainder. Normalize to [0, m).
export const residue = (x,m) => (x % m + m) % m

export function calculate(first, op, second, modulus) {
  const a = integer(first), b = integer(second), m = integer(modulus)
  if (m < 2n || m > 24n) throw new Error('Use a modulus from 2 to 24.')
  if (!['+','−','×'].includes(op)) throw new Error('Unknown operation.')
  const start = op === '×' ? 0n : residue(a,m)
  const delta = op === '+' ? b : op === '−' ? -b : a*b
  const value = op === '×' ? delta : a+delta
  const result = residue(value,m)
  return {a,b,m,op,value,result,start,delta,turns:delta/m,steps:delta%m,quotient:(value-result)/m}
}

export function transform(text,shift,decrypt=false) {
  const distance = residue(integer(shift)*(decrypt ? -1n : 1n),26n)
  return text.replace(/[A-Za-z]/g,letter=>{
    const code = letter.charCodeAt(0)
    const base = code < 97 ? 65 : 97
    return String.fromCharCode(base + (code-base+Number(distance))%26)
  })
}

export function challenge(level, random=Math.random) {
  const pick = max=>Math.floor(random()*max)
  const m = level === 0 ? 12 : 5+pick(level===1 ? 10 : 20)
  const operand = () => level===0 ? pick(m) : pick(6*m+1)-3*m
  return calculate(operand(),['+','−','×'][pick(level+1)],operand(),m)
}
