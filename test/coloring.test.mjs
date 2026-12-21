import test from 'node:test';
import assert from 'node:assert/strict';
import { puzzles, inspect, minimum, neighbors, hint } from '../public/js/coloring-math.mjs';

test('Coloring input and conflict validation', () => {
    const square = puzzles[0];
    for (const colors of [[], [1,2], [1,6,1,2], [1,-1,1,2], [1,1.5,1,2], ['1',2,1,2]]) {
        assert.throws(() => inspect(square, colors), RangeError);
    }
    assert.deepEqual(inspect(square, [0,0,0,0]), { used:0, conflicts:[], complete:false });
    assert.deepEqual(inspect(square, [1,1,2,2]), { used:2, conflicts:[[0,1],[2,3]], complete:false });
    assert.deepEqual(inspect(square, [1,2,3,2]), { used:3, conflicts:[], complete:true });
});

test('Known chromatic numbers and exhaustive independent lower bounds', () => {
    const expected = [2, 2, 3, 3, 4, 4];
    assert.equal(puzzles.length, expected.length);
    puzzles.forEach((graph, i) => {
        const optimum = minimum(graph);
        assert.equal(optimum.k, expected[i]);
        assert.equal(inspect(graph, optimum.colors).complete, true);
        assert.equal(new Set(optimum.colors).size, optimum.k);
        const base = optimum.k - 1;
        // Every integer in this range encodes one assignment of k-1 colors.
        for (let code = 0; code < base ** graph.size; code++) {
            const at = j => Math.floor(code / base ** j) % base;
            assert.ok(graph.edges.some(([a,b]) => at(a) === at(b)));
        }
        for (const [a,b] of graph.edges) {
            assert.ok(neighbors(graph, a).includes(b) && neighbors(graph, b).includes(a));
            assert.ok(a !== b && a >= 0 && b >= 0 && a < graph.size && b < graph.size);
        }
    });
});

test('Following hints from partial, conflicting and non-minimal positions always reaches an optimum', () => {
    for (const graph of puzzles) {
        const { k } = minimum(graph);
        for (const start of [() => 0, () => 4, (_, i) => i % 5 + 1, (_, i) => i % 2 ? 5 : 0]) {
            const colors = Array.from({length: graph.size}, start);
            for (let step = 0; step <= graph.size; step++) {
                const advice = hint(graph, colors, k);
                if (!advice) break;
                assert.notEqual(colors[advice.vertex], advice.color);
                colors[advice.vertex] = advice.color;
            }
            assert.deepEqual(inspect(graph, colors), { complete:true, conflicts:[], used:k });
            assert.equal(hint(graph, colors, k), null);
        }
    }
});
