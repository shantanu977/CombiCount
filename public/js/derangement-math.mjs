export function derangements(n) {
    if (!Number.isInteger(n) || n < 0 || n > 1000) {
        throw new RangeError('The number of objects must be an integer between 0 and 1000.');
    }
    let previous = 1n;
    let current = 0n;
    if (n === 0) return previous;
    for (let i = 2; i <= n; i++) {
        [previous, current] = [current, BigInt(i - 1) * (previous + current)];
    }
    return current;
}

export class BagGame {
    constructor(n) {
        if (![3, 5, 7].includes(n)) throw new RangeError('Choose a supported difficulty.');
        this.bags = Array.from({ length: n }, (_, i) => i);
        this.history = [];
    }

    get fixed() {
        return this.bags.filter((bag, student) => bag === student);
    }

    get complete() {
        return this.fixed.length === 0;
    }

    get moves() {
        return this.history.length;
    }

    hint() {
        const [first, second] = this.fixed;
        if (first === undefined) return null;
        // A lone fixed point can trade with anyone. Its own bag occurs nowhere else.
        return [first, second ?? (first + 1) % this.bags.length];
    }

    #exchange(a, b) {
        [this.bags[a], this.bags[b]] = [this.bags[b], this.bags[a]];
    }

    swap(a, b) {
        if (this.complete || a === b || ![a, b].every(i => Number.isInteger(i) && i >= 0 && i < this.bags.length)) {
            return false;
        }
        this.#exchange(a, b);
        this.history.push([a, b]);
        return true;
    }

    undo() {
        if (!this.moves) return false;
        this.#exchange(...this.history.pop());
        return true;
    }

    solve() {
        while (!this.complete) this.swap(...this.hint());
    }
}
