import { expect, test } from '@playwright/test'

const labels = {
  en: ['Auto reply', 'Changes apply right away.', 'Night shift', '10 hours a night, AI answers first', 'Jason Ho', 'Flag', 'Delete'],
  'zh-cn': ['自动回复', '改了马上生效。', '夜间接待', '每晚共 10 小时，由 AI 先回复', '何俊杰', '标记', '删除'],
  'zh-hk': ['自動回覆', '改了馬上生效。', '夜間接待', '每晚共 10 小時，由 AI 先回覆', '何俊傑', '標記', '刪除'],
  ja: ['自動返信', '変更はすぐに反映されます。', '夜間対応', '毎晩 10 時間、まず AI が返信', '高橋 健', 'フラグ', '削除'],
}

// 静止帧里第二行已左滑。头像随手势移走，姓名和展开的两个操作都应留在画面内。
for (const [lang, text] of Object.entries(labels)) {
  test(`${lang} 画廊只读画面的标题、说明和左滑操作都在卡片内`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/' + lang + '/playground/')
    const scenes = { 'form-group': text.slice(0, 2), 'time-field': text.slice(2, 4), 'touch-swipe-row': text.slice(4) }
    for (const width of [320, 321, 336, 360, 390, 1200]) {
      await page.setViewportSize({ width, height: 880 })
      for (const [key, labels] of Object.entries(scenes)) {
        const stage = page.locator(`li[data-key="${key}"] .tile-stage`)
        const visible = await stage.evaluate((frame, labels) => {
          const bounds = frame.getBoundingClientRect()
          return labels.filter((text) => [...frame.querySelectorAll('.n-run')].some((run) => {
            if (run.textContent !== text || getComputedStyle(run).visibility !== 'visible') return false
            const range = document.createRange()
            range.selectNodeContents(run)
            const box = range.getBoundingClientRect()
            return box.width > 0 && box.left >= bounds.left && box.right <= bounds.right && box.top >= bounds.top && box.bottom <= bounds.bottom
          }))
        }, labels)
        expect.soft(visible, lang + ' ' + width + ' ' + key).toEqual(labels)
      }
    }
  })
}

// 操作在文字上方，单看整格的宽度仍可能漏掉半句话。测静止帧，不检查滑动中短暂经过的遮挡。
for (const lang of ['en', 'ja']) {
  test(`${lang} 左滑行展开后，保证金问题的问号留在按钮左边`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/' + lang + '/playground/')
    const row = page.locator('li[data-key="touch-swipe-row"] .tile-stage')
    for (const width of [320, 360, 390]) {
      await page.setViewportSize({ width, height: 880 })
      const result = await row.evaluate((stage, [name, action]) => {
        const runs = [...stage.querySelectorAll('.n-run')]
        const question = runs[runs.findIndex((el) => el.textContent === name) + 1]
        const button = runs.find((el) => el.textContent === action && getComputedStyle(el).visibility === 'visible')
        const range = document.createRange()
        range.selectNodeContents(question)
        const edge = button.parentElement.parentElement.getBoundingClientRect().left
        return { text: question.textContent, gap: edge - range.getBoundingClientRect().right }
      }, labels[lang].slice(4, 6))
      expect(result.text).toMatch(/[?？]$/)
      expect(result.gap, lang + ' ' + width).toBeGreaterThanOrEqual(8)
    }
  })
}
