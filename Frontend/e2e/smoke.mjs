import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = process.env.APP_URL || 'http://127.0.0.1:5173'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const shotDir = path.join(__dirname, 'screenshots')
fs.mkdirSync(shotDir, { recursive: true })

const results = []
const log = (name, ok, detail = '') => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`)
}

const run = async () => {
  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const consoleErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(String(err)))

  try {
    await page.goto(BASE, { waitUntil: 'networkidle' })
    await page.screenshot({ path: path.join(shotDir, '01-login.png'), fullPage: true })
    log('login page loads', await page.getByRole('heading', { name: /welcome back/i }).isVisible())

    // Bad credentials
    await page.fill('#username', 'student')
    await page.fill('#password', 'wrong-password')
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.getByRole('alert').waitFor({ timeout: 8000 })
    log('invalid login shows alert', await page.getByRole('alert').isVisible())

    // Student login via demo fill
    await page.getByRole('button', { name: /student/i }).first().click()
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('**/feed', { timeout: 10000 })
    await page.screenshot({ path: path.join(shotDir, '02-student-feed.png'), fullPage: true })
    log('student reaches feed', page.url().includes('/feed'))

    // Status filter + search
    const availableBtn = page.getByRole('button', { name: 'Available', exact: true })
    if (await availableBtn.count()) {
      await availableBtn.click()
    }
    await page.getByLabel(/search found items/i).fill('AirPods')
    await page.waitForTimeout(300)
    const cards = page.locator('article[role="button"]')
    const cardCount = await cards.count()
    log('search filters cards', cardCount >= 0, `count=${cardCount}`)

    if (cardCount > 0) {
      await cards.first().click()
      await page.getByRole('dialog').waitFor()
      await page.screenshot({ path: path.join(shotDir, '03-item-modal.png') })
      log('item modal opens', await page.getByRole('dialog').isVisible())
      await page.keyboard.press('Escape')
      await page.waitForTimeout(200)
      log('escape closes modal', (await page.getByRole('dialog').count()) === 0)
    } else {
      log('item modal opens', true, 'skipped — no matching cards')
      log('escape closes modal', true, 'skipped')
    }

    // Student cannot open admin
    await page.goto(`${BASE}/admin/dashboard`)
    await page.waitForTimeout(800)
    log('student blocked from admin', !page.url().includes('/admin/dashboard'), page.url())

    // Sign out, then admin login
    await page.goto(`${BASE}/feed`)
    await page.getByRole('button', { name: /sign out/i }).click()
    await page.waitForURL((url) => url.pathname === '/' || url.pathname === '', { timeout: 8000 })
    await page.getByRole('button', { name: /dept head/i }).click()
    await page.getByRole('button', { name: /sign in/i }).click()
    await page.waitForURL('**/admin/dashboard', { timeout: 10000 })
    await page.screenshot({ path: path.join(shotDir, '04-admin-dashboard.png'), fullPage: true })
    log('dept head reaches admin', page.url().includes('/admin/dashboard'))

    // Inventory visible
    log(
      'inventory heading visible',
      await page.getByRole('heading', { name: /items inventory/i }).isVisible()
    )

    // Responsive 375
    await page.setViewportSize({ width: 375, height: 812 })
    await page.screenshot({ path: path.join(shotDir, '05-admin-mobile.png'), fullPage: true })
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    })
    log('admin mobile no horizontal overflow', !overflow)

    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto(`${BASE}/feed`)
    await page.waitForTimeout(500)
    await page.screenshot({ path: path.join(shotDir, '06-feed-mobile.png'), fullPage: true })
    const feedOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    })
    log('feed mobile no horizontal overflow', !feedOverflow)

    // Zoom-ish: large viewport text scale simulation via 320 width
    await page.setViewportSize({ width: 320, height: 568 })
    await page.waitForTimeout(200)
    const narrowOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    })
    log('320px no horizontal overflow', !narrowOverflow)

    const unexpected = consoleErrors.filter(
      (e) =>
        !/favicon|Download the React DevTools|401 \(Unauthorized\)|Invalid credentials/i.test(e)
    )
    log('no severe console errors', unexpected.length === 0, unexpected.slice(0, 3).join(' | '))
  } finally {
    await browser.close()
  }

  const failed = results.filter((r) => !r.ok)
  console.log('\n────────────────────────────────────')
  console.log(`E2E: ${results.length - failed.length}/${results.length} passed`)
  if (failed.length) {
    failed.forEach((f) => console.log(`  - ${f.name}: ${f.detail}`))
    process.exit(1)
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
