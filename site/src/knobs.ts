/** 首页示例和组件页共用的调整项：name 是链接里的参数名 */
export const KNOBS: { token: string; name: string; min: number; max: number; touchMin?: number; label: [string, string, string, string] }[] = [
  { token: 'r-control-sm', name: 'radius', min: 0, max: 22, label: ['控件圆角', 'Corner radius', '角の丸み', '控制項圓角'] },
  { token: 'control-h-sm', name: 'height', min: 24, max: 44, touchMin: 36, label: ['控件高度', 'Control height', 'コントロールの高さ', '控制項高度'] },
  { token: 'control-gap-sm', name: 'gap', min: 2, max: 12, label: ['元素间距', 'Item spacing', '要素の間隔', '元素間距'] },
  { token: 'field-px-sm', name: 'padding', min: 6, max: 24, label: ['输入框内边距', 'Field padding', '入力欄の余白', '輸入框內距'] },
]
