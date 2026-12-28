import { StatusIcon } from './StatusIcon'

/** 选项里有没填对的内容时，名称旁边那枚图标的大小 */
export const ERROR_ICON = 14

/** 有这枚图标的选项行要多宽：图标加它和名称之间的 8 */
export const ERROR_SPACE = ERROR_ICON + 8

/**
 * 「这一项里有没填对的内容」的图标：分段、换成下拉后的按钮和选项行共用一枚。
 * 用 `destructive-text`：基础色在深色的选中块上最低只有 2.48，要 3
 */
export const OptionError = () => <StatusIcon tone="destructive" beside="toned" size={ERROR_ICON} />
