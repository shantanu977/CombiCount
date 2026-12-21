import test from 'node:test';
import assert from 'node:assert/strict';
import { derangements, BagGame } from '../public/js/derangement-math.mjs';
import { choose, factorial } from '../public/js/counting.mjs';

test('derangement numbers match known values and inclusion-exclusion', () => {
    assert.deepEqual(Array.from({ length: 8 }, (_, i) => derangements(i)),
        [1n, 0n, 1n, 2n, 9n, 44n, 265n, 1854n]);
    for (const n of [3, 5, 7, 30, 100]) {
        let sum = 0n;
        for (let j = 0; j <= n; j++) sum += (-1n) ** BigInt(j) * choose(n, j) * factorial(n - j);
        assert.equal(derangements(n), sum);
    }
    assert.ok(derangements(1000) > 0n);
    for (const input of ['', 2.5, -1, 1001, NaN, null]) {
        assert.throws(() => derangements(input), RangeError);
        assert.throws(() => new BagGame(input), RangeError);
    }
});

test('legal swaps, fixed points, completion and undo', () => {
    const game = new BagGame(3);
    assert.equal(game.undo(), false);
    for (const index of [0, -1, null, 1.5, 3]) assert.equal(game.swap(0, index), false);
    assert.equal(game.moves, 0);
    assert.equal(game.swap(0, 1), true);
    assert.deepEqual(game.fixed, [2]);
    assert.equal(game.swap(...game.hint()), true);
    assert.equal(game.complete, true);
    assert.equal(game.hint(), null);
    assert.equal(game.swap(0, 1), false);
    assert.equal(game.moves, 2);
    game.undo();
    assert.deepEqual(game.bags, [1, 0, 2]);
    assert.equal(game.moves, 1);
});

test('solutions work after arbitrary trades and preserve every bag', () => {
    for (const n of [3, 5, 7]) {
        const game = new BagGame(n);
        const start = game.bags.slice();
        game.swap(0, n - 1);
        game.swap(1, n - 1);
        game.solve();
        assert.equal(game.complete, true);
        assert.deepEqual(game.bags.slice().sort(), start);
        while (game.moves) game.undo();
        assert.deepEqual(game.bags, start);
    }
});
