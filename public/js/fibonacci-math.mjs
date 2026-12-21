export const maxIndex = 1000;
export const treeLimit = 8;
export const squareLimit = 12;

export function readIndex(input) {
    const value = String(input).trim();
    if (!/^\d+$/.test(value) || Number(value) > maxIndex) {
        throw new RangeError(`Use a whole index from 0 to ${maxIndex}.`);
    }
    return Number(value);
}

// The full table uses iteration. Only the small comparison tree uses recursion.
export function sequence(input) {
    const n = readIndex(input);
    const values = [0n];
    if (n > 0) values.push(1n);
    for (let i = 2; i <= n; i++) values.push(values[i - 2] + values[i - 1]);
    return values;
}

// Six decimal places, rounded with integers even when F(n) exceeds Number precision.
export function ratio(current, previous) {
    if (previous === 0n) return 'Undefined';
    const scaled = (current * 1000000n + previous / 2n) / previous;
    return `${scaled / 1000000n}.${String(scaled % 1000000n).padStart(6, '0')}`;
}

export function compare(input) {
    const root = readIndex(input);
    if (root > treeLimit) throw new RangeError('Tree too large');
    function run(cache) {
        let calls = 0, additions = 0;
        function visit(n) {
            calls++;
            if (n < 2) return BigInt(n);
            if (cache?.has(n)) return cache.get(n);
            const value = visit(n - 1) + visit(n - 2);
            additions++;
            cache?.set(n, value);
            return value;
        }
        const value = visit(root);
        return { value, calls, additions };
    }
    return {
        recursive: run(),
        memoized: run(new Map()),
        iterative: { value: sequence(root).at(-1), additions: Math.max(0, root - 1) }
    };
}

// In screen coordinates y increases downwards. Attach squares right, down,
// left, up. Each quarter circle starts at the previous arc's endpoint.
export function spiral(input) {
    const n = readIndex(input);
    if (n > squareLimit) throw new RangeError('Too many squares');
    const tiles = [];
    let left = 0, top = 0, right = 0, bottom = 1;
    for (const [index, value] of sequence(n).slice(1).entries()) {
        const size = Number(value);
        let x, y, endX, endY;
        switch (index % 4) {
            case 0:
                x = left;
                y = top;
                right = endX = x + size;
                endY = y;
                break;
            case 1:
                x = right;
                y = top;
                right = endX = x + size;
                endY = bottom;
                break;
            case 2:
                x = endX = left;
                y = bottom;
                bottom = endY = y + size;
                break;
            case 3:
                x = left = endX = left - size;
                y = endY = top;
                break;
        }
        tiles.push({ x, y, size, endX, endY });
        if (index % 4 === 3 && index + 1 < n) top -= right - left;
    }
    return { tiles, left, top, width: right - left, height: bottom - top };
}

export function puzzle(index) {
    const n = readIndex(index);
    if (n < 2 || n > 24) throw new RangeError('Puzzle index out of range');
    const numbers = sequence(n + 2).slice(-5);
    return {
        terms: numbers.map((x, i) => i === 2 ? '?' : String(x)),
        answer: numbers[2],
        hint: `Add F(${n - 2}) and F(${n - 1}), the two numbers before the gap.`
    };
}
