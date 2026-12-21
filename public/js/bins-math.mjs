import { choose, factorial } from './counting.mjs';

export const displayLimit = 60;

function size(value, minimum, maximum, label) {
    const number = Number(value);
    if (!/^\d+$/.test(String(value)) || number < minimum || number > maximum) {
        throw new RangeError(`Enter ${minimum} to ${maximum} ${label} as a whole number.`);
    }
    return number;
}

// Column j counts partitions into exactly j nonempty groups.
// The new ball either stands alone or joins an existing group.
// For identical balls, remove one ball from each group if none is a singleton.
function partitionTable(n, k, distinct) {
    const table = Array.from({ length: n + 1 }, () => Array(k + 1).fill(0n));
    table[0][0] = 1n;
    for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= Math.min(i, k); j++) {
            table[i][j] = table[i - 1][j - 1] + (distinct
                ? BigInt(j) * table[i - 1][j]
                : table[i - j][j]);
        }
    }
    return table;
}

export function distribution({ balls, boxes, distinct, labelled, required }) {
    const n = size(balls, 0, 30, 'balls');
    const k = size(boxes, 1, 8, 'boxes');
    const problem = { n, k, distinct, labelled, required };
    function result(count, ...steps) {
        return { ...problem, count, steps };
    }
    if (required && n < k) {
        return result(0n, `Each box needs a ball. With ${n} balls for ${k} boxes, at least ${k - n} boxes must stay empty.`);
    }
    if (n === 0) return result(1n, 'There is one way to leave every box empty.');
    if (labelled && !distinct) {
        const remaining = required ? n - k : n;
        const slots = remaining + k - 1;
        const count = choose(slots, k - 1);
        return result(count,
            required ? `Give each box one ball first. This leaves ${n} − ${k} = ${remaining}.`
                : 'Use stars for balls and bars to separate neighbouring boxes.',
            `Arrange ${remaining} stars and ${k - 1} bars. Choose the positions of the bars.`,
            `${required ? 'C(n − 1, k − 1)' : 'C(n + k − 1, k − 1)'} = C(${slots}, ${k - 1}) = ${count}`);
    }
    if (labelled && !required) {
        const count = BigInt(k) ** BigInt(n);
        return result(count, `Each of the ${n} balls can go into any of the ${k} boxes.`,
            `Multiply the independent choices. kⁿ = ${k}^${n} = ${count}`);
    }
    const table = partitionTable(n, k, distinct);
    const symbol = distinct ? 'S' : 'p';
    const rule = distinct
        ? 'S(n, j) = S(n − 1, j − 1) + j × S(n − 1, j). Put the last ball alone or into one of j groups.'
        : 'p(n, j) = p(n − 1, j − 1) + p(n − j, j). Remove a group of size one if present. Otherwise remove one ball from each group.';
    const steps = [
        `Count partitions into j nonempty groups. Start with ${symbol}(0, 0) = 1. Other entries with n = 0 or j = 0 are zero, as are entries with j > n.`,
        rule
    ];
    if (!required) {
        const terms = table[n].slice(1);
        const count = terms.reduce((sum, term) => sum + term);
        return result(count, ...steps, `Use 1 to ${k} groups. Add ${symbol}(${n}, j) over those sizes.`,
            `${terms.join(' + ')} = ${count}`);
    }
    const groups = table[n][k];
    const second = distinct ? `${k} × ${table[n - 1][k]}` : table[n - k][k];
    steps.push(`${symbol}(${n}, ${k}) = ${table[n - 1][k - 1]} + ${second} = ${groups}`);
    if (!labelled) return result(groups, ...steps);
    const count = factorial(k) * groups;
    return result(count, ...steps, `Assign the groups to named boxes in k! ways. ${k}! × ${groups} = ${count}`);
}

// Enumerate one representative of each distribution, skipping impossible prefixes.
// A bin contains 1-based ball IDs even when only its size matters.
export function arrangements({ n, k, distinct, labelled, required, count }) {
    if (!count || count > displayLimit) return [];
    const answers = [];
    const groups = Array.from({ length: k }, () => []);
    function placeDistinct(id, opened) {
        if (required && k - opened > n - id + 1) return;
        if (id > n) {
            answers.push(groups.map(group => group.slice()));
            return;
        }
        // Unnamed groups open in order of their smallest member.
        const choices = labelled ? k : Math.min(opened + 1, k);
        for (let j = 0; j < choices; j++) {
            const group = groups[j];
            group.push(id);
            placeDistinct(id + 1, opened + Number(group.length === 1));
            group.pop();
        }
    }
    function placeIdentical(j, remaining, maximum) {
        if (j === k) {
            if (remaining === 0) answers.push(groups.slice());
            return;
        }
        const min = Number(required);
        const limit = Math.min(maximum, remaining - min * (k - j - 1));
        for (let amount = limit; amount >= min; amount--) {
            groups[j] = Array.from({ length: amount }, (_, i) => n - remaining + i + 1);
            // Unnamed boxes use non-increasing occupancies.
            placeIdentical(j + 1, remaining - amount, labelled ? n : amount);
        }
    }
    if (distinct) placeDistinct(1, 0);
    else placeIdentical(0, n, n);
    return answers;
}
