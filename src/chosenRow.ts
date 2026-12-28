import { context } from 'nsh'
import type { ViewRef } from 'nsh'

/** 已选的那一行排好版时把自己报上来，外面的列表把它滚到眼前（组件标准 9.12）。外面没有这样的列表时是空的 */
export const ChosenRow = context<((node: ViewRef) => void) | undefined>(undefined)

/**
 * 打开时把已选的那一行滚到眼前。每次打开先 `arm`，说清有没有选过；选了几个的只认最上面那个。
 * 开着的时候再勾别的，列表不跟着动
 */
export function chosenInView(): { arm: (chosen: boolean) => void; offer: (node: ViewRef) => void } {
  let armed = false
  return {
    arm: (chosen) => {
      armed = chosen
    },
    offer: (node) => {
      if (!armed) return
      armed = false
      node.reveal({ vertical: 'center', animated: false })
    },
  }
}
