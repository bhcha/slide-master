import { expect, test } from '@playwright/test'
import { flipAllToggles, getSavedData, mockFileSystemAPI, saveViaDropdown } from './helpers'

test.describe('시나리오 3: Master 레이아웃별 Frame 항목 반대 설정 + Save', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await mockFileSystemAPI(page)
    await page.getByRole('button', { name: 'Save', exact: true }).click()
    await page.waitForTimeout(200)
  })

  test('Header 레이아웃 — 모든 Frame 항목을 반전하고 저장', async ({ page }) => {
    // Header가 기본 선택
    // Align: Center → Left
    await page.getByRole('button', { name: 'Left' }).click()
    // Footer Align: Between → Center
    await page.getByRole('button', { name: 'Center' }).nth(1).click()
    // 모든 토글 반전
    await flipAllToggles(page)
    await saveViaDropdown(page)

    const data = await getSavedData(page) as any
    const hbf = data.master.layouts['header-body-footer']?.frameOverrides
    expect(hbf).toBeTruthy()
    expect(hbf.header.align).toBe('left')
    expect(hbf.header.borderBottom).toBe(false)
    expect(hbf.header.tag).toBeNull()
    expect(hbf.header.title).toBeNull()
    expect(hbf.header.subtitle).toEqual({ text: '' })
    expect(hbf.footer.borderTop).toBe(false)
    expect(hbf.footer.left).toBeNull()
    expect(hbf.footer.right).toBeNull()
    expect(hbf.narrationBar).toEqual({ text: '' })
  })

  test('Title 레이아웃 — 모든 Frame 항목을 반전하고 저장', async ({ page }) => {
    await page.getByRole('button', { name: 'Title' }).click()
    await page.waitForTimeout(200)

    // Align: Center → Left
    await page.getByRole('button', { name: 'Left' }).click()
    await flipAllToggles(page)
    await saveViaDropdown(page)

    const data = await getSavedData(page) as any
    const titleOnly = data.master.layouts['title-only']?.frameOverrides
    expect(titleOnly).toBeTruthy()
    expect(titleOnly.header.align).toBe('left')
    expect(titleOnly.header.tag).toBeNull()
    expect(titleOnly.header.title).toBeNull()
    expect(titleOnly.header.subtitle).toEqual({ text: '' })
    expect(titleOnly.narrationBar).toEqual({ text: '' })
  })

  test('Two Column 레이아웃 — 모든 Frame 항목을 반전하고 저장', async ({ page }) => {
    await page.getByRole('button', { name: 'Two Col' }).click()
    await page.waitForTimeout(200)

    await page.getByRole('button', { name: 'Left' }).click()
    await page.getByRole('button', { name: 'Center' }).nth(1).click()
    await flipAllToggles(page)
    await saveViaDropdown(page)

    const data = await getSavedData(page) as any
    const twocol = data.master.layouts['two-column']?.frameOverrides
    expect(twocol).toBeTruthy()
    expect(twocol.header.tag).toBeNull()
    expect(twocol.footer.left).toBeNull()
    expect(twocol.narrationBar).toEqual({ text: '' })
  })

  test('Blank Canvas 레이아웃 — Narration Bar를 반전하고 저장', async ({ page }) => {
    await page.getByRole('button', { name: 'Blank' }).click()
    await page.waitForTimeout(200)

    await flipAllToggles(page)
    await saveViaDropdown(page)

    const data = await getSavedData(page) as any
    const blank = data.master.layouts['blank-canvas']?.frameOverrides
    expect(blank).toBeTruthy()
    expect(blank.narrationBar).toEqual({ text: '' })
  })
})
