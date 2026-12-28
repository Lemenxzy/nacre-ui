import { expect, open, test } from 'nsh/test'

for (const platform of ['macos', 'ios', 'android'] as const) {
  test(`${platform} 只调整元素间距时表单标签、状态图标和操作按钮重排，输入内容保留`, async () => {
    const app = await open('./fixtures/control-tokens.tsx', { platform, width: 420, height: 820 })
    const box = (id: string) => app.layout('id:' + id)!
    const buttonGap = () => platform === 'macos'
      ? box('save').x - box('cancel').x - box('cancel').width
      : box('cancel').y - box('save').y - box('save').height
    const spaces = () => [box('title-field').height - box('single-box').height, box('tag').width, buttonGap()]
    await app.press('id:grow')
    await app.type('id:single', '到期提醒')
    const before = spaces()
    await app.press('id:spacing')
    spaces().forEach((value, i) => expect(value).toBeGreaterThan(before[i]))
    expect(box('single-box').height).toBe(44)
    expect(app.value('id:single')).toBe('到期提醒')
    await app.press('id:grow')
    expect(spaces()).toEqual(before)
    await app.press('id:shrink')
    if (platform === 'macos') expect(buttonGap()).toBeLessThan(before[2])
    else expect(box('save').height + buttonGap()).toBeGreaterThanOrEqual(44)
  })

  test(`${platform} 运行中替换主题后，按钮、输入和分段同步调整，保留选择和开关状态`, async () => {
    const app = await open('./fixtures/control-tokens.tsx', { platform, width: 420, height: 720 })
    const box = (name: string) => app.layout('id:' + name)!
    await app.press('id:grow')
    await app.press('id:range-two')
    await app.press('id:switch')
    const large = box('multi-box').height
    const wide = box('switch').width
    for (const [action, height, inset] of [['grow', 44, 24], ['shrink', 36, 6]] as const) {
      await app.press('id:' + action)
      for (const id of ['grow', 'icon', 'single-box', 'search-box', 'team-field', 'clock']) expect(box(id).height).toBe(height)
      expect(box('range').height).toBe(height - (platform === 'macos' ? 0 : 4))
      expect(box('badge').width).toBe(height + 4 - (platform === 'macos' ? 0 : 12))
      expect(box('badge').height).toBe(box('badge').width)
      expect(box('chip').height).toBe(box('range').height)
      expect(app.accessibility('id:chip')?.checked).toBe('false')
      expect(box('multi-box').height).toBe(large - (44 - height))
      expect(box('switch').width).toBe(wide - (44 - height))
      expect(box('single').x - box('single-box').x).toBe(inset)
      expect(box('multi').x - box('multi-box').x).toBe(inset + (platform === 'macos' ? 0 : 7))
      expect(app.accessibility('id:range-two')?.checked).toBe('true')
      expect(app.accessibility('id:switch')?.checked).toBe('false')
    }
    await app.press('id:switch')
    expect(app.accessibility('id:switch')?.checked).toBe('true')
  })
}
