import { colorScheme, token } from 'nsh'
import type { ImageAsset } from 'nsh'
import { paintIllustration } from './icons.generated'
import type { ILLUSTRATIONS } from './icons.generated'

/** 插画：没选会话、没有会话、没有内容、搜不到、加载失败、没有权限、404 */
export type EmptyArt = keyof typeof ILLUSTRATIONS

/** 主色是很浅的灰（中性皮肤深色）时，白眼睛看不见，换深一点的灰 */
function paleGray(color: string): boolean {
  const match = /^#([0-9a-f]{2})\1\1/i.exec(color)
  return !!match && parseInt(match[1]!, 16) > 0xb0
}

/** 底卡和短线用中性 token，不跟主色走 */
function neutrals() {
  const dark = colorScheme() === 'dark'
  const block = String(token('avatar'))
  return {
    card: String(token(dark ? 'card' : 'muted')),
    surface: String(token(dark ? 'fill-strong' : 'card')),
    line: block,
    lineStrong: block,
    dot: block,
  }
}

/**
 * 按当前主题画一张插画。彩色的卡片、短线和亮着的那行跟主题色，眼睛一直是白的；`gray` 是旁边还有别的内容时用的灰色小图，不跟主题色。
 * 在 JSX 里直接调用，换皮肤、换浅深色时跟着重画
 */
export function illustration(name: EmptyArt, gray: boolean): ImageAsset {
  return paintIllustration(name, illustrationColors(gray))
}

/** 插画用的那套颜色。应用里自己拿 View 拼会动的插画时也取它，停住后和同名静态图一个颜色 */
export function illustrationColors(gray: boolean) {
  const neutral = neutrals()
  const muted = String(token('control-border'))
  const brand = String(token('brand'))
  return {
    ...neutral,
    accent: gray || paleGray(brand) ? muted : brand,
    highlight: gray ? neutral.lineStrong : String(token('brand-subtle-border')),
  }
}
