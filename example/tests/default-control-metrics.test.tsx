import { expect, open, test } from 'nsh/test'

for (const platform of ['macos', 'ios', 'android'] as const) {
  test(`${platform} 默认主题保留多行输入、命令入口和折线图的原始坐标`, async () => {
    const app = await open('./fixtures/default-control-metrics.tsx', { platform, width: 420, height: 600 })
    const box = (name: string) => app.layout('id:' + name)!
    const offset = (id: string) => {
      const frame = box(id + '-box')
      const editor = box(id)
      return [editor.x - frame.x, editor.y - frame.y]
    }
    const desktop = platform === 'macos'
    // 从外边框起算，包含 1pt 描边。
    expect(offset('note')).toEqual(desktop ? [13, 7] : [17, 13])
    expect(offset('message')).toEqual(desktop ? [13, 9] : [17, 13])
    expect(box('command >> text:查找命令').x - box('command').x).toBe(desktop ? 33 : 37)

    // 刻度中心与折线点使用同一纵坐标。零值线下沿贴底，最大值上方留 6pt。
    const plot = box('line-plot')
    const y = (label: string) => {
      const text = box('line >> text:' + label)
      return text.y + text.height / 2 - plot.y
    }
    expect(y('0件')).toBe(plot.height - 1)
    expect(y('10件')).toBe(6)

    // 窄图的柱间距保持默认 4（超过 16 根），不因宽度被压缩
    expect(box('columns-column-1').x - (box('columns-column-0').x + box('columns-column-0').width)).toBe(4)
    // 分段选项（未选中）的按下底与焦点环用内圆角，触控只有轨道和滑块是胶囊
    expect(app.viewStyle('id:range-month')?.cornerRadii?.[0]).toBe(desktop ? 7 : 9)
  })

  test(`${platform} 默认胶囊和卡片保持原尺寸，切到直角主题后可恢复`, async () => {
    const app = await open('./fixtures/default-control-metrics.tsx', { platform, width: 420, height: 680 })
    const desktop = platform === 'macos'
    // 键名对应控件，数值依次为默认高度和圆角。9999 为 rounded-full；null 是外层只有点击区，圆角画在里面的轨道上。
    const shapes: Record<string, [number, number | null]> = {
      button: desktop ? [28, 10] : [36, 9999],
      icon: desktop ? [28, 10] : [36, 9999],
      'search-frame': desktop ? [28, 10] : [36, 9999],
      choice: desktop ? [28, 9999] : [32, 9999],
      switch: desktop ? [24, null] : [48, null],
      tag: desktop ? [20, 6] : [32, 9999],
      filter: desktop ? [28, 10] : [32, 9999],
      range: desktop ? [28, 10] : [32, 9999],
      command: desktop ? [28, 9999] : [44, 14],
      'note-box': desktop ? [54, 10] : [70, 24],
    }
    const check = (square: boolean) => {
      for (const [id, [height, radius]] of Object.entries(shapes)) {
        const selector = 'id:' + id
        expect(app.layout(selector)!.height).toBe(height)
        if (radius !== null) expect(app.viewStyle(selector)?.cornerRadii?.[0] ?? 0).toBe(square ? 0 : radius)
      }
    }
    check(false)
    await app.press('id:button')
    check(true)
    await app.press('id:icon')
    check(false)
  })
}
