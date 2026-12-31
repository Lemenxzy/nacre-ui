import { expect, test } from '@playwright/test'
import { settled } from './settled.mjs'

const snapshot = (bar) => bar.evaluate((view) => {
  const bounds = view.getBoundingClientRect()
  const chips = view.querySelectorAll('[data-testid^="filter-chip-"],[data-testid="filter-more"]')
  return {
    height: bounds.height,
    visible: [...chips].map((chip) => {
      const box = chip.getBoundingClientRect()
      return [chip.dataset.testid, chip.innerText, box.left - bounds.left, box.top - bounds.top, box.width]
    }),
  }
})

for (const lang of ['en', 'zh-cn', 'zh-hk', 'ja']) {
  test(`${lang} 没改条件反复收起，筛选项、计数、位置和栏高不变`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, isMobile: true, hasTouch: true, viewport: { width: 390, height: 900 } })
    try {
      await page.goto('/' + lang + '/playground/filter/?example=FilterBarOverflow')
      const frame = page.frameLocator('.bench iframe')
      const bar = frame.getByTestId('filter-overflow').getByTestId('record-filter-bar')
      const more = bar.getByTestId('filter-more')
      await expect(more).toBeVisible()
      const sizes = new Set()
      for (const width of [390, 320, 430, 530, 390]) {
        await page.setViewportSize({ width, height: 900 })
        await settled(frame)
        const initial = await snapshot(bar)
        sizes.add(initial.visible.length)
        if (lang === 'en' && width === 390) expect(initial.visible.map((item) => item[1])).toEqual(['Agent', 'Tags', 'More 7'])
        for (let round = 0; round < 2; round++) {
          await more.tap()
          await expect(bar.locator('[data-testid^="filter-chip-"]')).toHaveCount(9)
          await settled(frame)
          await more.tap()
          await settled(frame)
          const closed = await snapshot(bar)
          expect.soft(closed, lang + ' ' + width + ' 第 ' + (round + 1) + ' 次收起').toEqual(initial)
        }
      }
      expect(sizes.size).toBeGreaterThan(1)
    } finally {
      await page.close()
    }
  })
}
