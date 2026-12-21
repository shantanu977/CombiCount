import assert from 'node:assert/strict'

export default async function testHanoi(page) {
    const read = id => page.textContent('#' + id)
    const click = id => page.click('#' + id)
    const waitForMoves = moves => page.waitForFunction(value =>
        document.querySelector('#moves').textContent === value, moves)
    const rods = page.locator('.rod')
    const rod = i => rods.nth(i).click()
    const playMove = async (from, to) => { await rod(from); await rod(to) }
    const select = n => page.selectOption('#disks', String(n))
    const speed = v => page.selectOption('#speed', String(v))
    const centered = async d => {
        const bounds = await page.locator('#disk-' + d).boundingBox()
        return {x: bounds.x + bounds.width/2, y: bounds.y + bounds.height/2}
    }
    const dragTo = async (d, i) => {
        const {x,y} = await centered(d)
        const target = await rods.nth(i).boundingBox()
        await page.mouse.move(x, y)
        await page.mouse.down()
        await page.mouse.move(target.x + target.width/2, target.y + 80, {steps: 6})
        await page.mouse.up()
    }

    assert.equal(await read('moves'), '0 / 7')
    assert.equal(await read('minimum'), '7')
    assert.match(await read('calls'), /H\(3, A, C\).*H\(1, A, C\)/)
    assert.ok(await rods.nth(0).isDisabled())
    await speed(0.5)
    await click('play')
    await click('play')
    await page.waitForFunction(() => document.querySelector('#disk-1').getAnimations()[0]?.playState === 'paused')
    const position = await centered(1)
    await page.waitForTimeout(200)
    assert.deepEqual(await centered(1), position)
    assert.equal(await read('play'), 'Resume')
    await speed(4)
    await click('play')
    await waitForMoves('7 / 7')
    assert.match(await read('message'), /Solved/)
    assert.ok(await page.isDisabled('#play'))
    await click('previous')
    await waitForMoves('6 / 7')
    await click('next')
    await waitForMoves('7 / 7')
    await click('reset')
    await select(8)
    assert.equal(await read('minimum'), '255')
    await page.evaluate(() => {
        for (let i = 0; i < 10; i++) {
            document.querySelector('#next').click()
            document.querySelector('#previous').click()
        }
    })
    await click('play')
    await select(2)
    await page.waitForTimeout(300)
    assert.equal(await read('moves'), '0 / 3')
    assert.equal(await page.locator('.disk').count(), 2)
    await click('play')
    await click('reset')
    await page.waitForTimeout(300)
    assert.equal(await read('moves'), '0 / 3')
    await click('play')
    await click('game')
    await page.waitForTimeout(300)
    assert.equal(await read('moves'), '0')
    assert.equal(await read('clock'), '0:00')
    await rod(2)
    assert.match(await read('message'), /Choose/)
    await click('hint')
    assert.match(await read('message'), /disk 1 from A to B/)
    const lower = await centered(2)
    await page.mouse.click(lower.x, lower.y)
    assert.match(await read('message'), /Only the top/)
    await dragTo(1, 2)
    assert.equal(await read('moves'), '1')
    await dragTo(2, 2)
    assert.match(await read('message'), /larger/)
    assert.equal(await read('moves'), '1')
    await click('hint')
    assert.match(await read('message'), /disk 1 from C to B/)
    await playMove(0, 2)
    assert.match(await read('message'), /larger/)
    await click('undo')
    assert.equal(await read('moves'), '0')
    await page.waitForFunction(() => document.querySelector('#clock').textContent !== '0:00')
    await click('reset')
    assert.equal(await read('clock'), '0:00')
    for (const [from,to] of [[0,2], [2,1], [0,2], [1,2]]) await playMove(from, to)
    assert.match(await read('message'), /Solved! 2 disks in 4 moves .*1 above/)
    const finalTime = await read('clock')
    await page.waitForTimeout(1100)
    assert.equal(await read('clock'), finalTime)
    assert.ok(await rods.nth(0).isDisabled())
    await click('reset')
    assert.ok(await rods.nth(0).isEnabled())

    for (const width of [768, 360, 320]) {
        await page.setViewportSize({ width, height: 800 })
        await select(8)
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        const widths = await page.locator('.disk').evaluateAll(nodes => nodes.map(el => el.getBoundingClientRect().width))
        assert.ok(widths.every((w,i) => i === 0 || widths[i-1] > w))
        await select(1)
        await dragTo(1, 2)
        assert.match(await read('message'), /Optimal/)
        await click('reset')
        await rods.nth(0).press('Enter')
        await rods.nth(2).press('Space')
        assert.match(await read('message'), /Optimal/)
    }
    await click('visual')
    assert.equal(await read('moves'), '0 / 1')

    // Reproduce the first tap immediately after a drag, including cases where
    // Chromium suppresses the compatibility click for that tap.
    await select(3)
    await click('game')
    await page.locator('#board').scrollIntoViewIfNeeded()
    const session = await page.context().newCDPSession(page)
    await session.send('Emulation.setTouchEmulationEnabled', {enabled: true})
    const touch = (type, point) => session.send('Input.dispatchTouchEvent', {
        type, touchPoints: point ? [point] : []
    })
    const point = async i => {
        const box = await rods.nth(i).boundingBox()
        return {x: box.x + box.width/2, y: box.y + 60}
    }
    await touch('touchStart', await centered(1))
    await touch('touchMove', await point(2))
    await touch('touchEnd')
    for (const i of [0,1, 2,1, 0,2, 1,0, 1,2, 0,2]) {
        await touch('touchStart', await point(i))
        await touch('touchEnd')
    }
    assert.match(await read('message'), /Optimal/)
    await session.detach()
}
