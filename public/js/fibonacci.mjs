import { compare, puzzle, ratio, readIndex, sequence, spiral, squareLimit, treeLimit } from './fibonacci-math.mjs';

const el = id => document.getElementById('fib-' + id);
let values, challenge;
const svg = (bounds, label, content) =>
    `<svg viewBox="${bounds}" role="img" aria-label="${label}">${content}</svg>`;

function drawFigures(n) {
    const last = Math.min(n, squareLimit);
    const caption = `F(0) to F(${last}) by index`;
    el('chart-label').textContent = caption;
    const gap = 300 / (last + 1);
    const bars = values.slice(0, last + 1).map((value, i) => {
        const x = (i + .5) * gap;
        const height = 134 * Number(value) / (Number(values[last]) || 1);
        return `<rect x="${x - gap * .35}" y="${160 - height}" width="${gap * .7}" height="${height}" fill="#3b82f6" rx="2"/>
            <text x="${x}" y="${154 - height}" fill="#f1f5f9">${value}</text>
            <text x="${x}" y="178" fill="#94a3b8">${i}</text>`;
    }).join('');
    el('bars').innerHTML = svg('0 0 300 186', caption, `<path d="M0 160H300" stroke="#64748b"/>
        <g font-size="11" text-anchor="middle">${bars}</g>`);
    el('spiral-label').textContent = last ? `Square sides F(1) to F(${last})` : 'The first square starts at F(1).';
    el('spiral').replaceChildren();
    if (!last) return;
    const { tiles, left, top, width, height } = spiral(last);
    const scale = Math.max(width, height);
    const pad = scale / 70;
    let path = 'M0 1';
    const squares = tiles.map(({ x, y, size, endX, endY }) => {
        path += ` A${size} ${size} 0 0 1 ${endX} ${endY}`;
        const title = size > .12 * scale ?
            `<text x="${x + size / 2}" y="${y + size / 2}" text-anchor="middle"
             dominant-baseline="middle" font-size="${scale * .052}" fill="#e2e8f0">${size}</text>` : '';
        return `<rect x="${x}" y="${y}" width="${size}" height="${size}"
            fill="#1e293b" stroke="#64748b" stroke-width="${scale * .003}"/>${title}`;
    }).join('');
    el('spiral').innerHTML = svg(`${left - pad} ${top - pad} ${width + 2 * pad} ${height + 2 * pad}`,
        el('spiral-label').textContent,
        `${squares}<path d="${path}" fill="none" stroke="#60a5fa" stroke-width="${scale * .009}"/>`);
}

function renderTree() {
    const n = Number(el('root').value);
    function branch(i) {
        const label = `F(${i}) = ${values[i]}`;
        if (i < 2) return `<div>${label} · base case</div>`;
        return `<details ${i === n ? 'open' : ''}><summary>${label}</summary>
            <div>${branch(i - 1)}${branch(i - 2)}</div></details>`;
    }
    el('tree').innerHTML = `<div>${branch(n)}</div>`;
    el('tree').scrollTop = 0;
    el('expand').disabled = el('collapse').disabled = n < 2;
    const { recursive, memoized, iterative } = compare(n);
    el('comparison').textContent = `Work needed for F(${n})`;
    el('methods').innerHTML = [
        ['Recursive', recursive, 'Exponential'],
        ['Memoized', memoized, 'Linear'],
        ['Iterative', iterative, 'Linear']
    ].map(([name, method, cost]) => `<tr><th scope="row">${name}</th><td>${method.value}</td>
        <td>${method.calls ?? '—'}</td><td>${method.additions}</td><td>${cost}</td></tr>`).join('');
}

function generate() {
    let n;
    try {
        n = readIndex(el('index').value);
    } catch (error) {
        el('error').textContent = error.message;
        el('output').hidden = el('explore').hidden = true;
        return;
    }
    el('error').textContent = '';
    el('output').hidden = el('explore').hidden = false;
    values = sequence(n);
    el('result').textContent = `F(${n}) = ${values[n]}`;
    el('rows').innerHTML = values.map((value, i) => `<tr><th scope="row">${i}</th><td>${value}</td>
        <td>${i < 2 ? 'Initial value' : `${values[i - 1]} + ${values[i - 2]}`}</td>
        <td>${i === 0 ? '—' : ratio(value, values[i - 1])}</td></tr>`).join('');
    el('list').scrollTop = el('list').scrollLeft = 0;
    drawFigures(n);
    const root = Math.min(n, treeLimit);
    el('root').replaceChildren(...Array.from({ length: root + 1 }, (_, i) => new Option(`F(${i})`, i)));
    el('root').value = String(root);
    renderTree();
}

function newPuzzle() {
    const choices = Array.from({ length: 23 }, (_, i) => i + 2).filter(n => n !== challenge?.index);
    const index = choices[Math.floor(Math.random() * choices.length)];
    challenge = { ...puzzle(index), index };
    el('puzzle').textContent = challenge.terms.join('  ·  ');
    el('guess').value = el('feedback').textContent = '';
}
el('form').onsubmit = event => { event.preventDefault(); generate(); };
el('root').onchange = renderTree;
for (const key of ['expand', 'collapse']) {
    el(key).onclick = () => {
        el('tree').querySelectorAll('details').forEach(node => { node.open = key === 'expand'; });
        el('tree').scrollTop = 0;
    };
}
el('new').onclick = newPuzzle;
el('hint').onclick = () => {
    el('feedback').className = '';
    el('feedback').textContent = challenge.hint;
};
el('quiz').onsubmit = event => {
    event.preventDefault();
    const answer = el('guess').value.trim();
    const valid = /^\d+$/.test(answer);
    const correct = valid && BigInt(answer) === challenge.answer;
    el('feedback').className = correct ? 'success' : 'error';
    const [a, b] = challenge.terms;
    el('feedback').textContent = !valid ? 'Enter a non-negative whole number.' : correct ?
        `Correct! ${a} + ${b} = ${challenge.answer}.` : `Try again. What is ${a} + ${b}?`;
};
function reset() {
    el('index').value = '10';
    generate();
    newPuzzle();
}
el('reset').onclick = reset;
reset();
