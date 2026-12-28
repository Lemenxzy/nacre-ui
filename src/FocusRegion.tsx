import { View, cleanup, keymap, untracked } from 'nsh'
import type { Accessor, JSX } from 'nsh'
import { WindowFocusContext, useActive } from './Activity'

/** 进区域时焦点落在哪：返回一个会把焦点交过去的函数；当前没有可落的地方（区域收起、空）就返回空，F6 跳过它 */
export type FocusEntry = () => (() => void) | null | undefined

type Region = { id: string; order: number; entry: FocusEntry; active: Accessor<boolean>; windowFocused: Accessor<boolean> }
/**
 * 挂着的区域。按实例记、不按 id：应用的壳把访问过的页面保活（Activity），同一种页面底座（记录页的筛选栏、表格）
 * 在几个保活页面里各挂一份、用同一个 id，只有激活的那一份参与 F6
 */
const REGIONS = new Set<Region>()
/** 焦点现在在哪个区域里（onFocusIn / onFocusOut 记的） */
let current: Region | null = null
/** 焦点最后离开的那个区域 */
let last: Region | null = null
/** 区域套区域时，一次焦点事件从里往外报：最里面那个认下，外面的不再改 */
let claimed = false

/** 键盘焦点此刻在不在某个区域里。浮层关掉、要把焦点还给打开它的地方时先问一句：用户已经走到别的区域就不要抢 */
export function regionFocused(): boolean {
  return current !== null
}

/** 从区域走到外面（提示条）的键盘回去的路：刚才那个区域的入口。区域拆了、所在页面藏起来了、不在这个窗口，就没有 */
export function lastRegionEntry(): (() => void) | null | undefined {
  if (!last || !REGIONS.has(last) || !untracked(last.active) || !untracked(last.windowFocused)) return null
  return last.entry()
}

/** 按 order 走到下 / 上一个能落焦点的区域，到头回绕；当前不在任何区域时 F6 进第一个、Shift+F6 进最后一个。所在页面失活（保活隐藏）的区域跳过 */
export function focusRegion(step: 1 | -1): void {
  const list = [...REGIONS].filter((r) => untracked(r.active) && untracked(r.windowFocused)).sort((a, b) => a.order - b.order)
  if (list.length === 0) return
  const at = current ? list.indexOf(current) : -1
  for (let i = 1; i <= list.length; i++) {
    const index = at < 0 ? (step === 1 ? i - 1 : list.length - i) : (at + step * i + list.length * i) % list.length
    const region = list[index]!
    const focus = region.entry()
    if (focus) {
      // 先记下落到了哪个区域：入口可能是异步聚焦（先滚到行再聚焦），onFocusIn 晚到时连按 F6 也要从这里接着走
      current = region
      focus()
      return
    }
  }
}

export type FocusRegionProps = {
  /** 区域的名字，同时显示着的区域之间不能重名；保活隐藏的页面里可以有同名的 */
  id: string
  /** F6 走到它的先后，小的在前；可以写小数，插在两个区域中间 */
  order: number
  /** 按 F6 进来时焦点落在哪：返回一个把焦点送过去的函数（当前页的导航项、选中的分段）；现在没有可落的地方就返回 null，F6 跳过它 */
  entry: FocusEntry
  /** 根节点的布局类 */
  class?: string
  /** 根节点的 testID */
  testID?: string
  /** 这个区域的内容 */
  children: JSX.Element
}

/**
 * 页面上的一个焦点区域（整页键盘模型第一层，ADR 0021）：F6 / Shift+F6 在区域之间循环，落在区域的入口上；
 * 区域里面用 Tab 走控件、方向键在复合控件内走。
 * 放在保活页面（Activity）里时，页面失活期间不参与 F6。
 * 「回到这个区域上次的焦点」要 NSH 能查当前焦点视图（FINDINGS 75），现在落在入口
 */
export function FocusRegion(props: FocusRegionProps) {
  const region: Region = { id: props.id, order: props.order, entry: () => props.entry(), active: useActive(), windowFocused: WindowFocusContext() }
  REGIONS.add(region)
  // NSH 随组件卸载自动解绑，同一按键只触发窗口里最新的绑定。各区域独立注册，首个区域卸载后仍能切换。
  keymap.bind({ f6: () => focusRegion(1), 'shift+f6': () => focusRegion(-1) }, { when: 'always' })
  cleanup(() => {
    REGIONS.delete(region)
    if (current === region) current = null
    if (last === region) last = null
  })
  return (
    <View
      testID={props.testID}
      class={props.class}
      onFocusIn={() => {
        if (claimed) return
        claimed = true
        queueMicrotask(() => { claimed = false })
        current = region
      }}
      onFocusOut={() => {
        if (current !== region) return
        current = null
        last = region
      }}
    >
      {props.children}
    </View>
  )
}
