import { test, expect } from '@playwright/test'

test.describe('case-study viewer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => window.localStorage.clear())
    await page.reload()
  })

  test('switches sections, updates the URL and keeps tabs accessible', async ({ page }) => {
    const stage = page.locator('#stage')
    const roleTab = stage.getByRole('tab', { name: 'Role & discovery' })

    await expect(stage.locator('.pane[data-sec="challenge"]')).toHaveClass(/show/)
    await expect(stage.locator('.vtabs')).toHaveAttribute('role', 'tablist')
    await expect(roleTab).toHaveAttribute('aria-selected', 'false')

    await roleTab.click()
    await expect(page).toHaveURL(/#\/cve-portal\/role$/)
    await expect(roleTab).toHaveAttribute('aria-selected', 'true')
    await expect(roleTab).toHaveAttribute('tabindex', '0')
    await expect(stage.locator('.pane[data-sec="role"]')).toHaveClass(/show/)
    await expect(stage.locator('.pane[data-sec="challenge"]')).not.toHaveClass(/show/)
    await expect(stage.locator('.pane[data-sec="role"] h2').first()).toHaveText('What I owned.')

    await stage.getByRole('tab', { name: 'Journey' }).click()
    await expect(page).toHaveURL(/#\/cve-portal\/journey$/)
    await expect(stage.locator('.pane[data-sec="journey"]')).toHaveClass(/show/)
  })

  test('supports keyboard navigation across section tabs', async ({ page }) => {
    const stage = page.locator('#stage')
    const challengeTab = stage.getByRole('tab', { name: 'Challenge & context' })
    await challengeTab.focus()
    await page.keyboard.press('ArrowRight')
    await expect(page).toHaveURL(/#\/cve-portal\/role$/)
    await expect(stage.getByRole('tab', { name: 'Role & discovery' })).toBeFocused()
    await page.keyboard.press('End')
    await expect(page).toHaveURL(/#\/cve-portal\/next$/)
    await expect(stage.getByRole('tab', { name: 'Lessons & roadmap' })).toBeFocused()
  })

  test('deep links open the requested project and section', async ({ page }) => {
    await page.goto('/#/iverify/solution')
    await page.reload()
    await expect(page.locator('#stage .vhead h1')).toContainText('iVerify')
    await expect(page.locator('#stage .pane[data-sec="solution"]')).toHaveClass(/show/)
    await expect(page.locator('#stage .vtabs button.active')).toHaveText('Solution')
    await expect(page.locator('.rail a.active')).toContainText('iVerify')

    await expect
      .poll(async () => {
        return page.evaluate(() => {
          const section = document.getElementById('cases')
          return Math.abs(section.getBoundingClientRect().top - 84)
        })
      })
      .toBeLessThan(140)
  })

  test('switches projects through the rail and keyboard shortcuts', async ({ page }) => {
    await page.locator('.rail a[data-slug="ibcm"]').click()
    await expect(page).toHaveURL(/#\/ibcm\/challenge$/)
    await expect(page.locator('#stage .vhead h1')).toContainText('iBCM 2.0')
    await expect(page.locator('.rail a.active')).toContainText('iBCM 2.0')

    await page.keyboard.press('Alt+ArrowRight')
    await expect(page).toHaveURL(/#\/iverify\/challenge$/)
    await expect(page.locator('#stage .vhead h1')).toContainText('iVerify')

    await page.keyboard.press('Alt+ArrowLeft')
    await expect(page).toHaveURL(/#\/ibcm\/challenge$/)
  })

  test('toggles before and after inside the journey pane', async ({ page }) => {
    await page.goto('/#/cve-portal/journey')
    const pane = page.locator('#stage .pane[data-sec="journey"]')
    await expect(pane.locator('#pane-asis')).toHaveClass(/show/)

    await pane.getByRole('tab', { name: 'After', exact: true }).click()
    await expect(pane.locator('#pane-tobe')).toHaveClass(/show/)
    await expect(pane.locator('#pane-asis')).not.toHaveClass(/show/)

    await pane.getByRole('tab', { name: 'Before', exact: true }).click()
    await expect(pane.locator('#pane-asis')).toHaveClass(/show/)
  })

  test('shows the process-flow key and decision notes', async ({ page }) => {
    await page.goto('/#/cve-portal/journey')
    const note = page.locator('#stage .flow-key').first()
    await expect(note).toBeVisible()
    await expect(note).toContainText('decision or validation checkpoint')
    await expect(page.locator('#stage .node.q').first()).toBeVisible()
  })

  test('switches rule tabs and filters rule tables', async ({ page }) => {
    await page.goto('/#/cve-portal/rules')
    const pane = page.locator('#stage .pane[data-sec="rules"]')
    await expect(pane).toHaveClass(/show/)
    await expect(pane.locator('#t-rules')).toHaveClass(/show/)

    await pane.getByRole('tab', { name: /User stories/ }).click()
    await expect(pane.locator('#t-stories')).toHaveClass(/show/)
    await expect(pane.locator('#t-rules')).not.toHaveClass(/show/)
    await pane.getByRole('tab', { name: /Business rules/ }).click()

    const search = pane.locator('input.search[data-for="rt"]')
    await search.fill('approval')
    const visibleAfterMatch = await pane.locator('#rt tbody tr:visible').count()
    expect(visibleAfterMatch).toBeGreaterThan(0)

    await search.fill('zzzz-no-match')
    await expect(pane.locator('#rt tbody tr:visible')).toHaveCount(0)

    await search.fill('')
    const restored = await pane.locator('#rt tbody tr:visible').count()
    expect(restored).toBeGreaterThan(visibleAfterMatch)
  })

  test('animates KPI counters for the RCS8 case', async ({ page }) => {
    await page.goto('/#/rcs8/challenge')
    const counters = page.locator('#stage [data-count]')
    await expect(counters).toHaveCount(3)
    await expect
      .poll(async () => counters.first().textContent())
      .not.toBe('0')
  })

  test('renders every section of all nine case studies', async ({ page }) => {
    const runtimeErrors = []
    page.on('pageerror', (error) => runtimeErrors.push(error.message))

    const projects = [
      ['cve-portal', 'CVE Portal'],
      ['bgenie', 'BGenie'],
      ['ibcm', 'iBCM 2.0'],
      ['iverify', 'iVerify'],
      ['book-my-seat', 'Book My Seat'],
      ['spm', 'SPM'],
      ['lms', 'LMS'],
      ['tda', 'Ticket Data Audit'],
      ['rcs8', 'RCS8'],
    ]
    const sections = ['challenge', 'role', 'journey', 'solution', 'rules', 'outcomes', 'next']

    for (const [slug, name] of projects) {
      await page.goto(`/#/${slug}/challenge`)
      await page.reload()
      await expect(page.locator('#stage .vhead h1')).toContainText(name)
      await expect(page.locator('.rail a.active')).toContainText(name)

      for (const section of sections) {
        await page.locator(`#stage .vtabs button[data-sec="${section}"]`).click()
        await expect(page).toHaveURL(new RegExp(`#/${slug}/${section}$`))
        const pane = page.locator(`#stage .pane[data-sec="${section}"]`)
        await expect(pane).toHaveClass(/show/)
        await expect
          .poll(async () => (await pane.innerText()).trim().length)
          .toBeGreaterThan(20)
      }
    }

    expect(runtimeErrors).toEqual([])
  })
})
