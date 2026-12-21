import { chromium } from 'playwright'
import { readdir } from 'node:fs/promises'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import app from '../app.js'

const requested = process.argv.slice(2)
const names = requested.length ? requested : (await readdir('browser'))
  .filter(f => f.endsWith('.mjs') && f !== 'run.mjs').map(f => f.slice(0,-4))
const browser = await chromium.launch(process.env.PW_CHANNEL ? {channel: process.env.PW_CHANNEL} : {})
const server = app.listen(0,'127.0.0.1')
await once(server,'listening')
const baseURL = 'http://127.0.0.1:' + server.address().port
try {
  for (const name of names) {
    const page = await browser.newPage({baseURL})
    const errors = []
    page.on('pageerror', err => errors.push(err.message))
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
    page.on('response', res => { if (res.status() >= 400) errors.push(res.url()) })
    page.setDefaultTimeout(12000)
    console.log('Checking', name)
    if (process.env.WIDTH) await page.setViewportSize({width:Number(process.env.WIDTH),height:850})
    await page.goto(name === 'site' ? '/' : '/'+name)
    await (await import('./'+name+'.mjs')).default(page)
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
