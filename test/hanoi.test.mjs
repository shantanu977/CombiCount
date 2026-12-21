import test from 'node:test'
import assert from 'node:assert/strict'
import { initialBoard, minimum, move, solved, solution, hint } from '../public/js/hanoi-math.mjs'

test('Hanoi rejects invalid counts and illegal moves', () => {
    for (const invalid of ['', null, NaN, -1, 1.1, 9, 10 ** 10]) {
        assert.throws(() => initialBoard(invalid), RangeError)
        assert.throws(() => solution(invalid), RangeError)
    }
    assert.throws(() => initialBoard(0), RangeError)
    assert.deepEqual(solution(0), [])
    assert.equal(minimum(0), 0)
    const board = initialBoard(3)
    for (const pair of [[-1,0], [2,0], [0,3], [0,0], [0,1.3]]) {
        assert.equal(move(board, ...pair), null)
    }
    const next = move(board, 0, 1)
    assert.equal(move(next, 0, 1), null)
    assert.deepEqual(next, [[3,2], [1], []])
    assert.deepEqual(board, [[3,2,1], [], []])
})

test('Hanoi recursion gives exactly the minimum, with a legal call trace', () => {
    for (let n = 1; n <= 8; n++) {
        const plan = solution(n)
        assert.equal(plan.length, [1,3,7,15,31,63,127,255][n-1])
        assert.equal(plan.length, 2 * minimum(n-1) + 1)
        let board = initialBoard(n)
        for (const { disk, from, to, calls } of plan) {
            assert.deepEqual(calls.at(-1), { disk, from, to })
            assert.equal(calls.length, n - disk + 1)
            assert.equal(board[from].at(-1), disk)
            assert.equal(solved(board), false)
            board = move(board, from, to)
        }
        assert.ok(solved(board))
    }
})

// Check every state by computing shortest distances outward from the goal.
// No recursive assumptions about hints are needed to know the optimal distance.
test('Hanoi hints shorten a shortest path from every legal position', () => {
    const key = board => board.map(rod => rod.join('')).join('|')
    for (let n = 1; n <= 8; n++) {
        const goal = initialBoard(n).reverse()
        const distances = new Map([[key(goal), 0]])
        const queue = [goal]
        for (const current of queue) {
            const distance = distances.get(key(current))
            const action = hint(current)
            if (!distance) assert.equal(action, null)
            else {
                const { from, to, disk } = action
                assert.equal(current[from].at(-1), disk)
                assert.equal(distances.get(key(move(current, from, to))), distance - 1)
            }
            for (let from = 0; from < 3; from++) {
                for (let to = 0; to < 3; to++) {
                    const next = move(current, from, to)
                    if (!next || distances.has(key(next))) continue
                    distances.set(key(next), distance + 1)
                    queue.push(next)
                }
            }
        }
        assert.equal(distances.size, 3 ** n)
        assert.equal(distances.get(key(initialBoard(n))), minimum(n))
    }
})
