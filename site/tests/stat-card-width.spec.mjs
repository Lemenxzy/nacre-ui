import { test, expect } from '@playwright/test'

const labels = {
  en: ['Messages to date', 'Chats handled', '123.5M'],
  'zh-cn': ['累计消息数', '接待量', '1.23 亿'],
  'zh-hk': ['累計訊息數', '接待量', '1.23 億'],
  ja: ['累計メッセージ数', '対応件数', '1.23億'],
}

// 页宽不变也可能裁掉半张卡。按浏览器实际排出来的文字范围，逐层检查卡片、示例和窗口。
async function visibleText(content) {
  return content.evaluate((root) => {
    const result = []
    for (const key of ['total', 'chats', 'abbreviated', 'count']) {
      const card = root.querySelector('[data-testid="stat-long-' + key + '"]')
      if (!card) return []
      const box = card.getBoundingClientRect()
      const frame = root.getBoundingClientRect()
      if (box.left < frame.left || box.right > frame.right || box.right > innerWidth) return [key, '卡片越界']
      for (const run of card.querySelectorAll('span.nsh-run')) {
        if (!run.innerText || getComputedStyle(run).visibility !== 'visible') continue
        const text = document.createRange()
        text.selectNodeContents(run)
        const ink = text.getBoundingClientRect()
        if (ink.left < box.left || ink.right > box.right || ink.top < box.top || ink.bottom > box.bottom) return [key, '文字越界', run.innerText]
        result.push(run.innerText)
      }
    }
    return result
  })
}

for (const [lang, [messages, chats, short]] of Object.entries(labels)) {
  for (const mobile of [true, false]) {
    test(`${lang} 指标卡长数字和标题完整 · ${mobile ? '手机' : '桌面'}`, async ({ browser, baseURL }) => {
      const page = await browser.newPage({ baseURL, isMobile: mobile, hasTouch: mobile, viewport: { width: mobile ? 390 : 1200, height: 900 } })
      try {
        await page.goto('/' + lang + '/playground/stat-card/?example=StatCardLongValue')
        const content = page.frameLocator('.bench iframe').getByTestId('site-bench-content')
        for (const width of mobile ? [390, 320, 360, 389, 391, 430, 390] : [1200]) {
          await page.setViewportSize({ width, height: 900 })
          await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
          await expect.poll(() => visibleText(content), { message: lang + ' ' + width }).toEqual([messages, '123,456,789', chats, '1,284', messages, short, chats, '1,284'])
        }
      } finally {
        await page.close()
      }
    })
  }
}
