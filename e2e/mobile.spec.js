import { test, expect } from '@playwright/test'

test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })

test.describe('mobile experience', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => window.localStorage.clear())
    await page.reload()
  })

  test('shows the mobile project cards instead of the SVG map', async ({ page }) => {
    await expect(page.locator('.uni-stage')).toBeHidden()
    await expect(page.locator('.uni-info')).toBeHidden()
    await expect(page.locator('.uni-cards')).toBeVisible()
    await expect(page.locator('.uni-cards .pcard:visible')).toHaveCount(9)

    await page.locator('.filters button', { hasText: 'Governance' }).click()
    await expect(page.locator('.uni-cards .pcard:visible')).toHaveCount(3)
    await expect(page.locator('.uni-cards .pcard:visible').first()).toContainText('BGenie')
  })

  test('opens a case from a project card', async ({ page }) => {
    await page.locator('.uni-cards .pcard', { hasText: 'Book My Seat' }).click()
    await expect(page).toHaveURL(/#\/book-my-seat\/challenge$/)
    await expect(page.locator('#stage .vhead h1')).toContainText('Book My Seat')
    await expect(page.locator('.rail a.active')).toContainText('Book My Seat')
  })

  test('keeps navigation and case tabs usable on a small screen', async ({ page }) => {
    await expect(page.locator('.nav .brand')).toBeVisible()
    await expect(page.locator('.nav .links')).toBeVisible()
    await expect(page.locator('.nav .links a', { hasText: 'Experience' })).toBeVisible()

    await page.goto('/#/cve-portal/challenge')
    const stage = page.locator('#stage')
    await stage.getByRole('tab', { name: 'Lessons & roadmap' }).click()
    await expect(page).toHaveURL(/#\/cve-portal\/next$/)
    await expect(stage.locator('.pane[data-sec="next"]')).toHaveClass(/show/)
  })

  test('theme toggle still works on mobile', async ({ page }) => {
    await page.locator('#theme').click()
    await expect(page.locator('body')).toHaveClass(/light/)
    await expect(page.locator('#theme')).toHaveText('Dark')
  })
})
