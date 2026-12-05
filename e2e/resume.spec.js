import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

test.describe('resume download', () => {
  test('downloads the Personal_Doc resume from the contact section', async ({ page }) => {
    await page.goto('/')

    const link = page.getByRole('link', { name: 'Resume', exact: true })
    await link.scrollIntoViewIfNeeded()
    await expect(link).toBeVisible()

    const downloadName = await link.getAttribute('download')
    expect(downloadName).toMatch(/\.pdf$/i)

    const [download] = await Promise.all([page.waitForEvent('download'), link.click()])

    expect(download.suggestedFilename()).toBe(downloadName)
    const downloadPath = await download.path()
    expect(downloadPath).toBeTruthy()

    const buffer = await readFile(downloadPath)
    expect(buffer.subarray(0, 5).toString()).toBe('%PDF-')
    expect(buffer.length).toBeGreaterThan(10_000)
  })
})
