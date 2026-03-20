import { expect, test } from '@playwright/test'
import { getSavedData, mockFileSystemAPI } from './helpers'

test.describe('시나리오 2: 저장하기', () => {
  test('Save 클릭 시 프로젝트 파일이 정상 저장된다', async ({ page }) => {
    await page.goto('/')
    await mockFileSystemAPI(page)

    // Save 클릭
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(page.locator('text=test-project.json')).toBeVisible()

    // 저장된 데이터 검증
    const data = await getSavedData(page) as any
    expect(data).toBeTruthy()
    expect(data.version).toBe(2)
    expect(data.master).toBeTruthy()
    expect(data.deck).toBeTruthy()
    expect(data.css).toBeTruthy()
    expect(data.deck.slides).toHaveLength(0)
  })
})
