import { colorScheme, token } from 'nsh'
import olo from '../theme.json'
import amber from '../theme/amber.json'
import neutral from '../theme/neutral.json'
import ocean from '../theme/ocean.json'
import rose from '../theme/rose.json'
import whale from '../theme/whale.json'

export type SkinScheme = 'light' | 'dark'
/** 外观预览用到的几种颜色，名字就是 token 名；皮肤的 `cssVars.light` / `cssVars.dark` 可以直接传进来 */
export type SkinColors = { background: string; sidebar: string; 'secondary-hover': string; foreground: string; 'muted-foreground': string; primary: string }

const SHIPPED: readonly { cssVars: Record<SkinScheme, SkinColors> }[] = [neutral, olo, whale, ocean, rose, amber]
/** token() 给的是 `#rrggbbaa`，主题文件里写的是 `#rrggbb` */
const same = (live: string, written: string) => live.toLowerCase().slice(0, 7) === written.toLowerCase()

/**
 * 当前皮肤在浅色或深色下的颜色。NSH 只读得到正在显示的那一套；没在显示的那一套，按正在显示的颜色对出是哪套自带皮肤，再取它的另一套。
 * 都对不上时（接入方自己的皮肤）用中性的灰，要准就由调用方传 `given`
 */
export function skinColor(scheme: SkinScheme, name: keyof SkinColors, given?: Record<SkinScheme, SkinColors>): string {
  const shown = colorScheme()
  if (scheme === shown) return token(name)
  if (given) return given[scheme][name]
  const skin = SHIPPED.find(({ cssVars }) => same(token('primary'), cssVars[shown].primary) && same(token('background'), cssVars[shown].background))
  return (skin ?? neutral).cssVars[scheme][name]
}
