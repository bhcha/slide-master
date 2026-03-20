import type { Page } from '@playwright/test'

/**
 * File System Access API를 모킹하여 메모리에 저장/불러오기를 수행한다.
 */
export async function mockFileSystemAPI(page: Page) {
  await page.evaluate(() => {
    window.__savedProjectData = null
    window.__mockFileName = 'test-project.json'

    const createMockHandle = (name: string) => ({
      name,
      getFile: async () =>
        new File(
          [JSON.stringify(window.__savedProjectData)],
          name,
          { type: 'application/json' },
        ),
      createWritable: async () => {
        let data = ''
        return {
          write: async (content: string) => { data = content },
          close: async () => { window.__savedProjectData = JSON.parse(data) },
        }
      },
    })

    window.__mockFileHandle = createMockHandle(window.__mockFileName)
    ;(window as any).showSaveFilePicker = async () => window.__mockFileHandle
    ;(window as any).showOpenFilePicker = async () => [window.__mockFileHandle]
  })
}

/** 저장된 프로젝트 데이터를 반환한다. */
export async function getSavedData(page: Page) {
  return page.evaluate(() => window.__savedProjectData)
}

/** 새로고침 후 모킹을 다시 주입한다. */
export async function reloadAndRestoreMock(page: Page) {
  const savedData = await page.evaluate(() => window.__savedProjectData)
  await page.reload()
  await page.waitForLoadState('networkidle')

  await page.evaluate((data) => {
    window.__savedProjectData = data
    window.__mockFileName = 'test-project.json'

    const createMockHandle = (name: string) => ({
      name,
      getFile: async () =>
        new File(
          [JSON.stringify(window.__savedProjectData)],
          name,
          { type: 'application/json' },
        ),
      createWritable: async () => {
        let d = ''
        return {
          write: async (content: string) => { d = content },
          close: async () => { window.__savedProjectData = JSON.parse(d) },
        }
      },
    })

    window.__mockFileHandle = createMockHandle(window.__mockFileName)
    ;(window as any).showSaveFilePicker = async () => window.__mockFileHandle
    ;(window as any).showOpenFilePicker = async () => [window.__mockFileHandle]
  }, savedData)
}

/** 모든 토글(borderRadius:999)을 클릭하여 반전한다. */
export async function flipAllToggles(page: Page) {
  const toggles = await page.locator('div[style*="border-radius: 999"]').all()
  for (const toggle of toggles) {
    await toggle.click()
    await page.waitForTimeout(80)
  }
  return toggles.length
}

/** 토글 상태(ON/OFF) 목록을 반환한다. */
export async function getToggleStates(page: Page) {
  const toggles = await page.locator('div[style*="border-radius: 999"]').all()
  const states: boolean[] = []
  for (const toggle of toggles) {
    const bg = await toggle.evaluate((el) => (el as HTMLElement).style.background)
    states.push(bg.includes('218'))
  }
  return states
}

/** Editor 패널의 Save ▼ 드롭다운에서 "Save" 클릭 */
export async function saveViaDropdown(page: Page) {
  await page.getByRole('button', { name: '▼', exact: true }).click()
  await page.waitForTimeout(150)
  await page.getByRole('button', { name: 'Save Keep layout overrides' }).click()
  await page.waitForTimeout(200)
}

/** 난수(1000~9999) 문자열을 반환 */
export function rand() {
  return (Math.floor(Math.random() * 9000) + 1000).toString()
}

// 글로벌 타입 확장
declare global {
  interface Window {
    __savedProjectData: any
    __mockFileName: string
    __mockFileHandle: any
  }
}
