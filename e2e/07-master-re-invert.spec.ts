import { expect, test } from '@playwright/test'
import { flipAllToggles, getSavedData, mockFileSystemAPI, saveViaDropdown } from './helpers'

test.describe('시나리오 7: Master 레이아웃별 항목 다시 반대 설정 + 저장', () => {
  test('반전→반전 시 글로벌과 동일하면 오버라이드가 자동 제거된다', async ({ page }) => {
    await page.goto('/')
    await mockFileSystemAPI(page)
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await page.waitForTimeout(200)

    // === 1차 반전: Header 레이아웃 ===
    await page.getByRole('button', { name: 'Left' }).click()
    await page.getByRole('button', { name: 'Center' }).nth(1).click()
    await flipAllToggles(page)
    await saveViaDropdown(page)

    // 오버라이드가 존재함을 확인
    let data = await getSavedData(page) as any
    expect(data.master.layouts['header-body-footer'].frameOverrides).toBeTruthy()

    // === 2차 반전: 원래대로 되돌리기 ===
    await page.getByRole('button', { name: 'Center' }).first().click()
    await page.getByRole('button', { name: 'Between' }).click()
    await flipAllToggles(page)
    await saveViaDropdown(page)

    // 글로벌과 동일해졌으므로 오버라이드가 빈 객체이거나 frameOverrides가 없어야 함
    data = await getSavedData(page) as any
    const overrides = data.master.layouts['header-body-footer']?.frameOverrides
    const isEmpty = !overrides || Object.keys(overrides).length === 0
    expect(isEmpty).toBe(true)
  })
})
