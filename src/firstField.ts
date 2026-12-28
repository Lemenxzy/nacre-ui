import { context } from 'nsh'

/** 输入框的句柄里浮层用得到的那一点 */
export type FieldNode = { focus: () => void }

/**
 * 浮层里的输入框把自己报上来：浮层打开时没人接管焦点，就进第一个登记的输入框（组件标准 3.21）。
 * TextField、SearchField、FixedTextField 建好时调一次；不在浮层里时是 undefined
 */
export const FirstField = context<((node: FieldNode) => void) | undefined>(undefined)

/**
 * 给了 autoFocus 的按钮（危险确认里的「取消」）把自己报上来：浮层打开时没有输入框可进，焦点就先落在它上面，回车不会误执行（组件标准 3.26）
 */
export const SafeButton = context<((node: FieldNode) => void) | undefined>(undefined)
