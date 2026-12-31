import { cleanup, keymap, untracked } from 'nsh'
import type { ViewRef } from 'nsh'
import { useSurfaceBind } from './Activity'
import type { SurfaceScope } from './Activity'

/**
 * 自绘菜单（GrowMenu、MenuContent）里方向键走的一行：按从上到下的顺序登记；`reachable` 为假的跳过（禁用、收起的子菜单里的行）。
 * 系统菜单与 DropdownMenu 的键盘由 nsh/base Menu 负责，不走这里。库内部用，不从 index 导出
 */
export type MenuStop = {
  ref: () => ViewRef | undefined
  reachable: () => boolean
  label: () => string
  /** 焦点由按键送到这一行时先告诉它：`byTab` 是按 Tab 单独停过来的，方向键走到的是假 */
  onArrive?: (byTab: boolean) => void
}
export type MenuStops = { list: MenuStop[]; current?: MenuStop; footer?: MenuStop }

export const createMenuStops = (): MenuStops => ({ list: [] })

/** 行拿到焦点（指针移动、点击、Tab）时记下它，方向键从这一行接着走 */
export const markMenuStop = (stops: MenuStops, stop: MenuStop): void => {
  stops.current = stop
}

/**
 * 指针在行上真的移动时把焦点给这一行：自绘行是普通 View，悬停不会自己拿焦点（nsh/base Menu 的行会）。
 * 当前行只看焦点（menuRow.tsx MENU_CURRENT_ROW 不挂 hover:），所以指针与方向键共用一个当前行；
 * 用 onMouseMove 不用 onMouseEnter：方向键移走后指针停着不动，旧行不会被抢回来，也不留第二条高亮
 */
export const focusOnPointer = (stops: MenuStops, stop: MenuStop): void => {
  if (stop === stops.current || !untracked(stop.reachable)) return
  stop.ref()?.focus()
}

const TYPEAHEAD_KEYS = [...'abcdefghijklmnopqrstuvwxyz0123456789']
/** 连打的字母在这段时间内拼成一个前缀（同 nsh/base Menu、AppKit 菜单） */
const TYPEAHEAD_RESET = 500

/**
 * 自绘菜单的键盘（WAI-ARIA 菜单，与 nsh/base Menu 同一套）：↑↓ 在可达的行之间走、到头回绕，Home / End 到首尾；
 * 还没有行拿到焦点时 ↓ 落第一行、↑ 落最后一行。字母与数字按标签前缀跳行（typeahead）：连打拼前缀，重复同一个字母在同首字母的行间轮转。
 * Tab / Shift+Tab 收起菜单（WAI-ARIA 菜单：Tab 不在行间走，离开菜单；有收起行时先停在收起行），焦点由调用方交还触发器；
 * 不给 `onDismiss` 时 Tab 照常走（菜单嵌在别的面板里、由外层管关闭）。
 * `source` 可以是取值函数：同一套绑定随时改走另一组行（不另绑一套，免得两套同键的绑定比先后）。
 * 在组件渲染时调用：绑定随组件卸载移除，所在的面一开始收起也解除。面自己绑的把 `surface` 传进来。
 * 这里的绑定比页面上表格的 ↑↓ 新，菜单开着时这些键归菜单
 */
export function bindMenuKeys(source: MenuStops | (() => MenuStops), onDismiss?: () => void, surface?: SurfaceScope): void {
  // 传取值函数时，同一套按键随时改走另一组行（GrowMenu 侧边子菜单开着时，↑↓ 走子菜单的行）
  const current = () => (typeof source === 'function' ? source() : source)
  const reachable = () => {
    const rows = current().list.filter((stop) => untracked(stop.reachable))
    const footer = current().footer
    if (footer && untracked(footer.reachable)) rows.push(footer)
    return rows
  }
  const focusAt = (stop: MenuStop, byTab = false) => {
    current().current = stop
    stop.onArrive?.(byTab)
    stop.ref()?.focus()
    scrollTo(stop)
  }
  // 聚焦不会带着滚动区走，长菜单要自己滚过来：上下各多露一行，当前行不压在淡出的边上；头尾两行滚到头
  const scrollTo = (stop: MenuStop) => {
    const rows = current().list
    const at = rows.indexOf(stop)
    if (at < 0) return
    for (const near of [rows[at - 1], rows[at + 1]]) near?.ref()?.reveal({ vertical: 'nearest', animated: false })
    if (at === 0 || at === rows.length - 1) stop.ref()?.reveal({ vertical: 'center', animated: false })
  }
  const step = (pick: (count: number, at: number) => number) => {
    const list = reachable()
    if (list.length === 0) return
    const at = current().current
    focusAt(list[pick(list.length, at ? list.indexOf(at) : -1)])
  }
  let typed = ''
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const typeahead = (key: string) => {
    clearTimeout(timer)
    timer = setTimeout(() => (typed = ''), TYPEAHEAD_RESET)
    // 同一个字母连按：不拼成 "aa"，在这个字母开头的行之间轮转
    typed = typed === key ? key : typed + key
    const list = reachable()
    if (list.length === 0) return
    const now = current().current
    const at = now ? list.indexOf(now) : -1
    // 一个字符从下一行找起（再按一次就到下一个）；拼长了的前缀从当前行找起（当前行仍匹配就留在原地）
    const start = typed.length === 1 ? at + 1 : Math.max(at, 0)
    for (let k = 0; k < list.length; k++) {
      const stop = list[(start + k) % list.length]
      if (untracked(stop.label).toLocaleLowerCase().startsWith(typed)) return focusAt(stop)
    }
  }
  useSurfaceBind(surface)(() => keymap.bind({
    down: () => step((count, at) => (at + 1) % count),
    up: () => step((count, at) => (at <= 0 ? count - 1 : at - 1)),
    home: () => step(() => 0),
    end: () => step((count) => count - 1),
    // 菜单开着时 Tab 收起菜单，焦点不会跳到窗口开头、留下开着的菜单（2026-11-26 组件交互评审）
    ...(onDismiss
      ? {
          // 有收起行（GrowMenu 底行，规范里是 Tab 停靠点）时：行上按 Tab 先到收起行，收起行上再按才收起；Shift+Tab 从收起行回到最后一行
          tab: () => {
            const footer = current().footer
            if (footer && untracked(footer.reachable) && current().current !== footer) focusAt(footer, true)
            else onDismiss()
          },
          'shift+tab': () => {
            if (current().footer && current().current === current().footer) step((count) => Math.max(0, count - 2))
            else onDismiss()
          },
        }
      : {}),
    ...Object.fromEntries(TYPEAHEAD_KEYS.map((key) => [key, () => typeahead(key)])),
  }))
}
