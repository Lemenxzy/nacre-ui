import { describe, expect, test } from 'nsh/test'
import { MODES, SKINS, apart, contrast, oklab, over, parse } from './color'

// 六套皮肤 × 深浅的底色关系，只比真的会挨在一起的底。过不了就回去调色源（theme/src、extensions.json），不改门槛

/** 组件标准里两块底分得开的下限（3.5、3.16） */
const STEP = 0.025

describe('选中的行', () => {
  for (const [skin, modes] of Object.entries(SKINS)) {
    for (const mode of MODES) {
      const v = modes[mode]
      // 能点的灰底标签和灰底小块用这两个实色。只读的灰底标签是半透明的，在 tag.test.tsx 里按画出来的颜色量
      test(`${skin} ${mode}：卡片里选中行上的实色灰底看得见`, () => {
        const row = over(v['selected-tint'], parse(v.card))
        for (const chip of ['secondary', 'muted']) expect(apart(parse(v[chip]), row)).toBeGreaterThanOrEqual(STEP)
      })
      test(`${skin} ${mode}：主列表里打开的那一行，和鼠标停着的行分得开`, () => {
        const v = modes[mode]
        const ground = parse(v.background)
        const [open, hovered] = [over(v['row-selected'], ground), over(v['hover-tint'], ground)]
        expect(apart(open, hovered)).toBeGreaterThanOrEqual(STEP)
        // 深色里去掉颜色也看得出。鲸紫的主色淡底和悬停的灰差不多亮，靠色相分开
        if (mode === 'dark' && skin !== 'whale') expect(Math.abs(oklab(open)[0] - oklab(hovered)[0])).toBeGreaterThanOrEqual(STEP)
      })
    }
  }
})

describe('消息区', () => {
  for (const [skin, modes] of Object.entries(SKINS)) {
    for (const mode of MODES) {
      test(`${skin} ${mode}：消息区的底和页面底同色，两侧气泡都从它上面分得开`, () => {
        const v = modes[mode]
        expect(v['chat-surface']).toBe(v.background)
        const ground = parse(v['chat-surface'])
        for (const bubble of ['bubble-other', 'bubble-self']) expect(apart(parse(v[bubble]), ground)).toBeGreaterThanOrEqual(STEP)
      })
    }
  }
})

describe('手机上主色按下', () => {
  for (const [skin, modes] of Object.entries(SKINS)) {
    test(`${skin}：浅色按下只比平常深一档，和悬停色同一个值，白字仍看得清`, () => {
      const v = modes.light
      expect(v['primary-solid-pressed']).toBe(v['primary-hover'])
      expect(contrast(parse(v['primary-solid-foreground']), parse(v['primary-solid-pressed']))).toBeGreaterThanOrEqual(4.5)
    })
  }
})

test('手机分组页面的底和桌面成组小卡下面的底是同一个灰', () => {
  for (const modes of Object.values(SKINS)) for (const mode of MODES) expect(modes[mode].grouped).toBe(modes[mode].plane)
})

describe('行尾「点进下一级」的箭头', () => {
  for (const [skin, modes] of Object.entries(SKINS)) {
    for (const mode of MODES) {
      test(`${skin} ${mode}：在卡片底上 3:1 以上`, () => {
        const v = modes[mode]
        const card = parse(v.card)
        expect(contrast(over(v.disclosure, card), card)).toBeGreaterThanOrEqual(3)
      })
    }
  }
})
