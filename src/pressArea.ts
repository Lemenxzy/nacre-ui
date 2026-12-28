import { cleanup, context, signal, untracked } from 'nsh'
import type { Point, PressEvent, ViewRef } from 'nsh'

/**
 * 整块可按的容器（`Card onPress`、`ListRow`、`TouchRow`、`QueryTable` 的行）里放着置灰或加载中的控件时，按在那个控件上什么都不该发生。
 * NSH 里置灰的视图不接按下，这一下会交给外面那层可按的视图，连点两下「启用」，第二下就把整张卡打开了（FINDINGS 439）。
 * 所以会置灰的控件在这里登记（`usePressBlock`），外面那层接到按下时先看落点在不在它们身上。
 * 只量得到位置，量不到有没有被裁掉、盖住或变成全透明：看不见的置灰控件，重叠的那一小块也按不动。表格的固定列例外：
 * `QueryTable` 把固定列里的控件另记一份，按在固定列上时不算滑到底下的中间列
 */
type Block = { off: () => boolean; node?: ViewRef }

export type PressArea = {
  add: (block: Block) => () => void
  /** 接在 onPressDown：记下这一下落在不在置灰的控件上。onPress 的坐标不能用，无头测试里拖动松开的那次没有坐标 */
  down: (e: PressEvent) => void
  /** 同 down，直接给落点（窗口坐标）。表格的行按下不带坐标，由表格外层先报 */
  downAt: (point: Point) => void
  /** 接在 onPress：这一下落在置灰的控件上就不执行。里面没有置灰的控件，或者来自键盘、读屏，当场执行 */
  press: (run: () => void) => void
  /** 正按在置灰的控件上：外面那层不画按下的底色 */
  dead: () => boolean
}

/** 浮层的根重置成空：浮层里的控件不在卡片上，坐标也可能属于另一个窗口 */
export const PressAreaContext = context<PressArea | undefined>(undefined)

export function createPressArea(): PressArea {
  const outer = PressAreaContext()
  const blocks = new Set<Block>()
  const dead = signal(false)
  /** 落点上有没有置灰的控件。一个置灰的都没有时不用量，直接返回 false */
  const covered = ({ x, y }: Point): false | Promise<boolean> => {
    const off = [...blocks].filter((block) => block.node !== undefined && untracked(block.off))
    if (off.length === 0) return false
    return Promise.all(off.map((block) => block.node!.measure().catch(() => null))).then((boxes) =>
      boxes.some((box) => box !== null && x >= box.pagePosition.x && y >= box.pagePosition.y && x <= box.pagePosition.x + box.bounds.size.width && y <= box.pagePosition.y + box.bounds.size.height),
    )
  }
  let hit: false | Promise<boolean> = false
  const land = (on: false | Promise<boolean>) => {
    hit = on
    if (on === false) dead.set(false)
    else void on.then((value) => dead.set(value))
  }
  return {
    add: (block) => {
      blocks.add(block)
      // 容器套容器：不可按的卡片放在可按的行里，外面那层也要知道
      const leave = outer?.add(block)
      return () => {
        blocks.delete(block)
        leave?.()
      }
    },
    // clickCount 0 是键盘和读屏，它们按的就是容器自己
    down: (e) => land(e.clickCount === 0 ? false : covered(e.pagePosition)),
    downAt: (point) => land(covered(point)),
    press: (run) => {
      const last = hit
      hit = false
      if (last === false) run()
      else void last.then((on) => { if (!on) run() })
    },
    dead,
  }
}

/** 会置灰的控件在组件体里调用，把返回的函数接在根节点的 ref 上。不在可按的容器里时什么都不做 */
export function usePressBlock(off: () => boolean): (node: ViewRef) => void {
  const area = PressAreaContext()
  if (!area) return () => {}
  const block: Block = { off }
  cleanup(area.add(block))
  return (node) => { block.node = node }
}
