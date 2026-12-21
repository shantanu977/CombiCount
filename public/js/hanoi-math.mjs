// Rods A, B, C are indexed 0, 1, 2. Each stack runs from bottom to top.
export const maxDisks = 8;

export function minimum(n) {
    if (!Number.isInteger(n) || n < 0 || n > maxDisks) {
        throw new RangeError('Expected a disk count from 0 to ' + maxDisks);
    }
    return 2 ** n - 1;
}

export function initialBoard(n) {
    if (minimum(n) === 0) throw new RangeError('Choose at least one disk');
    return [Array.from({ length: n }, (_, i) => n - i), [], []];
}

export function move(board, from, to) {
    if (![0, 1, 2].includes(from) || ![0, 1, 2].includes(to) || from === to) return null;
    const disk = board[from].at(-1);
    if (!disk || disk > board[to].at(-1)) return null;
    const next = board.map(stack => stack.slice());
    next[to].push(next[from].pop());
    return next;
}

export function solved(board) {
    return !board[0].length && !board[1].length && board[2].length > 0;
}

export function solution(n) {
    minimum(n); // Bound the exponential expansion before recursion.
    const steps = [];
    function transfer(disk, from, to, ancestors) {
        if (disk === 0) return;
        const spare = 3 - from - to;
        const calls = [...ancestors, { disk, from, to }];
        transfer(disk - 1, from, spare, calls);
        steps.push({ disk, from, to, calls });
        transfer(disk - 1, spare, to, calls);
    }
    transfer(n, 0, 2, []);
    return steps;
}

// Works even after a detour. Before moving the largest misplaced disk,
// all smaller disks must be on the one rod that is neither source nor target.
export function hint(board) {
    let target = 2;
    let pending = null;
    for (let disk = board.flat().length; disk > 0; disk--) {
        const from = board.findIndex(stack => stack.includes(disk));
        if (from === target) continue;
        pending = { disk, from, to: target };
        target = 3 - from - target;
    }
    return pending;
}
