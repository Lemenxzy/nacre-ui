import { preset } from './themes'
import type { PresetKey } from './themes'
import { token } from 'nsh'
import type { ImageAsset } from 'nsh'
import { withAlpha } from 'nacre-ui'
import shellWhale from '../assets/site/nacre-shell.webp'
import shellOlo from '../assets/site/brand/shell-olo.webp'
import shellAmber from '../assets/site/brand/shell-amber.webp'
import shellNeutral from '../assets/site/brand/shell-neutral.webp'
import logoWhale from '../assets/site/nacre.svg'
import logoOlo from '../assets/site/brand/logo-olo.svg'
import logoAmber from '../assets/site/brand/logo-amber.svg'
import logoNeutral from '../assets/site/brand/logo-neutral.svg'

/**
 * 画廊的品牌插画跟着品牌皮肤换色：顶栏 logo 与首页珍珠贝壳各有四版（紫是原图，其余三版由原图离线换色得到），
 * 切「中性 / 青 / 紫 / 琥珀」时同帧换图，不在运行时做滤镜。
 */
const SHELL: Record<PresetKey, ImageAsset> = { neutral: shellNeutral, olo: shellOlo, whale: shellWhale, amber: shellAmber }
const LOGO: Record<PresetKey, ImageAsset> = { neutral: logoNeutral, olo: logoOlo, whale: logoWhale, amber: logoAmber }

export const brandShell = (): ImageAsset => SHELL[preset()]
export const brandLogo = (): ImageAsset => LOGO[preset()]

/** 首页插画背后的珍珠光 */
export function pearlLight() {
  const tint = (name: 'chart-1' | 'chart-3' | 'brand', opacity: number) => withAlpha(String(token(name)), opacity)
  return `linear-gradient(120deg, ${tint('chart-1', 0.07)} 0%, ${tint('chart-3', 0.05)} 37%, ${tint('brand', 0.12)} 65%, ${tint('chart-1', 0.04)} 97%)`
}
