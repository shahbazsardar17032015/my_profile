import { test, expect } from '@playwright/test'

test.describe('portfolio home', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => window.localStorage.clear())
    await page.reload()
  })

  test('renders the full landing page without runtime errors', async ({ page }) => {
    const runtimeErrors = []
    page.on('pageerror', (error) => runtimeErrors.push(error.message))

    await expect(page).toHaveTitle(/Shahbaz Sardar \| Portfolio/)
    await expect(page.locator('.nav .brand')).toHaveText('SHAHBAZ.')
    await expect(page.locator('.hero h1')).toContainText('Turning business complexity into')
    await expect(page.locator('.hero .pill')).toContainText('Senior Business Analyst')
    await expect(page.locator('#type')).not.toBeEmpty()

    const portrait = page.locator('.portrait-photo img')
    await expect(portrait).toBeVisible()
    await expect(portrait).toHaveAttribute('alt', /Shahbaz Sardar/i)
    const naturalWidth = await portrait.evaluate((img) => img.naturalWidth)
    expect(naturalWidth).toBeGreaterThan(100)

    await expect(page.locator('#universe .u-node')).toHaveCount(9)
    await expect(page.locator('.uni-cards .pcard')).toHaveCount(9)

    await expect(page.locator('#cases .rail a')).toHaveCount(9)
    await expect(page.locator('#cases .rail a.active')).toContainText('CVE Portal')
    await expect(page.locator('#stage .vhead h1')).toContainText('CVE Portal')
    await expect(page.locator('#stage .pane.show')).toHaveAttribute('data-sec', 'challenge')

    await expect(page.locator('#journey .tl-item')).toHaveCount(2)
    await expect(page.locator('#contact .cta h2')).toContainText('transformation challenge')
    await expect(page.locator('footer')).toContainText(String(new Date().getFullYear()))

    expect(runtimeErrors).toEqual([])
  })

  test('animates impact counters when scrolled into view', async ({ page }) => {
    const firstMetric = page.locator('#impact .metric').first()
    await firstMetric.scrollIntoViewIfNeeded()
    await expect(firstMetric).toHaveClass(/on/)
    await expect(firstMetric.locator('em')).toHaveText('30+')
  })

  test('toggles colour theme and remembers the choice', async ({ page }) => {
    const theme = page.locator('#theme')
    await expect(page.locator('body')).not.toHaveClass(/light/)
    await expect(theme).toHaveText('Light')

    await theme.click()
    await expect(page.locator('body')).toHaveClass(/light/)
    await expect(theme).toHaveText('Dark')
    await expect(theme).toHaveAttribute('aria-pressed', 'true')

    await page.reload()
    await expect(page.locator('body')).toHaveClass(/light/)
    await expect(page.locator('#theme')).toHaveText('Dark')
  })

  test('toggles evidence tags and remembers the choice', async ({ page }) => {
    const toggle = page.locator('#ev')
    await expect(toggle).toHaveText('Hide evidence tags')
    await expect(page.locator('.badge').first()).toBeVisible()

    await toggle.click()
    await expect(page.locator('body')).toHaveClass(/no-evidence/)
    await expect(toggle).toHaveText('Show evidence tags')
    await expect(page.locator('.badge').first()).toBeHidden()

    await page.reload()
    await expect(page.locator('body')).toHaveClass(/no-evidence/)
    await expect(page.locator('#ev')).toHaveText('Show evidence tags')
  })

  test('navigates to sections from the fixed nav', async ({ page }) => {
    await page.locator('.links a', { hasText: 'Case studies' }).click()
    await expect
      .poll(async () => {
        return page.evaluate(() => {
          const section = document.getElementById('cases')
          return Math.abs(section.getBoundingClientRect().top - 90)
        })
      })
      .toBeLessThan(140)

    await page.locator('.links a', { hasText: 'Contact' }).click()
    await expect
      .poll(async () => {
        return page.evaluate(() => {
          const section = document.getElementById('contact')
          return Math.abs(section.getBoundingClientRect().top - 90)
        })
      })
      .toBeLessThan(140)
  })

  test('filters the project map by category', async ({ page }) => {
    await page.locator('.filters button', { hasText: 'Governance' }).click()
    await expect(page.locator('.filters button.active')).toHaveText('Governance')
    await expect(page.locator('.u-node:not(.dim)')).toHaveCount(3)
    await expect(page.locator('.u-node.dim')).toHaveCount(6)

    await page.locator('.filters button', { hasText: 'All' }).click()
    await expect(page.locator('.u-node.dim')).toHaveCount(0)
  })

  test('previews and opens a project from the universe map', async ({ page }) => {
    const node = page.locator('.u-node[data-go="bgenie"]')
    await node.hover()
    await expect(page.locator('.uni-info strong')).toHaveText('BGenie')
    await expect(page.locator('.u-edge.hl')).not.toHaveCount(0)

    await page.getByRole('button', { name: /Open case study/ }).click()
    await expect(page).toHaveURL(/#\/bgenie\/challenge$/)
    await expect(page.locator('#stage .vhead h1')).toContainText('BGenie')
    await expect(page.locator('.rail a.active')).toContainText('BGenie')
  })

  test('opens the CVE case study from the hero call to action', async ({ page }) => {
    await page.getByRole('link', { name: /Jump into a case study/ }).click()
    await expect(page).toHaveURL(/#\/cve-portal\/challenge$/)
    await expect(page.locator('#stage .vhead h1')).toContainText('CVE Portal')
  })
})
