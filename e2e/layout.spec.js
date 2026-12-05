import { test, expect } from '@playwright/test'

async function horizontalOverflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement
    return Math.max(doc.scrollWidth, document.body.scrollWidth) - doc.clientWidth
  })
}

test.describe('layout and theming', () => {
  test('does not overflow horizontally at any breakpoint', async ({ page }) => {
    for (const width of [1440, 1180, 1024, 980, 768, 640, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      await page.reload()
      await page.waitForTimeout(350)
      expect(await horizontalOverflow(page), `overflow at ${width}px`).toBeLessThanOrEqual(1)
    }
  })

  test('uses a two-column hero and case viewer on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto('/')
    await page.reload()

    const heroColumns = await page.locator('.hero .grid2').evaluate((element) => {
      return getComputedStyle(element).gridTemplateColumns.split(' ').length
    })
    expect(heroColumns).toBe(2)

    const hubColumns = await page.locator('.hub').evaluate((element) => {
      return getComputedStyle(element).gridTemplateColumns.split(' ').length
    })
    expect(hubColumns).toBe(2)

    const navPosition = await page.locator('.nav').evaluate((element) => {
      return getComputedStyle(element).position
    })
    expect(navPosition).toBe('fixed')
  })

  test('switches to a stacked layout on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await page.reload()

    await expect(page.locator('.uni-stage')).toBeHidden()
    await expect(page.locator('.uni-cards .pcard').first()).toBeVisible()

    await page.locator('#cases').scrollIntoViewIfNeeded()
    const hubColumns = await page.locator('.hub').evaluate((element) => {
      return getComputedStyle(element).gridTemplateColumns.split(' ').length
    })
    expect(hubColumns).toBe(1)

    const heroColumns = await page.locator('.hero .grid2').evaluate((element) => {
      return getComputedStyle(element).gridTemplateColumns.split(' ').length
    })
    expect(heroColumns).toBe(1)
  })

  test('applies each case study accent colour', async ({ page }) => {
    const accents = [
      ['cve-portal', '#82f3bd'],
      ['bgenie', '#8bb8ff'],
      ['ibcm', '#ffc078'],
    ]

    for (const [slug, accent] of accents) {
      await page.goto(`/#/${slug}/challenge`)
      await page.reload()
      const actual = await page.locator('#cases').evaluate((element) => {
        return getComputedStyle(element).getPropertyValue('--accent').trim()
      })
      expect(actual).toBe(accent)
    }
  })

  test('loads the design fonts and applies the light theme palette', async ({ page }) => {
    await page.goto('/')
    await page.reload()
    await page.evaluate(() => document.fonts.ready)

    const fonts = await page.evaluate(() => ({
      space: document.fonts.check('700 32px "Space Grotesk"'),
      inter: document.fonts.check('400 16px Inter'),
    }))
    expect(fonts.space).toBe(true)
    expect(fonts.inter).toBe(true)

    await page.locator('#theme').click()
    const palette = await page.evaluate(() => {
      const styles = getComputedStyle(document.body)
      return {
        bg: styles.getPropertyValue('--bg').trim(),
        ink: styles.getPropertyValue('--ink').trim(),
        light: document.body.classList.contains('light'),
      }
    })
    expect(palette.light).toBe(true)
    expect(palette.bg).toBe('#f5f7f9')
    expect(palette.ink).toBe('#132033')
  })
})
