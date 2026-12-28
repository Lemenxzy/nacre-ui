/**
 * 加载中的按钮放在浮层的触发器里：按钮不设 `disabled`（设了键盘焦点会掉），按下由它自己忽略，但外面的 nsh/base Popover / Menu 照样收到这一下，
 * 会再弹开一次；`ConfirmPopover` 的 `skip` 更会把动作再跑一遍。所以按钮把「忙不忙」报给浮层，忙的时候浮层不展开，已经开着的照常能收。
 *
 * 名字也一起报：浮层没有自己的名字时，读屏用触发器的名字称呼它。
 *
 * 触发器在浮层组件的函数体里同步建出来，和 selectAnchor.ts 一样用建造期间有效的变量传，不走 context
 */
type TriggerReport = { busy: () => boolean; name?: () => string | undefined }
let pending: ((report: TriggerReport) => void) | undefined

/** 浮层调：建触发器，并拿到「触发器忙不忙」和触发器的读屏名 */
export function withTriggerBusy<T>(build: () => T): { trigger: T; busy: () => boolean; name: () => string | undefined } {
  let source: TriggerReport | undefined
  const previous = pending
  // 只认第一个建出来的按钮：触发器里再套的小按钮忙不忙，不影响这个浮层
  pending = (report) => {
    source ??= report
  }
  try {
    return { trigger: build(), busy: () => source?.busy() === true, name: () => source?.name?.() }
  } finally {
    pending = previous
  }
}

/** 能当触发器的按钮在函数体里调一次；不在浮层的触发器里时什么也不做 */
export function reportTriggerBusy(busy: () => boolean, name?: () => string | undefined): void {
  pending?.({ busy, name })
}
