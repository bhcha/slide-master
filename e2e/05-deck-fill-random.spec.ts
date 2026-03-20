import { expect, test } from '@playwright/test'
import { getSavedData, mockFileSystemAPI, rand } from './helpers'

test.describe('시나리오 5: Deck 슬라이드 텍스트에 난수 입력 + 저장', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await mockFileSystemAPI(page)

    // Deck으로 이동, 슬라이드 4개 생성 + 레이아웃 지정
    await page.getByRole('button', { name: 'Deck' }).click()
    const addBtn = page.getByRole('button', { name: '+ Add Slide' })
    for (let i = 0; i < 4; i++) {
      await addBtn.click()
      await page.waitForTimeout(100)
    }

    const layouts = ['Header / Body / Footer', 'Title Only', 'Two Column', 'Blank Canvas']
    const layoutDropdown = page.getByRole('combobox', { name: 'Layout' })
    for (let i = 0; i < 4; i++) {
      await page.locator(`text=${i + 1}. No layout`).click()
      await page.waitForTimeout(100)
      await layoutDropdown.selectOption(layouts[i])
      await page.waitForTimeout(150)
    }
  })

  test('각 슬라이드의 텍스트 슬롯에 난수를 입력하고 저장한다', async ({ page }) => {
    const layoutDropdown = page.getByRole('combobox', { name: 'Layout' })

    // --- Slide 1: Header/Body/Footer ---
    await page.locator('text=1. Header / Body / Footer').click()
    await page.waitForTimeout(100)
    await page.getByRole('textbox', { name: 'Header Tag' }).fill(rand())
    await page.getByRole('textbox', { name: 'Header Title' }).fill(rand())
    await page.getByRole('textbox', { name: 'Header Subtitle' }).fill(rand())
    await page.getByRole('textbox', { name: 'Footer Left' }).fill(rand())
    await page.getByRole('textbox', { name: 'Footer Right' }).fill(rand())
    await page.getByRole('textbox', { name: 'Body' }).fill(rand())
    await page.getByRole('textbox', { name: 'Narration' }).fill(rand())

    // --- Slide 2: Title Only ---
    await page.locator('text=2. Title Only').click()
    await page.waitForTimeout(100)
    await page.getByRole('textbox', { name: 'Tag' }).fill(rand())
    await page.getByRole('textbox', { name: 'Title', exact: true }).fill(rand())
    await page.getByRole('textbox', { name: 'Subtitle' }).fill(rand())
    await page.getByRole('textbox', { name: 'Narration' }).fill(rand())

    // --- Slide 3: Two Column ---
    await page.locator('text=3. Two Column').click()
    await page.waitForTimeout(100)
    await page.getByRole('textbox', { name: 'Header Tag' }).fill(rand())
    await page.getByRole('textbox', { name: 'Header Title' }).fill(rand())
    await page.getByRole('textbox', { name: 'Header Subtitle' }).fill(rand())
    await page.getByRole('textbox', { name: 'Footer Left' }).fill(rand())
    await page.getByRole('textbox', { name: 'Footer Right' }).fill(rand())
    await page.getByRole('textbox', { name: 'Left Column' }).fill(rand())
    await page.getByRole('textbox', { name: 'Right Column' }).fill(rand())
    await page.getByRole('textbox', { name: 'Narration' }).fill(rand())

    // --- Slide 4: Blank Canvas ---
    await page.locator('text=4. Blank Canvas').click()
    await page.waitForTimeout(100)
    await page.getByRole('textbox', { name: 'Content' }).fill(rand())
    await page.getByRole('textbox', { name: 'Narration' }).fill(rand())

    // 저장
    await page.getByRole('button', { name: 'Save', exact: true }).first().click()
    await page.waitForTimeout(300)

    // 검증
    const data = await getSavedData(page) as any
    expect(data.deck.slides).toHaveLength(4)

    const s1 = data.deck.slides[0]
    expect(s1.layoutId).toBe('header-body-footer')
    expect(Object.keys(s1.slots).length).toBeGreaterThanOrEqual(6)

    const s2 = data.deck.slides[1]
    expect(s2.layoutId).toBe('title-only')
    expect(s2.slots.title).toBeTruthy()

    const s3 = data.deck.slides[2]
    expect(s3.layoutId).toBe('two-column')
    expect(s3.slots.leftPrompt).toBeTruthy()
    expect(s3.slots.rightPrompt).toBeTruthy()

    const s4 = data.deck.slides[3]
    expect(s4.layoutId).toBe('blank-canvas')
    expect(s4.slots.contentPrompt).toBeTruthy()
  })
})
