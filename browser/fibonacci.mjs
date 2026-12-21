import assert from 'node:assert/strict';

export default async function(page) {
    const field = key => page.locator('#fib-' + key);
    const generate = async n => {
        await field('index').fill(n);
        await field('index').press('Enter');
    };
    assert.equal(await field('result').textContent(), 'F(10) = 55');
    assert.equal(await field('bars').locator('rect').count(), 11);
    assert.equal(await field('spiral').locator('rect').count(), 10);
    assert.ok(await field('spiral').locator('path').evaluate(p => p.getTotalLength() > 130));
    await field('collapse').click();
    assert.equal(await field('tree').locator('details[open]').count(), 0);
    await field('expand').click();
    assert.equal(await field('tree').locator('details[open]').count(), 33);
    await field('root').selectOption('5');
    await field('tree').locator('summary').first().click();
    assert.equal(await field('tree').locator('details[open]').count(), 0);
    assert.match(await field('methods').innerText(), /Recursive\s+5\s+15/);
    for (const input of ['', '1.2', '-1', '1001', 'abc']) {
        await generate(input);
        assert.match(await field('error').textContent(), /whole index/);
        assert.equal(await field('output').isVisible(), false);
    }
    await generate('0');
    assert.equal(await field('result').textContent(), 'F(0) = 0');
    assert.equal(await field('expand').isDisabled(), true);
    assert.equal(await field('spiral').locator('rect').count(), 0);
    await generate('1');
    assert.match(await field('rows').innerText(), /Undefined/);
    await field('index').fill('1000');
    await page.locator('#fib-form button').first().click();
    assert.equal(await field('rows').locator('tr').count(), 1001);
    assert.equal(await field('spiral').locator('rect').count(), 12);
    assert.equal((await field('result').textContent()).split(' = ')[1].length, 209);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await field('hint').click();
    assert.match(await field('feedback').textContent(), /Add F/);
    const quiz = await field('puzzle').textContent();
    const [a, b] = quiz.split('·').map(Number);
    for (const [answer, feedback] of [['', /whole/], ['-2', /whole/], ['0', /Try again/], [String(a + b), /Correct/]]) {
        await field('guess').fill(answer);
        await page.locator('#fib-quiz button').first().click();
        assert.match(await field('feedback').textContent(), feedback);
    }
    await field('new').click();
    assert.notEqual(await field('puzzle').textContent(), quiz);
    await field('reset').click();
    assert.equal(await field('feedback').textContent(), '');
    assert.equal(await field('index').inputValue(), '10');
    assert.equal(await field('rows').locator('tr').count(), 11);
}
