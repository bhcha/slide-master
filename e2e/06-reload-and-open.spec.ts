import { expect, test } from '@playwright/test'
import { mockFileSystemAPI, rand, reloadAndRestoreMock } from './helpers'

test.describe('시나리오 6: 새로고침 후 저장한 파일 불러오기', () => {
  test('저장 → 새로고침 → Open 후 모든 데이터가 복원된다', async ({ page }) => {
    await page.goto('/')
    await mockFileSystemAPI(page)

    // Deck에서 슬라이드 2개 생성 + 텍스트 입력 + 저장
    await page.getByRole('button', { name: 'Deck' }).click()
    const addBtn = page.getByRole('button', { name: '+ Add Slide' })
    await addBtn.click()
    await page.waitForTimeout(100)
    await addBtn.click()
    await page.waitForTimeout(100)

    const layoutDropdown = page.getByRole('combobox', { name: 'Layout' })

    // Slide 1: Header/Body/Footer
    await page.locator('text=1. No layout').click()
    await page.waitForTimeout(100)
    await layoutDropdown.selectOption('Header / Body / Footer')
    await page.waitForTimeout(150)
    const tag1 = rand()
    await page.getByRole('textbox', { name: 'Header Tag' }).fill(tag1)

    // Slide 2: Blank Canvas
    await page.locator('text=2. No layout').click()
    await page.waitForTimeout(100)
    await layoutDropdown.selectOption('Blank Canvas')
    await page.waitForTimeout(150)
    const content2 = rand()
    await page.getByRole('textbox', { name: 'Content' }).fill(content2)

    // Save
    await page.getByRole('button', { name: 'Save', exact: true }).first().click()
    await page.waitForTimeout(300)

    // 새로고침 + 모킹 복원
    await reloadAndRestoreMock(page)

    // Open
    await page.getByRole('button', { name: 'Open' }).click()
    await page.waitForTimeout(300)

    // 파일명 표시 확인
    await expect(page.locator('text=test-project.json')).toBeVisible()

    // 슬라이드 목록에 레이아웃 이름 + 텍스트 복원 확인
    await expect(page.locator('text=1. Header / Body / Footer')).toBeVisible()
    await expect(page.locator('text=2. Blank Canvas')).toBeVisible()

    // Slide 1 클릭해서 값 확인
    await page.locator('text=1. Header / Body / Footer').click()
    await page.waitForTimeout(100)
    await expect(page.getByRole('textbox', { name: 'Header Tag' })).toHaveValue(tag1)

    // Slide 2 클릭해서 값 확인
    await page.locator('text=2. Blank Canvas').click()
    await page.waitForTimeout(100)
    await expect(page.getByRole('textbox', { name: 'Content' })).toHaveValue(content2)
  })
})
