export function natural(raw, max = 10n ** 30n - 1n) {
  const value = String(raw).trim()
  if (!/^\d{1,30}$/.test(value) || BigInt(value) > max)
    throw new Error('Use whole numbers from 0 to ' + max + '.')
  return BigInt(value)
}

export function factorial(n) {
  natural(n, 1000n)
  let result = 1n
  for (let i = 2n; i <= n; i++) result *= i
  return result
}

export function arrangements(n, r, ordered) {
  const numerator = factorial(n)
  const selected = factorial(r)
  if (r > n) throw new Error('Choose at most n objects (r ≤ n).')
  const denominator = factorial(n - r) * (ordered ? 1n : selected)
  return { numerator, denominator, value: numerator / denominator }
}

export function choose(n, r) {
  return arrangements(n, r, false).value
}

export function triangle(rows) {
  if (!Number.isInteger(rows) || rows < 1 || rows > 30) throw new Error('Enter 1 to 30 rows.')
  const result = [[1n]]
  while (result.length < rows) {
    const prev = result.at(-1)
    result.push([1n, ...prev.slice(1).map((x, i) => x + prev[i]), 1n])
  }
  return result
}

export function balance(objects, boxes) {
  const n = natural(objects), k = natural(boxes)
  if (!k) throw new Error('Use at least one box.')
  return { minimum: (n + k - 1n) / k, base: n / k, extra: n % k }
}

export function venn(values) {
  if (values.length !== 7) throw new Error('Enter all seven counts.')
  const [a,b,c,ab,bc,ac,t] = values.map(x => natural(x))
  const regions = [a-ab-ac+t, b-ab-bc+t, c-ac-bc+t, ab-t, bc-t, ac-t, t]
  // Every atom must have non-negative size. This condition is also sufficient.
  if (regions.some(x => x < 0n)) throw new Error('Impossible overlap. Each pair includes the triple, and all regions must fit inside their sets.')
  return { regions, union: a+b+c-ab-bc-ac+t }
}
