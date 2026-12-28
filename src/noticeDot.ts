/**
 * 图标右上角提示点的颜色：IconButton 的 `dot`、图标页签的 `badge` 共用，放在带 `group` 的控件里。
 * 底变深时（悬停、按下、选中）换成选中图标那一色：鲸紫深色里 brand-strong 压在选中底上只有 2.56∶1，看不清（组件标准 4.4 要 3）。
 * `live` 是假的（加载中、禁用）时不跟着悬停、按下变
 */
export const noticeDot = (lit: boolean, live = true): string =>
  lit ? 'bg-selection-indicator' : `bg-brand-strong${live ? ' group-hover:bg-selection-indicator group-active:bg-selection-indicator' : ''}`
