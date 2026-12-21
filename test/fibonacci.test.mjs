import test from 'node:test';
import assert from 'node:assert/strict';
import { sequence, compare, ratio, spiral, puzzle } from '../public/js/fibonacci-math.mjs';

test('Fibonacci initial terms, precision and recurrence', () => {
    assert.deepEqual(sequence(0), [0n]);
    assert.deepEqual(sequence(7), [0n,1n,1n,2n,3n,5n,8n,13n]);
    const s = sequence('1000');
    assert.equal(s[100], 354224848179261915075n);
    assert.equal(String(s[1000]).length, 209);
    assert.equal(ratio(1n, 0n), 'Undefined');
    assert.equal(ratio(5n, 3n), '1.666667');
    assert.equal(ratio(s[1000], s[999]), '1.618034');
    for (let i = 2; i < s.length; i++) assert.equal(s[i], s[i-1] + s[i-2]);
});

test('Fibonacci invalid input and bounded work', () => {
    for (const value of [null, '', ' ', '1e2', '2.5', -1, 1001, '9'.repeat(1000)]) {
        assert.throws(() => sequence(value), RangeError);
    }
    assert.throws(() => compare(9), RangeError);
    assert.throws(() => spiral(13), RangeError);
    assert.throws(() => puzzle(1), RangeError);
});

test('Recursive work agrees with memoization, iteration and expected call counts', () => {
    for (let i = 0; i <= 8; i++) {
        const { recursive, memoized, iterative } = compare(i);
        assert.equal(recursive.value, iterative.value);
        assert.equal(memoized.value, iterative.value);
        assert.equal(recursive.calls, 2 * Number(sequence(i + 1).at(-1)) - 1);
        assert.equal(memoized.additions, Math.max(i - 1, 0));
    }
});

test('Fibonacci spiral squares tile the bounding rectangle and support continuous quarter arcs', () => {
    for (let n = 1; n <= 12; n++) {
        const { tiles, width, height, left, top } = spiral(n);
        const sizes = sequence(n).slice(1).map(Number);
        assert.deepEqual(tiles.map(t => t.size), sizes);
        assert.equal(sizes.reduce((sum, x) => sum + x*x, 0), width * height);
        let x = 0, y = 1;
        for (const [i, tile] of tiles.entries()) {
            const { size, endX, endY } = tile;
            assert.ok(tile.x >= left && tile.y >= top);
            assert.ok(tile.x + size <= left + width && tile.y + size <= top + height);
            assert.equal(Math.abs(endX - x), size);
            assert.equal(Math.abs(endY - y), size);
            assert.equal(Math.min(x, endX), tile.x);
            assert.equal(Math.min(y, endY), tile.y);
            for (const prev of tiles.slice(0, i)) {
                assert.ok(prev.x >= tile.x + size || prev.y >= tile.y + size ||
                    prev.x + prev.size <= tile.x || prev.y + prev.size <= tile.y);
            }
            x = endX;
            y = endY;
        }
    }
});

test('Every puzzle is solvable from its two preceding terms', () => {
    for (let n = 2; n <= 24; n++) {
        const { terms, answer } = puzzle(n);
        assert.equal(terms[2], '?');
        assert.equal(answer, BigInt(terms[0]) + BigInt(terms[1]));
        assert.equal(answer + BigInt(terms[1]), BigInt(terms[3]));
    }
});
