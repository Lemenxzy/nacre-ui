import { computed, signal } from 'nsh'
import type { DataTableColumn } from 'nsh/base'

/**
 * NSH 0.11 收到新的列定义就会中止调宽（FINDINGS 498）。每一步照常通知调用方，
 * 原生表格在第一次调宽时保留当前列定义，自己跟着指针走。松手或取消后再接上最新的受控列。
 */
export function createColumnResize(columns: () => DataTableColumn[], notify: (key: string, width: number) => void) {
  let pressing = false
  const held = signal<DataTableColumn[] | null>(null)
  return {
    columns: computed(() => held() ?? columns()),
    start() {
      pressing = true
    },
    resize(key: string, width: number) {
      if (pressing && !held()) held.set(columns())
      notify(key, width)
    },
    release() {
      pressing = false
      held.set(null)
    },
  }
}
