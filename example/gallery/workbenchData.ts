import { cleanup, computed, effect, signal, untracked } from 'nsh'
import { TOUCH, TOUCH_PAGE_TOKENS } from 'nacre-ui'
import { controlCompanions } from '../../src/style'
import { tx } from '../../docs/i18n'
import { InviteCard } from '../../docs/pages/select.examples'
import { TrafficReport } from '../../docs/pages/segmented.examples'
import { ReplyEditor } from '../../docs/pages/button.examples'
import { applyPreviewTokens, galleryStructure, seed } from './themes'

export const samples = [
  { value: 'select', label: 'SelectMenu', fn: 'InviteCard', render: InviteCard },
  { value: 'segmented', label: 'Segmented', fn: 'TrafficReport', render: TrafficReport },
  { value: 'button', label: 'Button', fn: 'ReplyEditor', render: ReplyEditor },
]

export function createTokenEditor() {
  const controls = [
    { key: 'r-control-sm', label: tx('控件圆角', 'Corner radius', '角の丸み', '控制項圓角'), min: 0, max: 22 },
    { key: 'control-h-sm', label: tx('控件高度', 'Control height', 'コントロールの高さ', '控制項高度'), min: TOUCH ? 32 : 24, max: 44 },
    { key: 'control-gap-sm', label: tx('元素间距', 'Item spacing', '要素の間隔', '元素間距'), min: 2, max: 12 },
    { key: 'field-px-sm', label: tx('输入框内边距', 'Field padding', '入力欄の余白', '輸入框內距'), min: 6, max: 24 },
  ]
  const layout = [
    { key: 'm-text-size', label: tx('内容字号', 'Text size', '文字サイズ', '內容字號'), min: 14, max: 20 },
    { key: 'm-page-inset', label: tx('页面边距', 'Page inset', 'ページ余白', '頁面邊距'), min: 8, max: 24 },
    { key: 'm-card-inset', label: tx('卡片内边距', 'Card inset', 'カード余白', '卡片內距'), min: 8, max: 24 },
    { key: 'm-label-gap', label: tx('标签间距', 'Label gap', 'ラベル間隔', '標籤間距'), min: 0, max: 12 },
  ]
  const shadows = [
    { key: 'm-tile-shadow', label: tx('卡片投影', 'Card blur', 'カードの影', '卡片投影'), min: 0, max: 24 },
    { key: 'm-float-shadow', label: tx('浮层投影', 'Menu blur', 'メニューの影', '浮層投影'), min: 0, max: 24 },
  ]
  const overrides = signal<Record<string, string>>({})
  const values = computed(() => ({ ...galleryStructure(seed()), ...overrides() }))
  const theme = () => {
    const result: Record<string, string> = {}
    if (TOUCH) for (const key of Object.keys(TOUCH_PAGE_TOKENS)) result[key] = values()[key]!
    for (const field of controls) result[field.key] = values()[field.key]!
    return { ...result, ...controlCompanions('sm', TOUCH, parseInt(result['r-control-sm']!), parseInt(result['field-px-sm']!)) }
  }
  const json = () => JSON.stringify({ cssVars: { theme: theme() } }, null, 2)
  const reset = () => {
    if (!Object.keys(overrides()).length) return
    overrides.set({})
    applyPreviewTokens({})
  }
  // 使用窗口主题。换预设或离开本页时还原，切换品牌、浅深色和示例时保留调节值。
  effect(() => { seed(); untracked(reset) })
  cleanup(reset)
  const setValue = (key: string, value: number) => {
    const px = value + 'px'
    if (values()[key] === px) return
    overrides.set({ ...overrides(), [key]: px })
    applyPreviewTokens(theme())
  }
  return { controls, layout, shadows, values, theme, json, reset, setValue }
}
