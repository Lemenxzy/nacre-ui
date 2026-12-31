import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'

for (const en of [false, true]) {
  const prefix = en ? '/en' : '/zh-cn'
  const locale = en ? 'en' : 'zh-CN'
  test(`${locale} 首页可直达画廊、组件分类和 AI 资料`, async ({ page, request }) => {
    await page.goto(prefix + '/')
    await expect(page.locator('h1 .hero-pitch')).toHaveText(en ? /components in TSX.*powered by Rust/i : /TSX 写组件.*Rust 驱动原生体验/)
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /TSX.*Rust/)
    await expect(page.locator('.hero-primary')).toHaveAttribute('href', prefix + '/playground/')
    const resources = page.locator('.ai-links')
    await expect(resources.getByRole('link', { name: en ? 'AI & MCP' : 'AI 与 MCP', exact: true })).toHaveAttribute('href', prefix + '/guides/ai/')
    await expect(resources.getByRole('link', { name: en ? /changelog/i : /更新日志/ })).toHaveCount(0)
    const version = page.locator('.hero-summary').getByRole('link', { name: en ? /^v\d+\.\d+\.\d+ changelog$/ : /^v\d+\.\d+\.\d+ 更新日志$/ })
    await expect(version).toHaveAttribute('href', prefix + '/guides/changelog/')
    const index = en ? 'llms.en.txt' : 'llms.txt'
    for (const file of [index, 'generated/catalog.json']) {
      await expect(page.locator(`.ai-links a[href="/${file}"]`)).toBeVisible()
      expect(await (await request.get('/' + file)).text()).toBe(readFileSync('../docs/' + file, 'utf8'))
    }
    await expect(page.locator('.home-catalog').getByRole('link', { name: en ? 'All components' : '全部组件' })).toHaveAttribute('href', prefix + '/components/')
    await page.locator('.category-link').first().click()
    await expect(page.locator('.catalog-layout section:target')).toBeVisible()
  })

  test(`${locale} Web 文档复制的是整页 Markdown，含实际示例与 API`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    for (const [route, key] of [['components/field', 'field'], ['guides/ai', 'ai']]) {
      await page.goto(`${prefix}/${route}/`)
      await page.getByRole('button', { name: en ? 'Copy for AI' : '复制给 AI' }).click()
      const md = readFileSync(`../docs/md${en ? '/en' : ''}/${key}.md`, 'utf8')
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(md)
    }
  })
}

test('点击首页预览图即可运行真实控件', async ({ page }) => {
  await page.goto('/zh-cn/')
  let resume
  const loading = new Promise(resolve => { resume = resolve })
  await page.route('**/runtime/?**', async route => {
    await loading
    await route.continue()
  })
  await page.locator('.poster-img').click()
  try {
    await expect(page.locator('.home-lab iframe')).toHaveCount(1)
    await expect(page.locator('.poster-img')).toBeVisible()
  } finally { resume() }
  await expect(page.frameLocator('.home-lab iframe').getByTestId('site-select-sample')).toBeVisible()
  await expect(page.locator('.home-lab .poster')).toBeHidden()
})

test('滚动到示例即可填写邀请，重置和提交都会清空邮箱', async ({ page }) => {
  await page.goto('/zh-cn/')
  const lab = page.locator('.home-lab')
  await expect(lab.locator('iframe')).toHaveCount(0)
  await page.mouse.wheel(0, await lab.evaluate(el => el.offsetTop - 80))
  const card = lab.frameLocator('iframe')
  const email = card.getByRole('textbox', { name: '邮箱' })
  const submit = card.getByRole('button', { name: '创建邀请' })
  await expect(submit).toBeDisabled()
  await email.fill('alex@')
  await expect(submit).toBeDisabled()
  await email.fill('alex@example.com')
  await expect(submit).toBeEnabled()
  await card.getByRole('button', { name: '重置' }).click()
  await expect(email).toHaveValue('')
  await email.fill('alex@example.com')
  await submit.click()
  await expect(card.getByRole('heading', { name: '邀请已创建' })).toBeVisible()
  await expect(email).toHaveValue('')
  await expect(submit).toBeDisabled()
  await lab.getByRole('radio', { name: 'TSX' }).check()
  const imports = lab.getByRole('button', { name: '导入与数据' })
  await imports.click()
  await expect(lab.getByText('const LANGS = [', { exact: true })).toBeVisible()
  await imports.click()
  await expect(lab.getByText('const LANGS = [', { exact: true })).toBeHidden()
})

test('邀请卡可搜索团队、核对权限和邀请摘要，重置后恢复默认值', async ({ page }) => {
  await page.goto('/en/#workbench')
  const card = page.frameLocator('.home-lab iframe')
  const team = card.getByRole('combobox', { name: 'Team' })
  await team.click()
  await card.getByRole('textbox', { name: 'Team' }).fill('Res')
  await expect(card.getByRole('option')).toHaveCount(1)
  await card.getByRole('option', { name: 'Research' }).click()
  await card.getByRole('radio', { name: 'Admin' }).click()
  await expect(card.getByText('Can manage members and permissions.')).toBeVisible()
  await card.getByRole('switch').click()
  const email = card.getByRole('textbox', { name: 'Email' })
  await email.fill('lee@')
  await email.press('Tab')
  await expect(card.getByText('Enter a valid email address.')).toBeVisible()
  await email.fill('lee@example.com')
  await card.getByRole('button', { name: 'Create invitation' }).click()
  const summary = card.getByText('lee@example.com, Research, Admin, English, No expiry')
  await expect(summary).toBeVisible()
  await card.getByRole('button', { name: 'Reset' }).click()
  await expect(summary).toBeHidden()
  await team.click()
  await expect(card.getByRole('option', { name: 'Support', selected: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(card.getByRole('radio', { name: 'Member' })).toBeChecked()
  await expect(card.getByRole('switch')).toBeChecked()
})

test('统计按周期和渠道联动，主题调节保留筛选并应用到下一张卡', async ({ page }) => {
  await page.goto('/en/?sample=segmented#workbench')
  const lab = page.locator('.home-lab')
  const card = lab.frameLocator('iframe')
  const height = lab.getByRole('slider', { name: 'Control height' })
  const channel = card.getByRole('combobox', { name: 'Channel' })
  await expect(card.getByText('261', { exact: true })).toBeVisible()
  await card.getByRole('radio', { name: 'This week' }).click()
  await expect(card.getByText('2127', { exact: true })).toBeVisible()
  await channel.click()
  await card.getByRole('option', { name: 'Email' }).click()
  await expect(card.getByText('425', { exact: true })).toBeVisible()
  const initial = (await channel.boundingBox()).height
  await height.press('End')
  await expect.poll(async () => (await channel.boundingBox()).height).toBeGreaterThan(initial)
  await card.getByRole('radio', { name: 'Today' }).click()
  await expect(card.getByText('53', { exact: true })).toBeVisible()
  await lab.getByRole('radio', { name: 'Button', exact: true }).check()
  await expect(height).toHaveValue('44')
  const save = card.getByRole('button', { name: 'Save', exact: true })
  await expect(save).toBeVisible()
  await expect.poll(async () => (await save.boundingBox()).height).toBe(44)
})

for (const mode of ['desktop', 'touch']) {
  test(`${mode} 邀请卡和欢迎语的控件间距随滑块变化并可还原`, async ({ browser, baseURL }) => {
    const touch = mode === 'touch'
    const page = await browser.newPage({ baseURL, hasTouch: touch })
    await page.goto(`/zh-cn/?mode=${mode}#workbench`)
    const lab = page.locator('.home-lab')
    const card = lab.frameLocator('iframe')
    const space = lab.getByRole('slider', { name: '元素间距' })
    const button = name => card.getByRole('button', { name, exact: true })
    const field = name => card.getByRole(touch ? 'button' : 'combobox', { name })
    const distance = (first, second, vertical = false) => async () => {
      const [a, b] = await Promise.all([first.boundingBox(), second.boundingBox()])
      return Math.round(vertical ? b.y - a.y - a.height : b.x - a.x - a.width)
    }
    const fields = distance(field('语言'), field('团队'))
    const actions = touch ? distance(button('创建邀请'), button('重置'), true) : distance(button('重置'), button('创建邀请'))
    await expect(button('重置')).toBeVisible()
    await space.press('Home')
    await expect.poll(fields).toBe(4)
    await expect.poll(actions).toBe(touch ? 8 : 4)
    await space.press('End')
    await expect.poll(fields).toBe(24)
    await expect.poll(actions).toBe(14)
    await lab.getByRole('radio', { name: 'Button', exact: true }).check()
    await expect(button('保存')).toBeVisible()
    const editor = distance(button('撤销'), button('保存'))
    await expect.poll(editor).toBe(14)
    await lab.getByRole('button', { name: '还原默认值' }).click()
    await expect.poll(editor).toBe(8)
    await page.close()
  })

  test(`${mode} 柱形和底轨随主题变化，保留周期、数值和命中位置`, async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, hasTouch: mode === 'touch' })
    await page.goto(`/zh-cn/?mode=${mode}&sample=segmented#workbench`)
    const lab = page.locator('.home-lab')
    const card = lab.frameLocator('iframe')
    const first = card.getByTestId('report-chart-column-0')
    const next = card.getByTestId('report-chart-column-1')
    const bar = card.getByTestId('report-chart-column-0-bar')
    const gap = async () => {
      const a = await first.boundingBox()
      return Math.round((await next.boundingBox()).x - a.x - a.width)
    }
    const radius = lab.getByRole('slider', { name: '控件圆角' })
    const space = lab.getByRole('slider', { name: '元素间距' })
    await card.getByRole('radio', { name: '本周' }).click()
    await expect(card.getByText('2127', { exact: true })).toBeVisible()
    await expect.poll(gap).toBe(6)
    await space.press('End')
    await expect.poll(gap).toBe(12)
    await radius.press('Home')
    await expect(bar).toHaveCSS('border-top-left-radius', '0px')
    await expect(bar.locator('..')).toHaveCSS('border-top-left-radius', '0px')
    await space.press('Home')
    await expect.poll(gap).toBe(2)
    await radius.press('End')
    await expect(bar).toHaveCSS('border-top-left-radius', mode === 'desktop' ? '18px' : '15px')
    await expect(bar.locator('..')).toHaveCSS('border-top-left-radius', mode === 'desktop' ? '18px' : '15px')
    if (mode === 'desktop') {
      await next.hover()
      await expect(card.getByLabel('23日，278', { exact: true })).toBeVisible()
    }
    await lab.getByRole('button', { name: '还原默认值' }).click()
    await expect.poll(gap).toBe(6)
    await expect(bar).toHaveCSS('border-top-left-radius', '8px')
    await expect(card.getByRole('radio', { name: '本周' })).toBeChecked()
    await expect(card.getByText('2127', { exact: true })).toBeVisible()
    await page.close()
  })
}

test('欢迎语实时预览，撤销区分当前草稿和已保存版本', async ({ page }) => {
  await page.goto('/en/?sample=button#workbench')
  const card = page.frameLocator('.home-lab iframe')
  const message = card.getByRole('textbox', { name: 'Message', exact: true })
  const agent = card.getByRole('textbox', { name: 'Agent name' })
  const save = card.getByRole('button', { name: 'Save', exact: true })
  const undo = card.getByRole('button', { name: 'Undo' })
  await expect(undo).toBeDisabled()
  await message.fill('  ')
  await expect(save).toBeDisabled()
  await message.fill('Hello there!')
  await expect(card.getByText('Hello there!', { exact: true })).toBeVisible()
  await save.click()
  await expect(save).toBeDisabled()
  await agent.fill('Iris')
  await message.fill('Welcome aboard.')
  await save.click()
  const hint = card.getByTestId('demo-reply-hint')
  await expect(hint).toHaveText('No new changes')
  await message.fill('Draft')
  await expect(hint).toHaveText('Saved versions 2')
  await undo.click()
  await expect(message).toHaveValue('Welcome aboard.')
  await expect(agent).toHaveValue('Iris')
  await undo.click()
  await expect(message).toHaveValue('Hello there!')
  await expect(agent).toHaveValue('Maya')
  await expect(save).toBeDisabled()
})

test('窄屏邀请卡换行后标题和重置按钮都在预览范围内', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 320, height: 860 }, isMobile: true, hasTouch: true })
  await page.goto('/en/#workbench')
  const frame = page.locator('.home-lab iframe')
  const card = frame.contentFrame()
  const title = card.getByRole('heading', { name: 'Invite a member' })
  const reset = card.getByRole('button', { name: 'Reset' })
  await expect(reset).toBeVisible()
  await expect.poll(async () => {
    const box = await frame.boundingBox()
    const last = await reset.boundingBox()
    return (await title.boundingBox()).y >= box.y && last.y + last.height <= box.y + box.height
  }).toBe(true)
  await page.close()
})

test('直达示例时遵循省流量设置，按需加载邀请卡', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: { saveData: true } }))
  await page.goto('/en/#workbench')
  await expect(page.locator('.poster-img')).toBeInViewport()
  await expect(page.locator('.home-lab iframe')).toHaveCount(0)
  await page.getByRole('button', { name: 'Run example' }).click()
  await expect(page.frameLocator('iframe').getByRole('textbox', { name: 'Email' })).toBeVisible()
})

for (const en of [false, true]) {
  const prefix = en ? '/en' : '/zh-cn'
  test(`${en ? 'en' : 'zh-CN'} 切示例后可独立复制 TSX、整页文档和 MCP 地址`, async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(prefix + '/')
    const lab = page.locator('.home-lab')
    await lab.getByRole('radio', { name: 'TSX' }).check()
    const clipboard = () => page.evaluate(() => navigator.clipboard.readText())
    for (const [key, name] of [['select', 'SelectMenu'], ['segmented', 'Segmented'], ['button', 'Button']]) {
      await lab.getByRole('radio', { name, exact: true }).check()
      const md = readFileSync(`../docs/md${en ? '/en' : ''}/${key}.md`, 'utf8')
      const source = await lab.locator('pre:visible').textContent()
      expect(source).toContain("from 'nacre-ui'")
      expect(md).toContain(source)
      const code = lab.getByRole('button', { name: en ? 'Copy code' : '复制代码' })
      await code.click()
      await expect.poll(clipboard).toBe(source + '\n')
      await expect(lab.getByRole('button', { name: en ? 'Copied' : '已复制' })).toBeVisible()
      await lab.getByRole('button', { name: en ? 'Copy for AI' : '复制给 AI' }).click()
      await expect.poll(clipboard).toBe(md)
    }
    await lab.getByRole('link', { name: /Read API|查看 API/ }).click()
    await page.getByRole('button', { name: en ? 'Copy MCP URI' : '复制 MCP 地址' }).click()
    await expect.poll(clipboard).toBe(`nacre://docs/${en ? 'en' : 'zh-CN'}/button`)
  })
}

test('剪贴板拒绝写入时保留代码与复制入口，可手动复制', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('Denied'))
  })
  await page.goto('/zh-cn/')
  await page.getByRole('radio', { name: 'TSX' }).check()
  const copy = page.getByRole('button', { name: '复制代码' })
  await copy.click()
  await expect(page.getByText(/未能写入剪贴板/)).toBeVisible()
  await expect(copy).toBeEnabled()
  expect(await page.evaluate(() => getSelection()?.toString())).toContain('function InviteCard')
})

test('组件索引按组件、示例与旧名查找，清空时恢复分类', async ({ page }) => {
  await page.goto('/zh-cn/')
  const filter = page.getByRole('searchbox', { name: '筛选组件' })
  for (const [query, key] of [['selectmenu', 'select'], ['ButtonUsage', 'button'], ['chat-composer', 'composer']]) {
    await filter.fill(query)
    const result = page.locator(`.category-grid a[href="/zh-cn/components/${key}/"]`)
    await expect(result).toBeVisible()
    if (key === 'select') await expect(result).toHaveText('SelectMenu')
  }
  await filter.fill('missing-xyz')
  await expect(page.getByText(/没有匹配项/)).toBeVisible()
  await filter.clear()
  await expect(page.locator('.category-link').first()).toBeVisible()
})

test('慢帧下光流与贝壳能暂停、恢复，搜索和减少动态效果时停绘', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    if (!window.WebGL2RenderingContext) return
    // 放大帧间隔触发降级，避免依赖测试机的显卡速度。保留真实渲染，只统计封面绘制。
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) => raf((now) => callback(now * 10))
    window.heroDraws = { drawArrays: 0, drawElements: 0 }
    for (const method of ['drawArrays', 'drawElements']) {
      const draw = WebGL2RenderingContext.prototype[method]
      WebGL2RenderingContext.prototype[method] = function (...args) {
        if (this.canvas.closest?.('.nacre-hero')) window.heroDraws[method]++
        return draw.apply(this, args)
      }
    }
  })
  await page.goto('/zh-cn/')
  if (!await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) {
    await expect(page.locator('[data-motion]')).toBeHidden()
    return
  }
  const pause = page.getByRole('button', { name: '暂停动画' })
  const play = page.getByRole('button', { name: '播放动画' })
  const paints = () => page.evaluate(async () => {
    // 切换状态时允许一次静态重绘，只观察之后的连续帧。
    await new Promise(requestAnimationFrame)
    const { drawArrays, drawElements } = window.heroDraws
    for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame)
    return [window.heroDraws.drawArrays - drawArrays, window.heroDraws.drawElements - drawElements]
  })
  const expectPlaying = () => expect.poll(async () => Math.min(...(await paints()))).toBeGreaterThan(1)
  await expectPlaying()
  await pause.click()
  await expect(play).toBeVisible()
  expect(await paints()).toEqual([0, 0])
  await play.click()
  await expect(pause).toBeVisible()
  await expectPlaying()
  await page.keyboard.press('ControlOrMeta+k')
  await expect(page.locator('site-search input')).toBeVisible()
  expect(await paints()).toEqual([0, 0])
  await page.keyboard.press('Escape')
  await expectPlaying()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(play).toBeVisible()
  expect(await paints()).toEqual([0, 0])
})

test('浏览器没有 WebGL 时显示静态封面，文档和代码仍可使用', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args)
    }
  })
  await page.goto('/zh-cn/')
  await expect(page.locator('[data-motion]')).toBeHidden()
  await expect(page.locator('.nacre-hero canvas')).toHaveCSS('background-image', /nacre-shell\.webp/)
  await page.getByRole('radio', { name: 'TSX' }).check()
  await expect(page.locator('.lab-code:visible pre:visible')).toContainText('InviteCard')
  await expect(page.locator('.home-lab').getByRole('link', { name: '查看 API' })).toHaveAttribute('href', '/zh-cn/components/select/')
})

test('看板停在 16:00，指针和方向键换小时，图下的读数跟着换，切到昨天整块换数', async ({ page }) => {
  await page.goto('/zh-cn/')
  const featured = page.locator('.home-featured')
  const plot = featured.getByRole('slider', { name: '按小时查看会话量与满意度' })
  const read = featured.locator('.board-read')
  await expect(read).toContainText('16:00')
  await expect(read).toContainText('▼ 低于目标 4 个百分点')
  const box = await plot.boundingBox()
  await plot.hover({ position: { x: 45, y: box.height / 2 } })
  await expect(read).toContainText('08:00')
  await expect(read).toContainText('高于目标 7 个百分点')
  await plot.press('ArrowRight')
  await expect(plot).toHaveAttribute('aria-valuetext', '09:00 会话量 48 网页 19 应用内 14 电话 10 邮件 5 满意度 91% 高于目标 6 个百分点')
  await plot.press('End')
  await expect(plot).toHaveAttribute('aria-valuenow', '11')
  await featured.getByRole('button', { name: '昨天' }).click()
  await expect(featured.locator('[data-kpi=volume] b')).toHaveText('686')
  await expect(read).toContainText('19:00')
  await expect(featured.getByRole('img', { name: /渠道占比 网页 39%/ })).toBeVisible()
  // 名次跟着换：昨天 Leo 第一，只有 Alex 没达标
  const top = async (name) => (await featured.locator(`[data-agent=${name}]`).boundingBox()).y
  await expect.poll(async () => await top('Leo') < await top('Maya')).toBe(true)
  await expect(featured.locator('[data-agent][data-miss]')).toHaveText(/Alex.*80%.*低于目标/)
  await featured.getByRole('link', { name: '全部图表' }).click()
  await expect(page).toHaveURL(/\/zh-cn\/components\/#/)
  await expect(page.locator('[data-key=combo-chart]')).toBeVisible()
  await expect(page.locator('[data-key=button]')).toBeHidden()
})

// 四格一排时：半屏窗口、横放平板，和刚放得下右栏的宽度
for (const locale of ['zh-cn', 'zh-hk', 'en', 'ja']) {
  test(`${locale} 看板的四个指标在 912、1024、1240 宽时，都在自己的格子里，不挤进留白`, async ({ page }) => {
    await page.goto(`/${locale}/`)
    const board = page.locator('.home-featured')
    for (const day of [0, 1]) {
      await board.locator(`[data-day="${day}"]`).click()
      await expect(board.locator('[data-kpi=volume] b')).toHaveText(day ? '686' : '776')
      for (const width of [912, 1024, 1240]) {
        await page.setViewportSize({ width, height: 900 })
        const outside = await board.locator('.board-kpi').evaluateAll((cells) => cells.flatMap((cell) => {
          const edge = cell.getBoundingClientRect().right - parseFloat(getComputedStyle(cell).paddingRight)
          return [...cell.querySelectorAll('.board-label, b, .board-than, .board-spark')].flatMap((part) => {
            const range = document.createRange()
            range.selectNodeContents(part)
            return range.getBoundingClientRect().right > edge + .5 ? [part.textContent || '迷你线'] : []
          })
        }))
        expect(outside, `${locale} ${width} 第 ${day} 天`).toEqual([])
      }
    }
  })
}

test('主题参数即时改变组件，切换视图、外观和重置都保留输入', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/zh-cn/#workbench')
  const lab = page.locator('.home-lab')
  const card = lab.frameLocator('iframe')
  const email = card.getByRole('textbox', { name: '邮箱' })
  const create = card.getByRole('button', { name: '创建邀请' })
  const height = lab.getByRole('slider', { name: '控件高度' })
  await email.fill('lee@example.com')
  await card.getByRole('radio', { name: '访客' }).click()
  const initial = (await create.boundingBox()).height
  await height.press('End')
  await expect.poll(async () => (await create.boundingBox()).height).toBeGreaterThan(initial)
  await lab.getByRole('slider', { name: '控件圆角' }).press('Home')
  await lab.getByRole('slider', { name: '元素间距' }).press('End')
  await lab.getByRole('slider', { name: '输入框内边距' }).press('End')
  await lab.getByRole('button', { name: '复制主题参数' }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('cssVars')
  const json = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()))
  expect(json.cssVars.theme).toEqual({
    'r-control-sm': '0px', 'r-control-inner-sm': '0px', 'r-pill': '0px', 'control-h-sm': '44px',
    'r-detail-sm': '0px', 'r-detail-md': '0px', 'r-detail-lg': '0px',
    'control-gap-sm': '12px', 'field-px-sm': '24px', 'field-inset-sm': '23px',
  })
  await lab.getByRole('radio', { name: 'TSX' }).check()
  await expect(lab.locator('pre:visible')).toContainText('function InviteCard')
  await lab.getByRole('radio', { name: '主题参数' }).check()
  await page.locator('.nav-theme input[value=dark]').check()
  await expect(email).toHaveValue('lee@example.com')
  await expect(card.getByRole('radio', { name: '访客' })).toHaveAttribute('aria-checked', 'true')
  await lab.getByRole('button', { name: '还原默认值' }).click()
  await expect.poll(async () => (await create.boundingBox()).height).toEqual(initial)
  await expect(email).toHaveValue('lee@example.com')
})

test('触控主题同时改变分段、开关、表单按钮和多行输入，重置不影响内容', async ({ browser, baseURL }) => {
  // 窗口要放得下整张卡片：卡片在 iframe 里，点首屏以外的控件时浏览器不会替它滚页面
  const page = await browser.newPage({ baseURL, hasTouch: true, viewport: { width: 1280, height: 1100 } })
  await page.goto('/zh-cn/?mode=touch#workbench')
  const lab = page.locator('.home-lab')
  const card = lab.frameLocator('iframe')
  const slider = name => lab.getByRole('slider', { name })
  const submit = card.getByRole('button', { name: '创建邀请' })
  const role = card.getByRole('radiogroup', { name: '角色' })
  const expiry = card.getByRole('switch')
  const height = async node => (await node.boundingBox()).height
  const width = async node => (await node.boundingBox()).width
  await expect(submit).toBeVisible()
  await expect.poll(() => height(submit)).toBe(36)
  await expiry.click()
  await slider('控件高度').press('End')
  await slider('控件圆角').press('Home')
  await expect.poll(() => height(submit)).toBe(44)
  await expect.poll(() => height(role)).toBe(40)
  await expect.poll(() => width(expiry)).toBe(72)
  for (const control of [submit, role, expiry]) await expect(control).toHaveCSS('border-top-left-radius', '0px')
  await expect(expiry).not.toBeChecked()
  await lab.getByRole('radio', { name: 'Button', exact: true }).check()
  const message = card.getByRole('textbox', { name: '消息内容' })
  const name = card.getByRole('textbox', { name: '客服昵称' })
  const save = card.getByRole('button', { name: '保存', exact: true })
  await message.fill('保留这条欢迎语')
  await expect(save).toHaveCSS('border-top-left-radius', '0px')
  const original = await width(message)
  await slider('输入框内边距').press('Home')
  await expect.poll(() => width(message)).toBe(original + 8)
  const before = await width(message)
  const nameBefore = await width(name)
  await slider('输入框内边距').press('End')
  await expect.poll(() => width(message)).toBe(before - 36)
  await expect.poll(() => width(name)).toBe(nameBefore - 36)
  await lab.getByRole('button', { name: '还原默认值' }).click()
  await expect(save).toHaveCSS('border-top-left-radius', '9999px')
  await expect.poll(() => height(save)).toBe(36)
  await expect(message).toHaveValue('保留这条欢迎语')
  await page.close()
})

test('触控与桌面各自保存主题值，未加载时拖动也能启动真实预览', async ({ page }) => {
  await page.goto('/en/')
  const lab = page.locator('.home-lab')
  const height = lab.getByRole('slider', { name: 'Control height' })
  await expect(lab.locator('iframe')).toHaveCount(0)
  await height.press('End')
  const submit = lab.frameLocator('iframe').getByRole('button', { name: 'Create invitation' })
  await expect(submit).toBeVisible()
  const changed = (await submit.boundingBox()).height
  await lab.getByRole('button', { name: 'Touch', exact: true }).click()
  await expect(height).toHaveValue('36')
  await height.press('ArrowRight')
  await expect(height).toHaveValue('37')
  await lab.getByRole('button', { name: 'Desktop', exact: true }).click()
  await expect(height).toHaveValue('44')
  await expect.poll(async () => (await submit.boundingBox())?.height).toEqual(changed)
  await lab.getByRole('button', { name: 'Touch', exact: true }).click()
  await expect(height).toHaveValue('37')
})

test('看板点播放才动，走完三个小时停下，指针接手就停；减少动态效果时没有播放钮', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/zh-cn/')
  const plot = page.getByRole('slider', { name: '按小时查看会话量与满意度' })
  const play = page.getByRole('button', { name: '播放演示' })
  const pause = page.getByRole('button', { name: '暂停演示' })
  await plot.scrollIntoViewIfNeeded()
  await expect(plot).toHaveAttribute('aria-valuenow', '8')
  await play.click()
  await expect(plot).toHaveAttribute('aria-valuenow', '7')
  await expect(pause).toBeVisible()
  await expect(plot).toHaveAttribute('aria-valuenow', '9')
  await expect(play).toBeVisible()
  await play.click()
  await expect(plot).toHaveAttribute('aria-valuenow', '7')
  await plot.click({ position: { x: 45, y: 80 } })
  await expect(plot).not.toBeFocused()
  await expect(plot).toHaveAttribute('aria-valuenow', '0')
  await expect(play).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(play).toBeHidden()
})

test('看板的控件只改这一块，页头换配色和深浅时它跟着换', async ({ page }) => {
  await page.goto('/zh-cn/')
  const stage = page.locator('.feature-stage')
  const dock = page.locator('.feature-dock')
  const bar = stage.locator('.board-plot path[fill]').first()
  const violet = await bar.evaluate((path) => getComputedStyle(path).fill)
  await dock.getByRole('button', { name: '直角', exact: true }).click()
  await expect(stage.locator('.board')).toHaveCSS('border-top-left-radius', '0px')
  await dock.getByRole('button', { name: '深色预览' }).click()
  await dock.getByRole('button', { name: '琥珀' }).click()
  await expect(dock.getByRole('button', { name: '琥珀' })).toHaveAttribute('aria-pressed', 'true')
  expect(await bar.evaluate((path) => getComputedStyle(path).fill)).not.toBe(violet)
  await expect(page.locator('html')).not.toHaveAttribute('data-palette', 'amber')
  await page.evaluate(() => { document.documentElement.dataset.palette = 'olo'; document.documentElement.dataset.theme = 'light' })
  await expect(stage).toHaveAttribute('data-palette', 'olo')
  await expect(stage).toHaveAttribute('data-theme', 'light')
  await expect(dock.getByRole('button', { name: '浅色预览' })).toHaveAttribute('aria-pressed', 'true')
})

test('窄屏的看板不横向溢出，每个演示选项都能独立点按', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 700 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await page.goto('/en/')
  for (const button of await page.locator('.board-days button, .feature-dock button').all()) {
    if (!await button.isVisible()) continue
    await button.tap()
    if (await button.getAttribute('aria-pressed')) await expect(button).toHaveAttribute('aria-pressed', 'true')
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  const board = await page.locator('.board').boundingBox()
  for (const part of await page.locator('.board :is(b, strong, .board-than, .share)').all()) {
    const box = await part.boundingBox()
    if (box) expect(box.x + box.width).toBeLessThanOrEqual(board.x + board.width)
  }
  await context.close()
})

test('首页宣传片：滚到才加载，按语言与明暗选片，切明暗换片；有声播放从头开声音、播完回静音循环；减弱动效不自动播、给控件', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'dark' })
  await page.goto('/en/')
  const video = page.locator('.promo-video')
  expect(await video.evaluate((el) => el.currentSrc)).toBe('')
  await video.scrollIntoViewIfNeeded()
  await expect.poll(() => video.evaluate((el) => el.currentSrc.split('/').pop())).toBe(`nacre-en-${await page.evaluate(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))}.mp4`)
  await expect.poll(() => video.evaluate((el) => !el.paused && el.currentTime > 0)).toBe(true)
  const next = await page.evaluate(() => (document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'))
  await page.evaluate((value) => { document.documentElement.dataset.theme = value }, next)
  await expect.poll(() => video.evaluate((el) => el.currentSrc.split('/').pop())).toBe(`nacre-en-${next}.mp4`)
  await expect(page.locator('.promo figcaption a').first()).toHaveAttribute('href', '/en/components/segmented/')

  const sound = page.locator('.promo-sound')
  await expect(sound).toBeVisible()
  await expect.poll(() => video.evaluate((el) => el.muted && el.loop)).toBe(true)
  await sound.click()
  await expect(sound).toBeHidden()
  await expect.poll(() => video.evaluate((el) => ({ muted: el.muted, loop: el.loop, controls: el.controls, playing: !el.paused, fromStart: el.currentTime < 5 })))
    .toEqual({ muted: false, loop: false, controls: true, playing: true, fromStart: true })
  await video.evaluate((el) => { el.pause() })
  await expect(sound).toBeVisible()
  await video.evaluate((el) => { el.currentTime = el.duration - 0.3; return el.play() })
  await expect.poll(() => video.evaluate((el) => ({ muted: el.muted, loop: el.loop, controls: el.controls })), { timeout: 5000 })
    .toEqual({ muted: true, loop: true, controls: false })
  await expect(sound).toBeVisible()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/ja/')
  const still = page.locator('.promo-video')
  await still.scrollIntoViewIfNeeded()
  await expect.poll(() => still.evaluate((el) => el.currentSrc.split('/').pop())).toMatch(/^nacre-ja-JP-(light|dark)\.mp4$/)
  await page.waitForTimeout(800)
  expect(await still.evaluate((el) => ({ paused: el.paused, controls: el.controls }))).toEqual({ paused: true, controls: true })
})
