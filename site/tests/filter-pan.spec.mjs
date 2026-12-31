import { expect, test } from '@playwright/test'
import { settled } from './settled.mjs'

test.use({ viewport: { width: 1440, height: 1040 }, deviceScaleFactor: 2 })

// 直接用真实指针。DOM click 不经过横滚滑块的 pointerdown 命中判断。
async function clickAt(page, control, offset = 0) {
  const box = await control.boundingBox()
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2 + offset)
}

for (const lang of ['en', 'zh-cn', 'zh-hk', 'ja']) {
  test(`${lang} 筛选状态表的横滚滑块能拖，底行芯片能展开和清除`, async ({ page }) => {
    await page.goto('/' + lang + '/components/filter/')
    const stage = page.locator('nacre-preview iframe')
    const frame = page.frameLocator('nacre-preview iframe')
    const pan = frame.getByTestId('site-filter-pan-FilterChipTable')
    const chip = (name) => pan.getByTestId('filter-chip-table-xs-' + name)
    const editor = (name) => frame.getByTestId('filter-editor-table-xs-' + name)
    await stage.scrollIntoViewIfNeeded()
    await expect(chip('empty')).toBeVisible()

    const placeRow = async (atEdge = false) => {
      await chip('empty').evaluate((node, atEdge) => {
        const row = node.getBoundingClientRect()
        const offset = atEdge ? row.bottom - window.innerHeight : row.top + (row.height - window.innerHeight) / 2
        node.closest('[data-testid="site-filter-doc-sample"]').scrollTop += offset
      }, atEdge)
      await settled(frame)
    }
    const open = async (name, offset = 0) => {
      await clickAt(page, chip(name), offset)
      await expect(chip(name)).toHaveAttribute('aria-expanded', 'true')
      await expect(editor(name).getByRole('listbox')).toBeVisible()
    }
    const check = async (name, offset) => {
      await open(name, offset)
      await page.keyboard.press('Escape')
      await expect(editor(name)).toBeHidden()
      await expect(chip(name)).toHaveAttribute('aria-expanded', 'false')
    }
    await placeRow()
    const { width, full } = await pan.evaluate((node) => ({ width: node.clientWidth, full: node.scrollWidth }))
    expect(full).toBeGreaterThan(width)

    // xs 高 20，中心上移 2、3 对应原来离滑块底边 12、13 的两侧。下缘和向外扩的 2px 也要能打开。
    for (const offset of [0, -2, -3, 9, 11]) await check('empty', offset)
    await check('value', 0)
    await check('value', 9)
    const clear = pan.getByTestId('filter-clear-table-xs-value')
    const item = await pan.getByTestId('filter-chip-table-xs-value-value').getAttribute('aria-label')
    for (const offset of [0, -6]) {
      await chip('value').hover()
      await clickAt(page, clear, offset)
      await expect(clear).toHaveCount(0)
      await expect(chip('value')).toHaveAttribute('aria-label', await chip('empty').getAttribute('aria-label'))
      await open('value')
      await editor('value').getByText(item, { exact: true }).click()
      await expect(clear).toHaveCount(1)
      await page.keyboard.press('Escape')
      await expect(editor('value')).toBeHidden()
    }

    // 横移到必填项居中（英文 566），再拖到最右（642），同一控件在滑块正上方和以外都能打开。
    const box = await pan.boundingBox()
    const required = await chip('required').boundingBox()
    const distance = Math.round(required.x + required.width / 2 - box.x - box.width / 2)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.wheel(distance, 0)
    await expect(pan).toHaveJSProperty('scrollLeft', distance)
    await check('required', 0)
    await check('required', 9)

    const drag = async (end) => {
      const left = await pan.evaluate((node) => node.scrollLeft)
      // 向右拖时抓住命中区上沿，向左拖时抓住可见滑块。
      const y = box.y + box.height - (end ? 12 : 4)
      await page.mouse.move(box.x + width * (left + width / 2) / full, y)
      await page.mouse.down()
      await page.mouse.move(box.x + (end ? width - 8 : 8), y, { steps: 8 })
      await page.mouse.up()
      await expect(pan).toHaveJSProperty('scrollLeft', end)
    }
    await drag(full - width)
    await check('required', 0)
    for (const size of ['sm', 'xs']) {
      for (const name of ['off', 'locked']) {
        const disabled = pan.getByTestId(`filter-chip-table-${size}-${name}`)
        await expect(disabled).toBeDisabled()
        await clickAt(page, disabled)
        await settled(frame)
        await expect(disabled).toHaveAttribute('aria-expanded', 'false')
      }
    }
    await drag(0)
    await check('empty', 0)

    // 末行刚滚进视口时，拖条不能跟着视口边缘重新盖住芯片。
    await placeRow(true)
    expect(await chip('empty').evaluate((node) => node.getBoundingClientRect().bottom)).toBe(await stage.evaluate((n) => n.clientHeight))
    await check('empty', 0)
    await check('empty', 9)

    // 文档列有最大宽度，单独调整同一预览的视口，来回跨过刚好放下的宽度。
    for (const size of [full - 1, full, full + 1, width]) {
      await stage.evaluate((iframe, size) => { iframe.style.width = size + 'px' }, size)
      await expect(pan).toHaveJSProperty('clientWidth', size)
      await placeRow()
      expect(await pan.evaluate((node) => node.scrollWidth > node.clientWidth)).toBe(size < full)
      await check('empty', 0)
    }
  })
}

test('高过视口的状态表没滚到表底也能拖动横滚滑块', async ({ page }) => {
  await page.goto('/en/components/button/')
  const stage = page.locator('nacre-preview iframe')
  const frame = page.frameLocator('nacre-preview iframe')
  const pan = frame.getByTestId('site-button-pan-ButtonStates')
  await stage.scrollIntoViewIfNeeded()
  await pan.evaluate((node) => {
    node.closest('[data-testid="site-button-doc-sample"]').scrollTop += node.getBoundingClientRect().top
  })
  await settled(frame)
  const box = await stage.boundingBox()
  const end = await pan.evaluate((node) => node.scrollWidth - node.clientWidth)
  expect(end).toBeGreaterThan(0)
  expect((await pan.boundingBox()).height).toBeGreaterThan(box.height)
  const y = box.y + box.height - 4
  await page.mouse.move(box.x + box.width / 4, y)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width - 8, y, { steps: 8 })
  await page.mouse.up()
  await expect(pan).toHaveJSProperty('scrollLeft', end)
})
