import { cleanup, effect, signal, untracked } from 'nsh'
import type { Accessor, Signal, ViewRef } from 'nsh'
import type { OverlayWindow } from './overlayWindow'
import { TOUCH } from './textSize'

type Point = { x: number; y: number }
export type MeasuredBox = NonNullable<Awaited<ReturnType<ViewRef['measure']>>>
export const insideBox = (at: Point, box: MeasuredBox): boolean =>
  at.x >= box.pagePosition.x && at.x <= box.pagePosition.x + box.bounds.size.width && at.y >= box.pagePosition.y && at.y <= box.pagePosition.y + box.bounds.size.height

/**
 * 一个保活的页面（Activity）。`layer` 是它画在哪一层（`useOwnLayer`），坐标从那里算起；`gone` 是整个卸载了。
 * `frame` 是它此刻的位置，动了就清掉、重新量到才有：undefined 是还不知道，null 是建了但没有挂到界面上
 */
type Page = { active: Accessor<boolean>; layer: OverlayWindow; view: Signal<ViewRef | undefined>; frame?: MeasuredBox | null; moves: number; gone: Signal<boolean> }
const pages = new Set<Page>()

const shown = (page: Page): boolean => untracked(() => !page.gone() && page.active())
/** 这一拍的改动排完版之后的位置；卸载了的量不到，隐藏了的铺满外层，都不是它原来的位置 */
const measure = async (page: Page): Promise<MeasuredBox | null> => (await untracked(page.view)?.measure().catch(() => null)) ?? null

function locate(page: Page): void {
  page.frame = undefined
  const move = ++page.moves
  void measure(page).then((box) => {
    if (move === page.moves && shown(page)) page.frame = box
  })
}

/** Activity 组件体里调用：登记这个页面。`view` 接它的视图，它自己的大小变了、它或外层移动了都调 `moved` */
export function holdPage(layer: OverlayWindow, active: Accessor<boolean>): { view: Signal<ViewRef | undefined>; moved: () => void } {
  const page: Page = { active, layer, view: signal<ViewRef | undefined>(undefined), moves: 0, gone: signal(false) }
  pages.add(page)
  // 手机上不跟踪外层移动（见 Activity），记下的位置可能过时，一直当作不知道
  const moved = () => {
    if (!TOUCH && untracked(active)) locate(page)
  }
  effect(() => {
    if (active()) untracked(moved)
  })
  cleanup(() => {
    page.gone.set(true)
    page.view.set(undefined)
    pages.delete(page)
  })
  return { view: page.view, moved }
}

/**
 * 这一层里的这一点此刻画在哪个保活的页面上；返回的 accessor 说那个页面是不是还在前台（卸载了也算离开），不在任何页面上的一直是 true。
 * 给在事件里直接调用、拿不到 `useActive` 的函数用（confirmAt、confirmNear）：只认框住这一点的，旁边的区域隐藏、卸载都不算。
 *
 * 发起的同一拍里，调用方可能还隐藏、卸载了别的区域，事后再量就不是发起时的位置了，所以先用此刻已知的位置判断。
 * 确定不在这一点上的才排除，拿不准的留着：多留一个，最多是失败后不自动聚焦重试；漏掉真正的来源页，切走之后按回车就会重发
 */
export function pageAt(layer: OverlayWindow, at: Point): Accessor<boolean> {
  const outside = (box: MeasuredBox | null | undefined) => box === null || (box !== undefined && !insideBox(at, box))
  const under = signal(untracked(() => [...pages].filter((page) => page.layer === layer && page.active())))
  for (const page of untracked(under)) {
    const known = page.frame
    void measure(page).then((box) => {
      // 还在前台的，量到的新位置也不在这一点上才算：confirmNear 问的时候刚排过版，已知的位置可能还没跟上
      if (shown(page) ? outside(box) && (known === undefined || outside(known)) : outside(known)) under.update((all) => all.filter((other) => other !== page))
    })
  }
  return () => under().every((page) => !page.gone() && page.active())
}
