import { touchTarget } from './touchTarget'

/**
 * 字阶按端取值：桌面是 theme 的 caption 12 / small 12 / body 13 / bodyLg 14 / title 16 / heading 20；
 * 手机按 App 规范放大到 12 / 14 / 16 / 17 / 20（docs/design/2026-11-workbench/tokens.md 的 m-* 字阶），
 * 桌面面板在手机弹层里复用时不再是 12、13 号的桌面小字。
 * 字号不是主题 token，setTheme 换不了，只能在类名层按端选；平台在运行期不变，取一次即可。
 *
 * `avatarInitial`：24 及以下头像的首字，桌面 11（12 号字会压到状态点，component-standard §字号的例外之一），手机同 caption。
 * `smallLoose`：两行以上的小号正文（摘要、小记、说明）用的宽松行高，桌面 12 / 18、手机 14 / 22（同 Apple `.leading(.loose)` 加 2）。
 * 字号与行高打包在一个类里，不要在 small 上再叠 `leading-*`：叠的值不随端变，手机上 14 号字配 18 行反而比默认 20 更紧。
 */
export const TOUCH = touchTarget

export const TEXT_SIZE = TOUCH
  ? {
      caption: 'text-m-caption',
      avatarInitial: 'text-m-caption',
      small: 'text-m-small',
      smallLoose: 'text-m-small-loose',
      body: 'text-m-body',
      bodyLg: 'text-m-body',
      title: 'text-m-title',
      heading: 'text-m-heading',
    }
  : {
      caption: 'text-caption',
      avatarInitial: 'text-avatar-initial',
      small: 'text-small',
      smallLoose: 'text-small-loose',
      body: 'text-body',
      bodyLg: 'text-body-lg',
      title: 'text-title',
      heading: 'text-heading',
    }

/**
 * 图标尺寸按端取值：桌面原样；手机端小图标随字阶放大一档，桌面面板里的 12 / 14 号行内图标在手机上不再比文字小一截。
 * 换算后只落在图标的档位上（组件标准 2.7）：10→12、12→14、14→16；16 及以上已是手机尺寸，不动。
 * 单调，14 和 16 并成一档，不会倒挂。Icon、ToolIcon 都过它。
 */
export function iconSize(size: number): number {
  if (!TOUCH) return size
  if (size <= 10) return 12
  if (size <= 12) return 14
  if (size <= 16) return 16
  return size
}

/**
 * 悬停才露出的次要按钮（复制、插入）：桌面平时透明、悬停或键盘聚焦才显示；触控端没有悬停，常显。
 * 业务视图只用这个常量，不自己判断端。
 */
export const HOVER_REVEAL = TOUCH ? '' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
