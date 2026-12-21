import assert from 'node:assert/strict';

export default async function testDerangement(page) {
    const students = page.locator('#students button');
    const click = index => students.nth(index).click();
    const moves = async n => assert.equal(await page.innerText('#bag-moves'), String(n));
    const time = () => page.innerText('#bag-time');
    assert.match(await page.innerText('#bag-count'), /44 possible/);
    assert.equal(await students.count(), 5);
    assert.equal(await page.isDisabled('#bag-undo'), true);
    await click(0);
    await click(0);
    await moves(0);
    await page.click('#bag-hint');
    assert.match(await page.innerText('#bag-status'), /students 1 and 2/);
    await click(0);
    await click(1);
    await moves(1);
    assert.equal(await page.locator('#students span.invalid').count(), 3);
    await page.waitForFunction(() => document.querySelector('#bag-time').textContent !== '0:00');
    await page.click('#bag-undo');
    await moves(0);
    assert.equal(await page.locator('#students span.invalid').count(), 5);
    await page.selectOption('#bag-level', '3');
    assert.equal(await time(), '0:00');
    for (const i of [0, 1, 2, 0]) await click(i);
    assert.match(await page.innerText('#bag-status'), /Solved!/);
    const stopped = await time();
    await page.waitForTimeout(1300);
    assert.equal(await time(), stopped);
    await moves(2);
    assert.equal(await students.first().isDisabled(), true);
    await page.click('#bag-undo');
    await moves(1);
    await page.click('#bag-hint');
    assert.match(await page.innerText('#bag-status'), /last fixed point/);
    await click(2);
    await click(1);
    assert.match(await page.innerText('#bag-status'), /Solved!/);
    for (const width of [768, 360]) {
        await page.setViewportSize({ width, height: 740 });
        await page.selectOption('#bag-level', '7');
        await page.click('#bag-reset');
        assert.equal(await students.count(), 7);
        await students.first().press('Enter');
        await students.last().press('Space');
        await moves(1);
        await page.click('#bag-solve');
        assert.match(await page.innerText('#bag-status'), /Automatic solution/);
        await moves(4);
        assert.equal(await page.locator('#students span.invalid').count(), 0);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.click('#bag-reset');
        await moves(0);
        assert.equal(await time(), '0:00');
    }
}
