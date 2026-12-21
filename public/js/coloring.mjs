import { hint, inspect, minimum, neighbors, puzzles } from './coloring-math.mjs';
import { timer } from './timer.mjs';

const el = name => document.getElementById('cg-' + name);
const vertex = i => String.fromCharCode(65 + i);
const paints = ['Unpainted', 'Blue', 'Orange', 'Green', 'Purple', 'Pink'];
const swatches = ['', '#60a5fa', '#fdba74', '#4ade80', '#c084fc', '#f9a8d4'];
const clock = timer(el('time'));
const examGraph = puzzles.find(graph => graph.exams);
const examSolution = minimum(examGraph);
let graph, optimal, colors, history, selected, demonstration, step, pending;
let vertices, lines;

function initBoard() {
    const board = el('board');
    const svg = board.querySelector('svg');
    board.replaceChildren(svg);
    const ring = graph.size - (graph.hub ? 1 : 0);
    const points = colors.map((_, i) => {
        const angle = 2 * Math.PI * i / ring;
        return i === ring ? [50, 50] : [50 + 38 * Math.sin(angle), 50 - 38 * Math.cos(angle)];
    });
    lines = graph.edges.map(([a,b]) => {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        for (const [axis, j] of [['x', 0], ['y', 1]]) {
            line.setAttribute(axis + '1', points[a][j]);
            line.setAttribute(axis + '2', points[b][j]);
        }
        return line;
    });
    svg.replaceChildren(...lines);
    vertices = points.map(([x, y], i) => {
        const button = document.createElement('button');
        button.style.left = x + '%';
        button.style.top = y + '%';
        button.onclick = () => paint(i);
        board.append(button);
        return button;
    });
    const limit = el('goal').value === 'minimum' ? optimal.k : 5;
    el('palette').replaceChildren(...swatches.slice(1, limit + 1).map((color, i) => {
        const button = document.createElement('button');
        button.style.setProperty('--paint', color);
        button.textContent = i + 1;
        button.title = `${i + 1} · ${paints[i + 1]}`;
        button.setAttribute('aria-label', button.title);
        button.onclick = () => { selected = i + 1; render(); };
        return button;
    }));
}

function schedule() {
    const live = graph === examGraph;
    const slots = live ? colors : examSolution.colors;
    el('schedule-caption').textContent = live ? 'Your schedule updates as you paint. A dash means unscheduled.'
        : `One verified schedule uses ${examSolution.k} slots. Try assigning them yourself.`;
    el('schedule').innerHTML = examGraph.exams.map((name, i) => {
        const adjacent = neighbors(examGraph, i);
        const conflict = slots[i] && adjacent.some(j => slots[i] === slots[j]);
        return `<tr><th scope="row">${vertex(i)} · ${name}</th><td>${adjacent.map(vertex).join(', ')}</td>
            <td class="${conflict ? 'error' : ''}">${slots[i] || '—'}${conflict ? ' · conflict' : ''}</td></tr>`;
    }).join('');
    el('exams').hidden = live;
}

function render() {
    const { used, conflicts, complete } = inspect(graph, colors);
    const locked = complete || demonstration;
    const playing = pending !== undefined;
    vertices.forEach((button, i) => {
        const c = colors[i];
        const conflict = conflicts.some(edge => edge.includes(i));
        const adjacent = neighbors(graph, i).map(vertex).join(', ');
        const label = [vertex(i), graph.exams?.[i], paints[c], c, conflict && 'conflict',
            'Neighbors ' + adjacent].filter(Boolean).join(' · ');
        button.innerHTML = vertex(i) + (c ? `<small>${c}</small>` : '');
        button.title = label;
        button.setAttribute('aria-label', label);
        button.toggleAttribute('data-painted', Boolean(c));
        button.style.setProperty('--paint', swatches[c]);
        button.classList.toggle('clash', conflict);
        button.disabled = locked;
    });
    lines.forEach((line, i) => line.classList.toggle('clash', conflicts.includes(graph.edges[i])));
    Array.from(el('palette').children).forEach((button, i) => {
        button.setAttribute('aria-pressed', selected === i + 1);
        button.disabled = locked;
    });
    el('count').textContent = used;
    el('moves').textContent = history.length;
    el('min').textContent = optimal.k;
    el('undo').disabled = history.length === 0;
    el('hint').disabled = locked;
    el('next').disabled = playing || (demonstration && complete);
    el('playback').textContent = playing ? 'Pause' : demonstration && !complete ? 'Resume' : 'Play steps';
    el('reset').textContent = complete ? 'Play again' : 'Reset';
    const status = el('status');
    status.className = conflicts.length ? 'error' : complete ? 'success' : '';
    if (complete) {
        clock.stop();
        const summary = demonstration ? 'Solution complete.' :
            `Solved in ${history.length} moves and ${clock.text()}.`;
        const comparison = used === optimal.k ? 'Minimum reached.' : `${used - optimal.k} above the minimum.`;
        status.textContent = `${summary} ${used} colors used. ${comparison}`;
    } else if (demonstration) {
        status.textContent = `Step ${step} of ${graph.size}. Paint ${vertex(step - 1)} ${paints[colors[step - 1]]}. Its colored neighbors all differ from this choice.`;
    } else if (conflicts.length) {
        status.textContent = 'Conflicting edges · ' + conflicts.map(pair => pair.map(vertex).join('–')).join(', ');
    } else {
        status.textContent = `${paints[selected]} (${selected}) selected. ${colors.filter(Boolean).length} of ${graph.size} vertices colored.`;
    }
    schedule();
}

function paint(i) {
    if (demonstration || colors[i] === selected) return;
    clock.start();
    history.push({ index: i, previous: colors[i] });
    colors[i] = selected;
    el('hint-text').textContent = '';
    render();
}

function pause() {
    clearTimeout(pending);
    pending = undefined;
}

function reset() {
    pause();
    clock.reset();
    graph = puzzles[Number(el('puzzle').value)];
    optimal = minimum(graph);
    colors = Array(graph.size).fill(0);
    history = [];
    selected = 1;
    demonstration = false;
    el('hint-text').textContent = '';
    const lowerBound = graph.hub
        ? 'The odd outer cycle needs three colors. The center touches every outer vertex, so it needs a fourth.'
        : graph.exams ? 'A, B and C form a triangle. They must all have different slots.'
        : graph.size % 2 ? 'Alternating two colors on an odd cycle leaves the last and first vertices in conflict.'
        : 'Every edge requires two colors. On this even cycle you can alternate them all the way around.';
    el('proof').textContent = `For this puzzle χ(G) = ${optimal.k}. ${lowerBound}`;
    initBoard();
    render();
}

function loadLevel(chosen) {
    const options = puzzles.flatMap((puzzle, i) =>
        puzzle.level === el('level').value ? [new Option(puzzle.name, i)] : []);
    el('puzzle').replaceChildren(...options);
    if (chosen) el('puzzle').value = puzzles.indexOf(chosen);
    reset();
}

function advance(auto, finish = false) {
    pause();
    if (!demonstration || step === graph.size) {
        clock.reset();
        history = [];
        demonstration = true;
        colors.fill(0);
        step = 0;
        el('hint-text').textContent = '';
    }
    if (finish) {
        colors = optimal.colors.slice();
        step = graph.size;
    } else {
        colors[step] = optimal.colors[step];
        step++;
        if (auto && step < graph.size) pending = setTimeout(() => advance(true), 950);
    }
    render();
}

el('playback').onclick = () => {
    if (pending === undefined) advance(true);
    else { pause(); render(); }
};
el('next').onclick = () => advance(false);
el('solve').onclick = () => advance(false, true);
el('level').onchange = () => loadLevel();
el('puzzle').onchange = el('goal').onchange = el('reset').onclick = reset;
el('undo').onclick = () => {
    const { index, previous } = history.pop();
    colors[index] = previous;
    clock.start();
    el('hint-text').textContent = '';
    render();
};
el('hint').onclick = () => {
    const { vertex: i, color } = hint(graph, colors, optimal.k);
    el('hint-text').textContent = `${colors[i] ? 'Change' : 'Paint'} ${vertex(i)} to ${paints[color]} (${color}). This matches a minimum coloring with the fewest changes to your choices.`;
};
el('exams').onclick = () => {
    el('level').value = examGraph.level;
    loadLevel(examGraph);
    el('puzzle').focus();
    el('game').scrollIntoView();
};
loadLevel();
