import { appInfo, effect, setColorScheme, setTheme, signal } from 'nsh'
import type { Theme } from 'nsh'
import olo from 'nacre-ui/theme.json'
import amber from '../../theme/amber.json'
import whale from '../../theme/whale.json'
import neutral from '../../theme/neutral.json'
import { assertTheme, TOUCH } from 'nacre-ui'
import { TOUCH_PAGE_TOKENS, DEFAULT_SEED, LIT_FIELD, structureTokens, touchStructureTokens } from 'nacre-ui'
import { setSurface } from 'nacre-ui'
import { STYLE_PRESETS, presetOf } from 'nacre-ui'
import type { DensitySeed, RadiusSeed, StylePreset, StyleSeed } from 'nacre-ui'

/**
 * 画廊的主题 = 品牌主题（颜色，theme/theme-import.ts 生成并校验）+ 风格种子（结构，src/style.ts 推导）。
 * 两者合成一份主题交给 setTheme：换品牌色、圆角、密度都不改组件代码（ADR 0014 / 0015）。
 */
/** 组件库默认中性（黑白灰，ADR 0016）；青、紫是消费端应用的皮肤，琥珀示范接入方只换品牌层 */
export type PresetKey = 'neutral' | 'olo' | 'whale' | 'amber'

type Vars = { theme: Record<string, string>; light: Record<string, string>; dark: Record<string, string> }

export const PRESETS: readonly { key: PresetKey; label: string; swatch: string; vars: Vars }[] = [
  { key: 'neutral', label: '中性', swatch: neutral.cssVars.light.primary, vars: neutral.cssVars as unknown as Vars },
  { key: 'olo', label: '青', swatch: olo.cssVars.light.brand, vars: olo.cssVars as unknown as Vars },
  { key: 'whale', label: '紫', swatch: whale.cssVars.light.brand, vars: whale.cssVars as unknown as Vars },
  { key: 'amber', label: '琥珀', swatch: amber.cssVars.light.brand, vars: amber.cssVars as unknown as Vars },
]

export const RADIUS_OPTIONS: readonly { value: RadiusSeed; label: string }[] = [
  { value: 'none', label: '无' },
  { value: 'subtle', label: '微' },
  { value: 'default', label: '默认' },
  { value: 'full', label: '胶囊' },
]
/** custom：单独调过圆角或密度、不等于任何一套预设；选它不改种子 */
export type StyleOption = StylePreset | 'custom'
export const STYLE_OPTIONS: readonly { value: StyleOption; label: string }[] = [
  { value: 'standard', label: '标准' },
  { value: 'compact', label: '紧凑' },
  { value: 'soft', label: '圆润' },
  { value: 'lit', label: '光照' },
  { value: 'custom', label: '自定义' },
]
export const styleOption = (): StyleOption => presetOf(seed()) ?? 'custom'

export function applyStyle(value: StyleOption): void {
  if (value !== 'custom') applySeed(STYLE_PRESETS[value])
}

export const DENSITY_OPTIONS: readonly { value: DensitySeed; label: string }[] = [
  { value: 'compact', label: '紧凑' },
  { value: 'default', label: '默认' },
  { value: 'comfy', label: '宽松' },
]

export const preset = signal<PresetKey>('neutral')
export const seed = signal<StyleSeed>(DEFAULT_SEED)

type Scheme = Parameters<typeof setColorScheme>[0]
export const scheme = signal<Scheme>('system')

// 文档站在同一实例里调整结构 token，切换色板和外观时保留当前预览值。
let previewTokens: Record<string, string> = {}
export function applyPreviewTokens(tokens: Record<string, string>): void {
  previewTokens = tokens
  apply()
}

export function galleryStructure(s: StyleSeed) {
  return TOUCH ? { ...touchStructureTokens(s), ...TOUCH_PAGE_TOKENS } : structureTokens(s)
}

function apply(): void {
  const p = PRESETS.find((x) => x.key === preset()) ?? PRESETS[0]!
  const s = seed()
  const lit = s.surface === 'lit'
  setSurface(lit ? 'lit' : 'standard')
  setTheme({
    cssVars: {
      theme: { ...p.vars.theme, ...galleryStructure(s), ...previewTokens },
      light: lit ? { ...p.vars.light, field: LIT_FIELD.light } : p.vars.light,
      dark: lit ? { ...p.vars.dark, field: LIT_FIELD.dark } : p.vars.dark,
    },
  } as Theme)
  // web 宿主：外观被覆盖为深色时单独 setTheme，组件拿到的是浅色那套值；同一轮里再申明一次外观才对（FINDINGS 115）
  setColorScheme(scheme())
}

/** 画廊启动时调用一次：打包的 theme.json 是青色主题，画廊默认显示中性 */
export function applyInitialTheme(): void {
  apply()
  if (appInfo().development) effect(assertTheme)
}

/** 画廊换浅深色都经这里：apply() 会在换主题后重申当前外观 */
export function applyScheme(value: Scheme): void {
  scheme.set(value)
  apply()
}

export function applyPreset(key: PresetKey): void {
  preset.set(key)
  apply()
}

export function applySeed(next: Partial<StyleSeed>): void {
  seed.set({ ...seed(), ...next })
  apply()
}
