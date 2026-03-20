import { expect, test } from '@playwright/test'

test.describe('시나리오 1: New + Master/Deck 탭 전환', () => {
  test('New 클릭 후 Master/Deck 탭 전환이 정상 동작한다', async ({ page }) => {
    await page.goto('/')

    // New 클릭
    await page.getByRole('button', { name: 'New' }).click()
    await expect(page.locator('text=Untitled')).toBeVisible()

    // Master 탭 확인 (기본)
    await page.getByRole('button', { name: 'Master' }).click()
    await expect(page).toHaveURL(/.*#\/master/)
    await expect(page.locator('text=Slide Master Preview')).toBeVisible()

    // Deck 탭 전환
    await page.getByRole('button', { name: 'Deck' }).click()
    await expect(page).toHaveURL(/.*#\/deck/)
    await expect(page.locator('text=No slides yet')).toBeVisible()

    // 다시 Master 탭으로 복귀
    await page.getByRole('button', { name: 'Master' }).click()
    await expect(page).toHaveURL(/.*#\/master/)
    await expect(page.locator('text=Slide Master Preview')).toBeVisible()
  })
})
