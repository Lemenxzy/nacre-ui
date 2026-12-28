import { computed, signal } from 'nsh'
import type { Accessor, Signal, ViewRef } from 'nsh'
import { spotAsking } from '../confirmFlow'
import type { RowAction } from './RowActions'
import { originOf, relinked } from './rowIdentity'

/**
 * 一次执行：对哪几条记录、哪个操作。run 自己先问一句的（没用 `confirm`，在里面弹确认），`asking` 是还没有人回答；
 * `owner` 是从哪一处点的（同一张表、同一条批量栏），右键点的没有
 */
type Run = { rows: readonly unknown[]; key: string; result: Promise<unknown>; asking?: Accessor<boolean>; owner?: unknown }

/**
 * 执行中的操作只有这一份，按「记录 + 操作 key」查：行尾按钮、「更多」的菜单项、右键菜单、批量操作，不论在哪张表、哪个窗口，
 * 同一条记录的同一个操作没结束前都不能再执行。批量操作记在它带上的每一条记录上。记录换了对象也认得出（rowIdentity.ts）；
 * 不按格子或按钮记：表格的格子按位置复用（FINDINGS 136），批量条取消勾选就没了
 */
const runs = signal<readonly Run[]>([])
const byRecord = computed(() => {
  relinked()
  const records = new Map<unknown, Map<string, Run>>()
  for (const run of runs()) {
    for (const row of run.rows) {
      const origin = originOf(row)
      const actions = records.get(origin) ?? new Map<string, Run>()
      records.set(origin, actions.set(run.key, run))
    }
  }
  return records
})

const runOf = (row: unknown, key: string): Run | undefined => byRecord().get(originOf(row))?.get(key)

/** 这几条记录里有一条的这个操作没结束，不能再点：正在执行，或者 run 自己问的那一句还没有人回答 */
export const actionBusy = (rows: readonly unknown[], key: string): boolean => rows.some((row) => runOf(row, key) !== undefined)

/** 有一条真的在执行，按钮上转圈；还在等人回答的不算 */
export const actionRunning = (rows: readonly unknown[], key: string): boolean =>
  rows.some((row) => {
    const run = runOf(row, key)
    return run !== undefined && run.asking?.() !== true
  })

/** 从 `owner` 点的这个操作，run 自己问的那一句还没有人回答：按钮保持按下，和 `confirm` 弹的一样 */
export const actionAsking = (owner: unknown, rows: readonly unknown[], key: string): boolean =>
  rows.some((row) => {
    const run = runOf(row, key)
    return run !== undefined && run.owner === owner && run.asking?.() === true
  })

/** 要执行的几条里只有一部分正在执行：等它们的结果不够，再执行一遍又会重复 */
export const PARTLY_RUNNING = new Error('some of the rows are already running this action')

/** 这几条记录都已经在执行这个操作：返回一起等的结果；都没有是 undefined；只有一部分时抛 PARTLY_RUNNING */
export function underway(rows: readonly unknown[], key: string): Promise<unknown> | undefined {
  const results = rows.map((row) => runOf(row, key)?.result)
  const going = new Set(results.filter((result) => result !== undefined))
  if (going.size === 0) return undefined
  if (results.includes(undefined)) throw PARTLY_RUNNING
  return Promise.all(going)
}

/** 跑一次并记为执行中，结束（成功或失败）后放开；结果原样交回。不知道是哪几条时（空数组）不记，免得同名的操作互相挡住 */
export function track(rows: readonly unknown[], action: RowAction, checked?: boolean, owner?: unknown): unknown {
  const { result, asking } = spotAsking(() => action.run(checked))
  if (rows.length === 0 || !(result instanceof Promise)) return result
  const run: Run = { rows, key: action.key, result, asking, owner }
  runs.update((all) => [...all, run])
  return result.finally(() => runs.update((all) => all.filter((other) => other !== run)))
}

/**
 * 开着确认的操作，和它此刻的触发钮。表格的当前行一变就重建整行的格子（FINDINGS 139），原来的按钮跟着没了，
 * 所以记在格子外面：同一张表（owner）里重建出来的按钮接着用，气泡跟着它，收起后焦点也还给它。确认被别的确认换掉时这一条就拿掉，不等接口返回
 */
export type Asking = { owner: unknown; row: unknown; key: string; origin: ViewRef | undefined; nodes: Signal<readonly ViewRef[]> }
export const asked = signal<readonly Asking[]>([])
export const askingFor = (owner: unknown, row: unknown, key: string): Asking | undefined => {
  relinked()
  return asked().find((entry) => entry.key === key && entry.owner === owner && originOf(entry.row) === originOf(row))
}
export const triggerOf = (entry: Asking): ViewRef | undefined => {
  const nodes = entry.nodes()
  return nodes.find((node) => node === entry.origin) ?? nodes.at(-1)
}

/** 这条记录还有操作没跑完，或确认还开着 */
export const rowInUse = (origin: unknown): boolean => byRecord().has(origin) || asked().some((entry) => originOf(entry.row) === origin)
