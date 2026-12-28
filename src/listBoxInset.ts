import { TOUCH } from './textSize'

/** ListBox 四边内缩 6：和侧栏里搜索框、分组标题的左缘（`px-1.5`）一条线 */
export const LIST_BOX_PADDING = 'p-1.5'
/** 有 1pt 外框时的内缩：加上边，桌面 6、手机 8。外圆角减去它正好是行的圆角：桌面 14 − 6 = 8，手机 18 − 8 = 10（component-standard 2.4） */
export const LIST_BOX_FRAMED_INSET = TOUCH ? 7 : 5
/** 上面那个数的类 */
export const LIST_BOX_FRAMED_PADDING = TOUCH ? 'p-1.75' : 'p-1.25'
