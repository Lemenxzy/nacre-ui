import type { ControlSize } from './style'
import { TEXT_SIZE, TOUCH } from './textSize'

/** 输入框里的字号：桌面 xs 12、sm 13、md 和 lg 14，手机四档都是正文字号（组件标准 §2）。单行的输入类控件用同一份，排在一行里字一样大 */
export const fieldText = (size: ControlSize): string => {
  if (TOUCH) return TEXT_SIZE.body
  if (size === 'xs') return TEXT_SIZE.small
  return size === 'sm' ? TEXT_SIZE.body : TEXT_SIZE.bodyLg
}
