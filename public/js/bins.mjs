import { distribution, arrangements, displayLimit } from './bins-math.mjs';

const byId = id => document.getElementById(id);
const form = byId('bin-settings');
const board = byId('board');
let problem, groups, examples;
let selected = null;
let dragging = null;

function status(message) {
    const remaining = groups[0].length;
    const empty = groups.slice(1).filter(group => !group.length).length;
    const valid = remaining === 0 && (!problem.required || empty === 0);
    const output = byId('bin-status');
    output.classList.toggle('success', valid);
    output.textContent = message || (valid ? 'Valid distribution.'
        : !problem.count ? 'No valid distribution. Add more balls or allow empty boxes.'
        : remaining ? `Balls left to place — ${remaining}.`
        : `Empty boxes remaining — ${empty}. Move a ball into each one.`);
}

function render() {
    selected = dragging = null;
    const [tray, ...boxes] = groups.map((balls, i) => {
        const label = !i ? 'Tray' : problem.labelled ? `Box ${i}` : 'Box';
        const position = i && !problem.labelled ? ` at position ${i}` : '';
        return `<div class="bin" data-target="${i}">
            <button class="destination" aria-label="${label}${position}, ${balls.length} balls">
                ${label} · ${balls.length}
            </button>
            ${balls.map(id => {
                const number = problem.distinct ? id : '';
                return `<button draggable="true" class="ball" data-ball="${id}" aria-pressed="false"
                    aria-label="Ball ${number} in ${label}${position}">${number}</button>`;
            }).join('')}
        </div>`;
    });
    board.innerHTML = tray + `<div id="box-row">${boxes.join('')}</div>`;
    status();
}

function move(id, destination) {
    const source = groups.find(group => group.includes(id));
    if (!source) return;
    source.splice(source.indexOf(id), 1);
    groups[destination].push(id);
    groups[destination].sort((a, b) => a - b);
    render();
    board.querySelector(`[data-target="${destination}"] button`).focus({ preventScroll: true });
}

board.addEventListener('click', event => {
    const ball = event.target.closest('.ball');
    const bin = event.target.closest('.bin');
    if (ball) {
        selected = selected === Number(ball.dataset.ball) ? null : Number(ball.dataset.ball);
        board.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
        ball.setAttribute('aria-pressed', String(selected !== null));
        status(selected && 'Choose a box or the tray. Select the same ball again to cancel.');
    } else if (bin && selected) {
        move(selected, Number(bin.dataset.target));
    } else if (bin) status('Select a ball first.');
});

board.addEventListener('dragstart', event => {
    if (!event.target.matches('.ball')) return;
    dragging = Number(event.target.dataset.ball);
    event.dataTransfer.setData('text/plain', String(dragging));
    event.dataTransfer.effectAllowed = 'move';
});
board.addEventListener('dragover', event => {
    if (dragging && event.target.closest('.bin')) event.preventDefault();
});
board.addEventListener('drop', event => {
    event.preventDefault();
    const bin = event.target.closest('.bin');
    if (dragging && bin) move(dragging, Number(bin.dataset.target));
});
board.addEventListener('dragend', () => { dragging = null; });

function showExamples() {
    examples = arrangements(problem);
    byId('list').hidden = !problem.count;
    byId('list-help').textContent = examples.length
        ? `Select an arrangement to load it. Each ${problem.distinct ? 'group lists the balls' : 'number gives the count'} in one box.`
        : `Choose a case with at most ${displayLimit} arrangements to see the full list.`;
    byId('arrangements').replaceChildren(...examples.map(groups => {
        const button = document.createElement('button');
        button.className = 'secondary';
        button.textContent = groups.map(group => problem.distinct
            ? `{${group.join(', ')}}` : group.length).join(' | ');
        button.addEventListener('click', () => {
            load(groups);
            board.scrollIntoView({ block: 'nearest' });
        });
        return button;
    }));
}

function load(example) {
    groups = [[], ...example.map(group => group.slice())];
    render();
}

function setup() {
    const data = Object.fromEntries(new FormData(form));
    byId('bins-error').textContent = '';
    try {
        problem = distribution({
            balls: data.balls, boxes: data.boxes, distinct: data.objects === 'distinct',
            labelled: data.containers === 'labelled', required: data.empty === 'required'
        });
    } catch (error) {
        if (!(error instanceof RangeError)) throw error;
        byId('bins-error').textContent = error.message;
        byId('simulation').hidden = true;
        byId('regenerate').disabled = true;
        return;
    }
    byId('simulation').hidden = false;
    byId('regenerate').disabled = !problem.count;
    byId('total').textContent = `Valid distributions — ${problem.count}`;
    byId('bin-steps').replaceChildren(...problem.steps.map(step => {
        const li = document.createElement('li');
        li.textContent = step;
        return li;
    }));
    groups = Array.from({ length: problem.k + 1 }, () => []);
    groups[0] = Array.from({ length: problem.n }, (_, i) => i + 1);
    render();
    showExamples();
}

byId('regenerate').addEventListener('click', () => {
    const { k, n, required } = problem;
    const random = limit => Math.floor(Math.random() * limit);
    const balls = Array.from({ length: n }, (_, i) => i + 1);
    const example = Array.from({ length: k }, () => []);
    // Seed each required box before assigning the remaining balls.
    if (required) {
        for (const box of example) box.push(...balls.splice(random(balls.length), 1));
    }
    for (const id of balls) example[random(k)].push(id);
    load(example);
});
form.addEventListener('input', setup);
form.addEventListener('submit', event => event.preventDefault());
form.querySelector('[type="reset"]').addEventListener('click', event => {
    event.preventDefault();
    form.reset();
    byId('list').open = false;
    setup();
});
setup();
