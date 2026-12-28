import { token } from 'nsh'
import { TOUCH } from './textSize'
import { controlBase, scaledRadius, touchSlopForHeight } from './style'
import type { ControlSize } from './style'

// 类名必须在编译期可见。按钮、图标钮和输入框共用同一档，显式 round 仍可强制圆形。
export const CONTROL_RADIUS = {
  xs: 'rounded-(--r-control-xs)',
  sm: 'rounded-(--r-control-sm)',
  md: 'rounded-(--r-control-md)',
  lg: 'rounded-(--r-control-lg)',
}

// 胶囊与同档的矩形输入框分开取形状，避免把所有触控控件都改成圆角矩形。
export const ACTION_RADIUS = TOUCH ? {
  xs: 'rounded-(--r-pill)', sm: 'rounded-(--r-pill)', md: 'rounded-(--r-pill)', lg: 'rounded-(--r-pill)',
} : CONTROL_RADIUS

// 有独立规格的控件只加主题相对该档的变化量。普通控件不传 base，直接取当前值。
const relative = (value: number, standard: number, base?: number) => base === undefined ? value : Math.max(0, base + value - standard)
export const controlHeight = (size: ControlSize, base?: number) => relative(Number(token(`control-h-${size}`)), controlBase(size, TOUCH).h, base)
export const controlHitSlop = (size: ControlSize) => touchSlopForHeight(controlHeight(size))

export const controlIcon = (size: ControlSize, base?: number) => relative(Number(token(`control-icon-${size}`)), controlBase(size, TOUCH).icon, base)
export const controlPadding = (size: ControlSize, base?: number) => relative(Number(token(`control-px-${size}`)), controlBase(size, TOUCH).px, base)
export const controlGap = (size: ControlSize, base?: number) => relative(Number(token(`control-gap-${size}`)), controlBase(size, TOUCH).gap, base)
export const fieldPadding = (size: ControlSize, base: number) => relative(Number(token(`field-px-${size}`)), controlBase(size, TOUCH).field, base)
export const controlRadius = (size: ControlSize) => Number(token(`r-control-${size}`))
export const menuItemHeight = () => Number(token('menu-item-h'))

// 复合组件各自保留标准布局的留白，按常规控件间距相对默认值（两端均为 6）的变化量一起调整。
export const themedGap = (base: number, min = 0) => Math.max(min, controlGap('sm', base))

// 小标记按比例收圆角，较大的外框在大圆角下保留与控件的半径差；直角时两者都归零。
export const themedRadius = (base: number, size: ControlSize = 'sm') => {
  return scaledRadius(base, controlRadius(size), controlBase(size, TOUCH).r)
}

// 密度每档相差 4pt。基于当前端的常规高度算偏移，触控默认值不额外放大图表和指示器。
export const densityStep = () => Math.round((controlHeight('sm') - (TOUCH ? 36 : 28)) / 4)

// 小型选择控件在触控端比常规按钮低 4pt，xs 档保留原高。
export const choiceHeight = (size: ControlSize) => controlHeight(size) - (TOUCH && size !== 'xs' ? 4 : 0)

// 卡片圆角：桌面 14、手机 18（组件标准 2.3），跟随主题的圆角缩放，直角主题下归零。
export const tileRadius = () => themedRadius(TOUCH ? 18 : 14)
