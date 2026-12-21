import test from 'node:test';
import assert from 'node:assert/strict';
import { arrangements, distribution, displayLimit } from '../public/js/bins-math.mjs';

test('distribution counts for 4 balls and 3 boxes in all eight cases', () => {
    for (const [distinct, labelled, all, nonempty] of [
        [true, true, 81n, 36n],
        [true, false, 14n, 6n],
        [false, true, 15n, 3n],
        [false, false, 4n, 1n]
    ]) {
        const settings = { balls: 4, boxes: 3, distinct, labelled };
        assert.equal(distribution({ ...settings, required: false }).count, all);
        assert.equal(distribution({ ...settings, required: true }).count, nonempty);
    }
});

test('small cases agree with exhaustive assignments, including zero balls', () => {
    for (let balls = 0; balls <= 6; balls++) {
        for (let boxes = 1; boxes <= 4; boxes++) {
            for (let flags = 0; flags < 8; flags++) {
                const distinct = Boolean(flags & 1);
                const labelled = Boolean(flags & 2);
                const required = Boolean(flags & 4);
                const problem = distribution({ balls, boxes, distinct, labelled, required });
                const key = groups => {
                    const fields = groups.map(group => distinct ? group.join(',') : group.length);
                    return (labelled ? fields : fields.sort()).join('|');
                };
                const expected = new Set();
                for (let m = 0; m < boxes ** balls; m++) {
                    const groups = Array.from({ length: boxes }, () => []);
                    for (let i = 0; i < balls; i++) groups[Math.floor(m / boxes ** i) % boxes].push(i + 1);
                    if (!required || groups.every(group => group.length)) expected.add(key(groups));
                }
                assert.equal(BigInt(expected.size), problem.count);
                const list = arrangements(problem);
                if (problem.count <= displayLimit) {
                    assert.equal(list.length, expected.size);
                    assert.deepEqual(new Set(list.map(key)), expected);
                } else assert.deepEqual(list, []);
            }
        }
    }
});

test('input validation and exact arithmetic at the simulator limits', () => {
    const settings = { balls: '30', boxes: '8', distinct: true, labelled: true, required: false };
    const result = distribution(settings);
    assert.equal(result.count, 8n ** 30n);
    assert.deepEqual(arrangements(result), []);
    for (const value of ['', ' ', '1.1', '3e0', -1, 31, 1e18, null]) {
        assert.throws(() => distribution({ ...settings, balls: value }), RangeError);
        assert.throws(() => distribution({ ...settings, boxes: value }), RangeError);
    }
    for (const boxes of [0, 9]) assert.throws(() => distribution({ ...settings, boxes }), RangeError);
});
