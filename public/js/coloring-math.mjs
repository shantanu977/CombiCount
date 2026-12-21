function cycle(size) {
    return Array.from({length: size}, (_, i) => [i, (i + 1) % size]);
}

function wheel(size) {
    return [...cycle(size), ...Array.from({length: size}, (_, i) => [i, size])];
}

export const exams = ['Calculus', 'Physics', 'Programming', 'Electronics', 'Mechanics', 'Design'];
export const puzzles = [
    { level: 'Easy', name: 'Square', size: 4, edges: cycle(4) },
    { level: 'Easy', name: 'Hexagon', size: 6, edges: cycle(6) },
    { level: 'Medium', name: 'Pentagon', size: 5, edges: cycle(5) },
    { level: 'Medium', name: 'Exam timetable', size: 6, exams,
        edges: [...cycle(6), [0, 2], [0, 3], [3, 5]] },
    { level: 'Hard', name: 'Wheel with five spokes', size: 6, hub: true, edges: wheel(5) },
    { level: 'Hard', name: 'Wheel with seven spokes', size: 8, hub: true, edges: wheel(7) }
];

export function neighbors(graph, vertex) {
    return graph.edges.filter(([a,b]) => a === vertex || b === vertex)
        .map(([a,b]) => a === vertex ? b : a);
}

export function inspect(graph, colors) {
    if (colors.length !== graph.size || colors.some(c => !Number.isInteger(c) || c < 0 || c > 5)) {
        throw new RangeError('Invalid vertex colors');
    }
    const conflicts = graph.edges.filter(([a,b]) => colors[a] && colors[a] === colors[b]);
    return {
        used: new Set(colors.filter(Boolean)).size,
        conflicts,
        complete: !colors.includes(0) && conflicts.length === 0
    };
}

// Try every legal choice from 1 through k. Exhausting a search proves that
// k colors cannot suffice. No time limit or greedy assumption enters the result.
function findColoring(graph, k, existing) {
    const colors = Array(graph.size).fill(0);
    const adjacent = colors.map((_, i) => neighbors(graph, i));
    let best = null, bestChanges = Infinity;
    function visit(i, changes) {
        if (changes >= bestChanges) return;
        if (i === graph.size) {
            best = colors.slice();
            bestChanges = changes;
            return;
        }
        for (let color = 1; color <= k; color++) {
            if (adjacent[i].some(j => colors[j] === color)) continue;
            colors[i] = color;
            visit(i + 1, changes + (existing?.[i] && color !== existing[i] ? 1 : 0));
            colors[i] = 0;
            if (bestChanges === 0) return;
        }
    }
    visit(0, 0);
    return best;
}

export function minimum(graph) {
    for (let k = 1; k <= graph.size; k++) {
        const colors = findColoring(graph, k);
        if (colors) return { k, colors };
    }
    throw new Error('No coloring exists');
}

// Keep the student's palette labels, even in practice mode. Relabel each
// candidate k-color subset as 1..k and map the best result back afterwards.
export function hint(graph, colors, k) {
    inspect(graph, colors);
    const labels = [...new Set(colors.filter(Boolean))];
    for (let i = 1; labels.length < k; i++) {
        if (!labels.includes(i)) labels.push(i);
    }
    let target = null, changes = Infinity;
    for (let mask = 1; mask < 1 << labels.length; mask++) {
        const subset = labels.filter((_, i) => mask & (1 << i));
        if (subset.length !== k) continue;
        const ranked = colors.map(c => c ? subset.indexOf(c) + 1 || -1 : 0);
        const solution = findColoring(graph, k, ranked);
        const candidate = solution.map(c => subset[c - 1]);
        const edits = colors.filter((c, i) => c && c !== candidate[i]).length;
        if (edits < changes) {
            target = candidate;
            changes = edits;
        }
    }
    const vertex = changes ? colors.findIndex((c, i) => c && c !== target[i]) : colors.indexOf(0);
    return vertex === -1 ? null : { vertex, color: target[vertex] };
}
