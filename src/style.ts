/**
 * 结构 token 与风格种子（ADR 0015）：控件的高、内边距、圆角、间距、图标尺寸都由 token 决定，组件用
 * `h-(--control-h-sm)` 这类类名引用。值由两个种子推导：圆角（none / subtle / default / full）与密度
 * （compact / default / comfy）；默认种子推出的就是 component-standard §2 的数（24 / 28 / 32 / 36 …）。
 *
 * NSH 的主题值不认 `calc()`，推导在这里算好再交给 `setTheme`；类名在编译时解析，所以每个 token 都要在
 * 默认主题（theme/extensions.json 的 theme 段，由 theme/theme-import.ts 生成进 theme.json）里先声明。
 * 可选的 TOUCH_PAGE_TOKENS 只通过 token() 读取，不参与类名解析。
 * 纯函数、不依赖 nsh，主题脚本与画廊共用一份。
 */

export type ControlSize = 'xs' | 'sm' | 'md' | 'lg'
export type RadiusSeed = 'none' | 'subtle' | 'default' | 'full'
export type DensitySeed = 'compact' | 'default' | 'comfy'
/** 表面：standard 现有配方；lit 光照（参考 Björk UI，codex 2026-11-24）：小卡加顶部内高光 + 柔影、输入框换浅灰填充，不改几何 */
export type SurfaceSeed = 'standard' | 'lit'
export type StyleSeed = { radius: RadiusSeed; density: DensitySeed; surface?: SurfaceSeed }

export const DEFAULT_SEED: StyleSeed = { radius: 'default', density: 'default', surface: 'standard' }
export const CONTROL_SIZES: readonly ControlSize[] = ['xs', 'sm', 'md', 'lg']

/**
 * 风格预设：一组种子，不新增组件代码（ADR 0015 第 6 条）。standard 就是默认种子；compact 给高密度表格页，
 * 微圆角 + 紧凑；soft 给面向客户的轻量界面，胶囊 + 宽松；lit 光照表面
 */
export type StylePreset = 'standard' | 'compact' | 'soft' | 'lit'
export const STYLE_PRESETS: Record<StylePreset, StyleSeed> = {
  standard: DEFAULT_SEED,
  compact: { radius: 'subtle', density: 'compact', surface: 'standard' },
  soft: { radius: 'full', density: 'comfy', surface: 'standard' },
  /** 光照：默认圆角与密度 + lit 表面（表面种子不暗中改几何） */
  lit: { radius: 'default', density: 'default', surface: 'lit' },
}

/** 种子正好等于某套预设时返回它，否则 null（用户单独调过圆角或密度） */
export function presetOf(seed: StyleSeed): StylePreset | null {
  for (const [key, value] of Object.entries(STYLE_PRESETS) as [StylePreset, StyleSeed][]) {
    if (value.radius === seed.radius && value.density === seed.density && (value.surface ?? 'standard') === (seed.surface ?? 'standard')) return key
  }
  return null
}

/** 默认密度下的高 / 左右内边距 / 圆角（component-standard §2：24 圆角 8，≥ 28 圆角 10） */
/**
 * px：按钮左右内边距；field：输入类（TextField、SearchField、SelectTrigger 左侧）左右内边距；
 * field 四档都是 13：和下拉选项文字离浮层左沿的距离（边 1 + 行区内缩 4 + 行内边距 8）相同，
 * 输入框的值、选择框的值、展开后的选项文字在同一条竖线上（设计四原则的对齐）；
 * inset：分段控件轨道的内缩，内层（选中块、标签）圆角 = 外圆角 − inset，保持同心
 */
const BASE: Record<ControlSize, { h: number; px: number; field: number; r: number; gap: number; icon: number; inset: number }> = {
  xs: { h: 24, px: 8, field: 13, r: 8, gap: 4, icon: 12, inset: 2 },
  sm: { h: 28, px: 10, field: 13, r: 10, gap: 6, icon: 14, inset: 3 },
  md: { h: 32, px: 12, field: 13, r: 10, gap: 6, icon: 16, inset: 3 },
  lg: { h: 36, px: 14, field: 13, r: 10, gap: 6, icon: 16, inset: 3 },
}

/** 菜单项默认 32 高、高亮圆角 8（component-standard §2） */
const MENU_ITEM = { h: 32, r: 8 }

/** 密度：整档高度与按钮内边距一起挪（紧凑 −4 / −2，宽松 +4 / +2），图标与间距不动；输入类的左右内边距（field-px）与菜单行内边距不动 */
const DENSITY: Record<DensitySeed, { h: number; px: number }> = {
  compact: { h: -4, px: -2 },
  default: { h: 0, px: 0 },
  comfy: { h: 4, px: 2 },
}

function radius(seed: RadiusSeed, base: number, height: number): number {
  if (seed === 'none') return 0
  if (seed === 'subtle') return Math.round(base / 2)
  if (seed === 'full') return height / 2
  return base
}

/** 复合控件按相对各档基准值的变化量调整，保留自己的默认尺寸。 */
export const controlBase = (size: ControlSize, touch: boolean) => (touch ? TOUCH : BASE)[size]

// 标记、图表、描边等装饰沿用原来的 6/8/10pt，随当前端主题的圆角等比缩放。
export function scaledRadius(base: number, radius: number, standard: number) {
  if (base >= standard && radius > standard) return radius + base - standard
  return Math.round(base * radius / standard)
}

/** 主题生成器和两端画廊共用。field-inset 给带 1pt 真描边的输入框用，扣掉这 1pt。 */
export function controlCompanions(size: ControlSize, touch: boolean, radius: number, field: number): Record<string, string> {
  const base = controlBase(size, touch)
  const tokens: Record<string, string> = {
    [`field-inset-${size}`]: `${Math.max(0, field - 1)}px`,
    [`r-control-inner-${size}`]: `${Math.max(0, radius - base.inset)}px`,
  }
  // 胶囊在标准和全圆角主题下随高度封圆，微圆角、直角和手动调小圆角时跟随常规档。
  if (size === 'sm') {
    tokens['r-pill'] = radius >= base.r ? '9999px' : `${radius}px`
    tokens['r-detail-sm'] = `${scaledRadius(6, radius, base.r)}px`
    tokens['r-detail-md'] = `${scaledRadius(8, radius, base.r)}px`
    tokens['r-detail-lg'] = `${scaledRadius(10, radius, base.r)}px`
  }
  return tokens
}

/** 种子推出的整套结构 token（值是 `px` 字符串，可直接放进主题的 cssVars.theme） */
export function structureTokens(seed: StyleSeed = DEFAULT_SEED): Record<string, string> {
  const out: Record<string, string> = {}
  const d = DENSITY[seed.density]
  for (const size of CONTROL_SIZES) {
    const b = BASE[size]
    const h = b.h + d.h
    out[`control-h-${size}`] = `${h}px`
    out[`control-px-${size}`] = `${b.px + d.px}px`
    // 输入类的左右内边距不随密度变（同菜单行的左右内边距）：13 = 菜单文字离浮层左沿，输入框的值、选择框的值、展开后的选项文字任何密度都在同一条竖线上
    const field = b.field
    const r = radius(seed.radius, b.r, h)
    out[`field-px-${size}`] = `${field}px`
    out[`r-control-${size}`] = `${r}px`
    Object.assign(out, controlCompanions(size, false, r, field))
    out[`control-gap-${size}`] = `${b.gap}px`
    out[`control-icon-${size}`] = `${b.icon}px`
  }
  // 菜单项（下拉、组合框、级联、命令面板、快捷回复建议…）：高随密度、高亮圆角随圆角种子；左右内边距不变
  const menuH = MENU_ITEM.h + d.h
  out['menu-item-h'] = `${menuH}px`
  out['r-menu-item'] = `${radius(seed.radius, MENU_ITEM.r, menuH)}px`
  return out
}

/**
 * 触控档（手机端）：视觉高度照 iOS 原生按钮与输入框（小 28、常规 36、主要 44、大 50），点击区另用 `touchHitSlop`
 * 上下补到 44（HIG 的最小触控目标），不把可见高度撑到 44——那样手机上的按钮、输入框比桌面还笨重（2026-11-30 用户反馈）。
 * sm 是表单与常规按钮的默认档，md 是面板里的主要操作，xs 给行内小钮。
 * 触控按钮和分段使用 r-pill，矩形输入框按各档 r-control。内圆角 xs 减 2，其他档减 3。
 * 手机端启动时由 app 的 applySkin 合进主题；桌面不用它。
 */
const TOUCH: Record<ControlSize, { h: number; px: number; field: number; r: number; gap: number; icon: number; inset: number }> = {
  xs: { h: 28, px: 10, field: 8, r: 10, gap: 4, icon: 14, inset: 2 },
  sm: { h: 36, px: 14, field: 10, r: 12, gap: 6, icon: 16, inset: 3 },
  md: { h: 44, px: 16, field: 12, r: 14, gap: 6, icon: 18, inset: 3 },
  lg: { h: 50, px: 20, field: 14, r: 16, gap: 8, icon: 20, inset: 3 },
}

/** 可叠加在 touchStructureTokens 后的手机数据页配方。老主题不含这些可选值。 */
export const TOUCH_PAGE_TOKENS = {
  'm-page-inset': '16px',
  'm-card-inset': '16px',
  'm-section-gap': '20px',
  'm-row-inset-y': '12px',
  'm-content-gap': '8px',
  'm-label-gap': '4px',
  'm-text-size': '16px',
  'm-tile-shadow': '10px',
  'm-float-shadow': '9px',
  'm-press-overlay': '1',
} as const

/** 触控点击区补足：可见高度不到 44 时上下各补一半（不到整数向上取）；够 44 返回 undefined */
export function touchSlopForHeight(height: number): { top: number; bottom: number } | undefined {
  const gap = Math.ceil((44 - height) / 2)
  return gap > 0 ? { top: gap, bottom: gap } : undefined
}

/** 默认触控主题某个尺寸的点击区补足。动态主题按实际高度调 touchSlopForHeight */
export function touchHitSlop(size: ControlSize): { top: number; bottom: number } | undefined {
  return touchSlopForHeight(TOUCH[size].h)
}

// 触控也接受风格种子，菜单行至少 44pt。省略种子时沿用原来的触控默认值。
export function touchStructureTokens(seed: StyleSeed = DEFAULT_SEED): Record<string, string> {
  const d = DENSITY[seed.density]
  const out: Record<string, string> = {}
  for (const size of CONTROL_SIZES) {
    const b = TOUCH[size]
    const h = b.h + d.h
    const r = radius(seed.radius, b.r, h)
    out[`control-h-${size}`] = `${h}px`
    out[`control-px-${size}`] = `${b.px + d.px}px`
    out[`field-px-${size}`] = `${b.field}px`
    out[`r-control-${size}`] = `${r}px`
    Object.assign(out, controlCompanions(size, true, r, b.field))
    out[`control-gap-${size}`] = `${b.gap}px`
    out[`control-icon-${size}`] = `${b.icon}px`
  }
  const menuH = Math.max(44, 44 + d.h)
  out['menu-item-h'] = `${menuH}px`
  out['r-menu-item'] = `${radius(seed.radius, 10, menuH)}px`
  return out
}

/** 读结构 token 的控件族：button 文字按钮；icon-button 方形图标钮；field 选择框（描边是阴影）；input 带真描边的输入、搜索；segmented 分段 */
export type TokenFamily = 'button' | 'icon-button' | 'field' | 'input' | 'segmented' | 'menu-item'

/** 一个尺寸档在文档里要标出的 token（画廊「由 token 决定」那张表），按控件族列它实际读的那几个 */
export function controlTokenNames(size: ControlSize, family: TokenFamily = 'button'): { label: string; token: string }[] {
  const h = { label: '高', token: `control-h-${size}` }
  const r = { label: '圆角', token: `r-control-${size}` }
  if (family === 'menu-item') return [{ label: '项高', token: 'menu-item-h' }, { label: '高亮圆角', token: 'r-menu-item' }]
  if (family === 'icon-button') return [{ label: '宽与高', token: `control-h-${size}` }, r]
  if (family === 'field') return [h, r, { label: '左内边距', token: `field-px-${size}` }]
  // 带 1pt 真描边的输入框：内边距 = field-px − 描边，值离外缘与选择框的值同为 field-px
  if (family === 'input') return [h, r, { label: '左右内边距', token: `field-inset-${size}` }]
  if (family === 'segmented') return [h, { label: '外圆角', token: `r-control-${size}` }, { label: '内圆角', token: `r-control-inner-${size}` }]
  return [
    h,
    r,
    { label: '左右内边距', token: `control-px-${size}` },
    { label: '图标间距', token: `control-gap-${size}` },
    { label: '图标', token: `control-icon-${size}` },
  ]
}

/** lit 表面下输入框的「井」填充（浅灰，不加内阴影：NSH 上 box-shadow 会盖掉聚焦光晕） */
export const LIT_FIELD = { light: '#f8f8f8', dark: '#242427' }
