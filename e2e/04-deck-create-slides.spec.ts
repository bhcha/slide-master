import { expect, test } from '@playwright/test'
import { mockFileSystemAPI } from './helpers'

test.describe('시나리오 4: Deck에 슬라이드 4개 생성 + 레이아웃 지정', () => {
  test('슬라이드 4개를 추가하고 각각 다른 레이아웃을 지정한다', async ({ page }) => {
    await page.goto('/')
    await mockFileSystemAPI(page)

    // Deck 탭으로 이동
    await page.getByRole('button', { name: 'Deck' }).click()

    // 슬라이드 4개 추가
    const addBtn = page.getByRole('button', { name: '+ Add Slide' })
    for (let i = 0; i < 4; i++) {
      await addBtn.click()
      await page.waitForTimeout(100)
    }

    const layouts = ['Header / Body / Footer', 'Title Only', 'Two Column', 'Blank Canvas']
    const layoutDropdown = page.getByRole('combobox', { name: 'Layout' })

    for (let i = 0; i < 4; i++) {
      // 슬라이드 클릭 (목록에서 i+1 번째)
      await page.locator(`text=${i + 1}. No layout`).click()
      await page.waitForTimeout(100)

      // 레이아웃 선택
      await layoutDropdown.selectOption(layouts[i])
      await page.waitForTimeout(150)
    }

    // 슬라이드 목록에 레이아웃 이름 표시 확인
    await expect(page.locator('text=1. Header / Body / Footer')).toBeVisible()
    await expect(page.locator('text=2. Title Only')).toBeVisible()
    await expect(page.locator('text=3. Two Column')).toBeVisible()
    await expect(page.locator('text=4. Blank Canvas')).toBeVisible()
  })
})
