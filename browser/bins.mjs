import assert from 'node:assert/strict';

export default async function testBins(page) {
    const count = async value => assert.equal(await page.innerText('#total'), `Valid distributions — ${value}`);
    const balls = page.locator('[name=balls]');
    const boxes = page.locator('[name=boxes]');
    const placed = i => page.locator(`[data-target="${i}"] .ball`);
    const checkCounts = async counts => {
        for (const [index, expected] of counts.entries()) assert.equal(await placed(index).count(), expected);
    };
    await count(8);
    await page.click('[data-target="1"] button');
    assert.match(await page.innerText('#bin-status'), /first/);
    await placed(0).first().dragTo(page.locator('[data-target="1"]'));
    await checkCounts([2, 1, 0]);
    await page.locator('[data-ball="1"]').click();
    await page.locator('[data-target="0"] button').first().click();
    await checkCounts([3, 0, 0]);
    for (const invalid of ['', '0', '1.5', '9']) {
        await boxes.fill(invalid);
        assert.equal(await page.isVisible('#simulation'), false);
        assert.equal(await page.isDisabled('#regenerate'), true);
    }
    await boxes.fill('3');
    for (const invalid of ['', '-1', '1.5', '31']) {
        await balls.fill(invalid);
        assert.match(await page.innerText('#bins-error'), /whole number/);
    }
    await balls.fill('4');
    for (const [objects, containers, all, required] of [
        ['distinct', 'labelled', 81, 36],
        ['distinct', 'same', 14, 6],
        ['same', 'labelled', 15, 3],
        ['same', 'same', 4, 1]
    ]) {
        await page.selectOption('[name=objects]', objects);
        await page.selectOption('[name=containers]', containers);
        await page.selectOption('[name=empty]', 'allowed');
        await count(all);
        await page.selectOption('[name=empty]', 'required');
        await count(required);
        await page.click('#regenerate');
        assert.equal(await page.innerText('#bin-status'), 'Valid distribution.');
    }
    await page.click('#list summary');
    await page.click('#arrangements button');
    await checkCounts([0, 2, 1, 1]);
    await balls.fill('0');
    await count(0);
    await page.selectOption('[name=empty]', 'allowed');
    await count(1);
    await page.click('[type=reset]');
    await count(8);
    await checkCounts([3, 0, 0]);
    for (const width of [768, 360]) {
        await page.setViewportSize({ width, height: 740 });
        await placed(0).first().click();
        await page.click('[data-target="1"] .destination');
        await checkCounts([2, 1, 0]);
        await balls.fill('30');
        await boxes.fill('8');
        await count(8n ** 30n);
        await page.click('#regenerate');
        assert.equal(await page.locator('#board .ball').count(), 30);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.click('[type=reset]');
    }
}
