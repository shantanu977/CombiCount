import { BagGame, derangements } from './derangement-math.mjs';
import { choose, factorial } from './counting.mjs';
import { timer } from './timer.mjs';

const byId = id => document.getElementById(id);
const level = byId('bag-level');
const board = byId('students');
const clock = timer(byId('bag-time'));
let game, selected;

function render(message) {
    if (game.complete) clock.stop();
    byId('bag-moves').textContent = game.moves;
    byId('bag-undo').disabled = !game.moves;
    byId('bag-hint').disabled = byId('bag-solve').disabled = game.complete;
    game.bags.forEach((bag, i) => {
        const button = board.children[i];
        const fixed = bag === i;
        const state = fixed ? 'Own bag' : 'Valid';
        button.disabled = game.complete;
        button.setAttribute('aria-pressed', String(i === selected));
        button.setAttribute('aria-label', `Student ${i + 1}, bag ${bag + 1}, ${state}`);
        button.innerHTML = `
            <svg aria-hidden="true"><use href="#student"/></svg>
            Student ${i + 1}
            <svg class="bag ${fixed ? 'invalid' : ''}" aria-hidden="true">
                <use href="#schoolbag"/>
                <text x="28" y="33" text-anchor="middle" fill="#0f172a">${bag + 1}</text>
            </svg>
            <span class="${fixed ? 'invalid' : 'valid'}">${state}</span>`;
    });
    const output = byId('bag-status');
    output.classList.toggle('success', game.complete);
    output.textContent = game.complete
        ? `${message || 'Solved!'} All ${game.bags.length} bags changed hands. Moves — ${game.moves}. Time — ${clock.text()}. Reset to play again.`
        : message || `Students with their own bag — ${game.fixed.length}.`;
}

function reset() {
    const n = Number(level.value);
    clock.reset();
    game = new BagGame(n);
    selected = null;
    board.replaceChildren(...game.bags.map(() => document.createElement('button')));
    render();
    const count = derangements(n);
    byId('bag-count').textContent = `${count} possible derangements for ${n} students`;
    byId('bag-calculation').textContent =
        `D(${n}) = ${n - 1} × [D(${n - 1}) + D(${n - 2})] = ${n - 1} × [${derangements(n - 1)} + ${derangements(n - 2)}] = ${count}`;
    const terms = Array.from({ length: n + 1 }, (_, j) =>
        (j === 0 ? '' : j % 2 ? ' − ' : ' + ') + (choose(n, j) * factorial(n - j)));
    byId('bag-inclusion').textContent = `D(${n}) = ${terms.join('')} = ${count}`;
}

board.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || game.complete) return;
    const i = Array.from(board.children).indexOf(button);
    if (selected === null) {
        selected = i;
        render(`Student ${i + 1} selected. Choose a partner or select the same student to cancel.`);
        return;
    }
    if (game.swap(selected, i)) clock.start();
    selected = null;
    render();
});

byId('bag-undo').addEventListener('click', () => {
    if (!game.undo()) return;
    selected = null;
    clock.start();
    render();
});
byId('bag-hint').addEventListener('click', () => {
    const [a, b] = game.hint();
    selected = null;
    render(`Try swapping students ${a + 1} and ${b + 1}. This removes ${game.fixed.length === 1 ? 'the last fixed point' : 'two fixed points'}.`);
});
byId('bag-solve').addEventListener('click', () => {
    selected = null;
    game.solve();
    render('Automatic solution.');
});
byId('bag-reset').addEventListener('click', reset);
level.addEventListener('change', reset);
reset();
