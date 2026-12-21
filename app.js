const express = require('express')
const path = require('node:path')
const fs = require('node:fs')
const app = express()

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))
app.use(express.static(path.join(__dirname, 'public')))

const units = ['Logic and Proofs', 'Basic Counting', 'Advanced Combinatorial Techniques',
  'Recurrence Relations', 'Modular Arithmetic', 'Graph Theory']
const catalog = [
  ['permutation', 2, 'Permutation & Combination', 'Compare ordered arrangements with unordered selections.', 'blue'],
  ['pascal', 2, "Pascal’s Triangle", 'Build binomial coefficients by adding adjacent entries.', 'purple'],
  ['pigeonhole', 2, 'Pigeonhole Principle', 'Find the guaranteed occupancy of the busiest box.', 'green'],
  ['inclusion', 3, 'Inclusion-Exclusion Principle', 'Count a union by correcting for overlaps in three sets.', 'orange'],
  ['truth', 1, 'Truth Table Generator', 'Evaluate a proposition for every assignment and compare two formulas.', 'blue'],
  ['bins', 2, 'Balls and Bins', 'Distribute objects among boxes and see which arrangements count as different.', 'orange'],
  ['derangement', 3, 'Derangement Game', 'Return every bag to a different student so nobody gets their own.', 'purple'],
  ['hanoi', 4, 'Tower of Hanoi', 'Watch a recursive solution or move the tower yourself.', 'blue'],
  ['fibonacci', 4, 'Fibonacci Series', 'Explore how two starting values produce a sequence, a spiral and a recursion tree.', 'green'],
  ['modular', 5, 'Modular Arithmetic', 'Follow residues around a clock, practise arithmetic and shift letters.', 'orange'],
  ['coloring', 6, 'Graph Coloring Game', 'Color adjacent vertices differently using as few colors as possible.', 'purple'],
]
const modules = catalog.map(([slug, unit, title, description, color]) => {
  const legacy = fs.existsSync(path.join(app.get('views'), slug + '.ejs'))
  const css = fs.existsSync(path.join(__dirname, 'public', slug + '.css'))
  return { slug, unit, title, description, color, legacy, css }
}).filter(m => m.legacy || fs.existsSync(path.join(app.get('views'), 'modules', m.slug + '.ejs')))
  .sort((a,b) => a.unit - b.unit)

app.get("/favicon.ico", (req,res) => res.sendStatus(204))
app.locals.modules = modules
app.locals.units = units
app.get('/', (req,res) => res.render('index'))
for (const topic of modules) {
  app.get('/' + topic.slug, (req,res) => res.render(topic.legacy ? topic.slug : 'module', {topic}))
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000)
  app.listen(port, () => console.log('CombiCount running at http://localhost:' + port))
}
module.exports = app
