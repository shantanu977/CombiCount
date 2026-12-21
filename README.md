# CombiCount

Interactive course project for **MM0705 Discrete Mathematics** at Vishwakarma Institute of Technology, Pune. Eleven lessons cover the six units. Each connects a worked example to a calculator, visualization or game. Open **Modules** from any lesson, or select the CombiCount link to return home.

[View the course homepage](docs/home.png)

## Run locally

Use Node.js 24 with npm. Open a terminal in the directory containing `app.js` and `package-lock.json`. In the supplied course workspace, enter `cd combicount` first. In a fresh Git clone, the repository root already contains these files.

```sh
npm ci
npm start
```

Visit [localhost on port 3000](http://localhost:3000). Stop with **Ctrl+C**. For development, use `npm run dev` to restart the Express server with nodemon. To choose another port in PowerShell, set `$env:PORT = 4000` before starting. Use `npm.cmd` in PowerShell if script execution is disabled.

No database, accounts, external APIs or network requests are needed at runtime. Calculations run in the browser. Refreshing a page starts a fresh session.

## Syllabus and demonstrations

The unit grouping follows the six topics selected for this project. Select a lesson name for its screenshot.

| Unit | Lesson and route | Try this |
| --- | --- | --- |
| 1 · Logic and Proofs | [Truth Table Generator](docs/truth.png) · `/truth` | Compare P → Q with ¬P ∨ Q. Both are false only for P true and Q false. |
| 2 · Basic Counting | [Permutation & Combination](docs/permutation.png) · `/permutation` | Pick two of five students. There are 20 ordered roles or 10 unordered pairs. |
| 2 | [Pascal’s Triangle](docs/pascal.png) · `/pascal` | Select the central 6 in row 4 to see C(4,2) = 3 + 3. Rows start at zero. |
| 2 | [Pigeonhole Principle](docs/pigeonhole.png) · `/pigeonhole` | Assign 10 students to three rooms. The balanced split 4, 3, 3 attains the guaranteed bound. |
| 2 | [Balls and Bins](docs/bins.png) · `/bins` | Place three distinct balls in two named boxes. Requiring both boxes reduces eight assignments to six. |
| 3 · Advanced Combinatorial Techniques | [Inclusion-Exclusion](docs/inclusion.png) · `/inclusion` | Enter 30, 25, 20, 10, 8, 5, 3 in field order. The seven exclusive regions total 55. |
| 3 | [Derangement Game](docs/derangement.png) · `/derangement` | Select two students to exchange bags. Five students have 44 assignments with nobody’s own bag. |
| 4 · Recurrence Relations | [Tower of Hanoi](docs/hanoi.png) · `/hanoi` | Step through the seven moves for three disks. Switch to Game, then select a source and destination or drag the top disk. |
| 4 | [Fibonacci Series](docs/fibonacci.png) · `/fibonacci` | Generate F(10) = 55, open repeated calls in the tree and compare the number of additions. |
| 5 · Modular Arithmetic | [Modular Arithmetic Playground](docs/modular.png) · `/modular` | Try (2 − 5) mod 12 = 9. Play a clock challenge, then shift Z by three to C. |
| 6 · Graph Theory | [Graph Coloring Game](docs/coloring.png) · `/coloring` | Select the exam puzzle. Courses sharing students must occupy different slots. Three slots suffice. |

## Algorithms and boundaries

- **Logic.** A tokenizer and precedence parser evaluate each distinct subexpression once per assignment. Precedence runs from NOT, AND, XOR and OR to implication and biconditional. Implication groups to the right. The comparison uses the union of variable names. Limits of eight variables, 32 distinct operations and 180 characters per expression bound table size. No dynamic code evaluation.
- **Counting.** BigInt factorials yield P(n,r) = n!/(n−r)! and C(n,r) = P(n,r)/r! for 0 ≤ r ≤ n ≤ 1000. A sample lists up to 12 outcomes using A–Z when possible. Pascal’s recurrence adds adjacent entries for 1–30 rows. Scroll wide triangles horizontally.
- **Pigeonholes and sets.** Exact integer division computes ⌈N/K⌉ for K ≥ 1. Above 24 boxes equal occupancies are grouped. Counts accept up to 30 decimal digits. Pairwise intersections must include the triple. Subtract the three pair counts from the three set sizes and restore the triple once. All seven disjoint counts must be nonnegative. Venn areas are schematic. A key preserves long values.
- **Distributions.** Choose 0–30 balls and 1–8 boxes. Distinct balls in labelled boxes give kⁿ assignments, or k! S(n,k) when every box is occupied. Identical balls use stars and bars, C(n+k−1,k−1) or C(n−1,k−1) respectively when feasible. Unlabelled boxes use Stirling numbers of the second kind for distinct balls and integer partitions for identical balls. Sum over allowed occupied box counts. One distribution leaves every box empty for n = 0 when allowed. The simulator enumerates all outcomes only when the count is at most 60.
- **Derangements.** D(0) = 1, D(1) = 0 and D(n) = (n−1)(D(n−1)+D(n−2)). Inclusion-exclusion alternates the counts of fixed subsets. Choose 3, 5 or 7 students.
- **Hanoi.** T(0) = 0 and T(n) = 2T(n−1)+1 = 2ⁿ−1. Recursive transfers produce up to 255 moves for 1–8 disks. Hints work back from the largest misplaced disk. Switching modes or changing disk count restarts the board. Undo rolls back a move. The timer starts on the first valid move.
- **Fibonacci.** F(0) = 0 and F(1) = 1. Iteration adds the preceding pair through F(1000) with BigInt. Ratios are rounded to six decimals. Plots stop at index 12 for legibility and recursion comparisons at 8 to bound exponential work. Quarter circles in Fibonacci squares approximate a golden spiral.
- **Clock.** Normalize signed remainders to 0 through m−1 for m = 2–24. Operands and shifts allow up to 50 digits. The hand skips complete revolutions. Multiplication starts at zero and moves by the product. The game scores first-try successes. A Caesar demonstration adds or subtracts a supplied shift modulo 26 for English letters. Other characters are preserved. Text input is limited to 10,000 UTF-16 code units.
- **Graphs.** Exact backtracking increases the palette size until a proper coloring exists. The square, hexagon, pentagon, exam graph and wheels with five and seven spokes require 2, 2, 3, 3, 4 and 4 colors respectively. Practice allows up to five. The exam model assumes equal durations and sufficient staff and rooms.

## Architecture

- `app.js` contains the Express 5 server, module catalog and routes. It exports the app so tests can use an ephemeral loopback port.
- `views/` contains EJS templates. The four original pages retain their own content. `nav.ejs`, `module.ejs` and `modules/` provide shared navigation, lesson layout and new lessons.
- `public/js/` contains native browser modules. Pure calculations live in `counting.mjs` and each lesson’s `*-math.mjs`. Controllers bind DOM events. The three timed games share `timer.mjs`.
- `public/style.css` and individual lesson styles use the existing dark slate palette. The original Tailwind utilities are compiled locally. After changing original utility classes, run `npm run styles` and commit the regenerated `public/legacy.css` with its source.
- `test/` holds Node algorithm tests. `browser/` contains Playwright interaction tests and a site-wide axe-core scan. `docs/` contains screenshots of actual lesson panels.

## Verification

```sh
npm test
npx playwright install chromium
npm run test:browser
```

Alternatively, with Chrome installed, set `$env:PW_CHANNEL = 'chrome'` in PowerShell before the browser command and skip the Chromium download. The suite starts its own server. To focus on individual lessons use `node browser/run.mjs hanoi coloring`. To regenerate screenshots use `$env:SCREENSHOTS = '1'` followed by `node browser/run.mjs site`.

The Node suite checks known answers, independent small enumerations, input boundaries, all supported Hanoi positions, Fibonacci geometry and graph minima. The browser suite exercises calculation, reset, gameplay, timers, interrupted playback, keyboard and touch paths. The site check follows the homepage links, compares navigation destinations, checks overflow at 320, 375, 768 and 1280 CSS pixels and runs automated WCAG 2.0/2.1 A and AA rules. Automated checks cover a subset of accessibility requirements. Physical devices and assistive technologies should also be used during course review.
