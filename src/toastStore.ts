import { signal } from 'nsh'
import { mainOverlayWindow, onOverlayWindowClose, overlayTarget } from './overlayWindow'
import type { OverlayTarget, OverlayWindow } from './overlayWindow'
import { TOUCH } from './textSize'

/** 提示的数据与调用入口，不含视图：逻辑模块（.ts）从这里引，测试打包不会把组件带进来 */
/** 语气（component-standard §1 的 tone）：info 默认、success、warning、destructive（失败、出错） */
export type ToastTone = 'info' | 'success' | 'warning' | 'destructive'
/** @deprecated 用 ToastTone：旧的 kind 取值，error 对应 tone 的 destructive */
export type ToastKind = 'info' | 'success' | 'warning' | 'error'
export type ToastAction = { label: string; onPress: () => void }
export type ToastInput = {
  /** 语气，默认 info；和 kind 同时给时以 tone 为准 */
  tone?: ToastTone
  /** @deprecated 用 tone：error → destructive，其余同名。仍可用、效果相同 */
  kind?: ToastKind
  message: string
  /** 第二行说明，最多 3 行 */
  description?: string
  action?: ToastAction
  /**
   * 停留毫秒，默认 4000（手机 2000），错误类或带动作的默认 10000（要读、要点，WCAG 2.2.1）；手机上的 destructive / warning 不计时，常驻到手动关闭。
   * 显式给了就一定按时收走（手机也不常驻）：用于「不是失败、只是知会」的 warning（客户已结束会话）
   */
  duration?: number
  /**
   * 结果在界面上看不出来（复制到剪贴板、要等对方确认的转接、系统替你恢复了状态）：手机端也照弹。
   * 手机端默认不弹 success：界面本身的变化就是反馈，额外的提示只会分散注意力。
   */
  essential?: boolean
  /** 同 key 的提示还在时替换它而不是叠一条（网页版 notification 的 key） */
  key?: string
  /** 显示在哪个窗口（多窗口应用）：默认最近聚焦、挂了 ToastHost 的窗口；指定的窗口已关时显示在主窗口 */
  window?: OverlayTarget
}
export type ToastItem = {
  id: number
  /** 画它的窗口；窗口关闭时移到主窗口 */
  window: OverlayWindow
  tone: ToastTone
  message: string
  description?: string
  action?: ToastAction
  key?: string
  /** 手机端的失败提示：不计时，带关闭键，常驻到手动关闭或被同 key 替换 */
  sticky?: boolean
  /** 正在退场：视图播完 popOut 后调 removeToast */
  leaving?: boolean
}

const MAX_TOASTS = 3
const DURATION_MS = TOUCH ? 2000 : 4000
/** 错误与带动作的提示：用户要读原因、可能要点「重试」，3 秒不够（2026-11-26 组件交互评审：2.65s 就收走了带重试的错误） */
const LONG_DURATION_MS = 10000
/** 同文案去重时卡片取更严重的那种 */
const SEVERITY: Record<ToastTone, number> = { info: 0, success: 0, warning: 1, destructive: 2 }
/** 视图没在 100ms 退场后回调时（headless、被卸载）的兜底移除 */
const EXIT_FALLBACK_MS = 200

/** ToastHost 读它画提示栈 */
export const toastItems = signal<ToastItem[]>([])
let nextId = 1

/** 暂停的来源：指针在上面、键盘焦点在里面；两者都没有才继续计时 */
export type ToastHold = 'hover' | 'focus'
type Timer = { handle: ReturnType<typeof setTimeout> | null; remaining: number; startedAt: number; holds: Set<ToastHold> }
const timers = new Map<number, Timer>()

function startTimer(id: number, ms: number, holds: Set<ToastHold> = new Set()): void {
  const timer: Timer = { handle: null, remaining: ms, startedAt: Date.now(), holds }
  timer.handle = setTimeout(() => dismiss(id), ms)
  timers.set(id, timer)
}

/** 同样的提示又来一次：常驻的不动；计时的从头算，正被悬停 / 聚焦的保持暂停，松开后按新的时长走 */
function restartTimer(id: number, ms: number): void {
  const timer = timers.get(id)
  if (!timer) return
  if (timer.handle) clearTimeout(timer.handle)
  if (timer.holds.size > 0) {
    timers.set(id, { handle: null, remaining: ms, startedAt: Date.now(), holds: timer.holds })
    return
  }
  startTimer(id, ms)
}

/** 真正移出列表：退场动画播完后由视图调用 */
export function removeToast(id: number): void {
  timers.delete(id)
  toastItems.update((list) => list.filter((item) => item.id !== id))
}

/** 关掉一条：先标 leaving 让视图播退场，再移除 */
export function dismiss(id: number): void {
  const timer = timers.get(id)
  if (timer?.handle) clearTimeout(timer.handle)
  timers.delete(id)
  if (!toastItems().some((item) => item.id === id && !item.leaving)) return
  toastItems.update((list) => list.map((item) => (item.id === id ? { ...item, leaving: true } : item)))
  setTimeout(() => removeToast(id), EXIT_FALLBACK_MS)
}

/** 鼠标停在提示上或键盘焦点进入：暂停计时，用户正在读或正要点动作时不收走 */
export function pauseToast(id: number, hold: ToastHold = 'hover'): void {
  const timer = timers.get(id)
  if (!timer) return
  timer.holds.add(hold)
  if (!timer.handle) return
  clearTimeout(timer.handle)
  timer.handle = null
  timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt))
}

/**
 * 鼠标离开 / 焦点离开：只解除这一路暂停；指针和焦点都不在提示上了才按剩余时间继续，至少再停 1 秒
 * （「悬停 → Tab 到重试 → 鼠标移开」时焦点还在按钮上，不能恢复计时，2026-11-26 codex 评审）
 */
export function resumeToast(id: number, hold: ToastHold = 'hover'): void {
  const timer = timers.get(id)
  if (!timer) return
  timer.holds.delete(hold)
  if (timer.handle || timer.holds.size > 0) return
  startTimer(id, Math.max(1000, timer.remaining), timer.holds)
}

/** 一个窗口超过上限时先挤掉没人在操作的旧提示：正被悬停或聚焦的那条不被新来的挤走 */
function evict(list: ToastItem[], window: OverlayWindow): ToastItem[] {
  let out = list
  for (let own = out.filter((item) => item.window === window); own.length > MAX_TOASTS; own = out.filter((item) => item.window === window)) {
    const drop = own.find((item) => (timers.get(item.id)?.holds.size ?? 0) === 0) ?? own[0]
    out = out.filter((item) => item !== drop)
  }
  return out
}

const followed = new Set<OverlayWindow>()
/** 窗口关闭时把它没收起的提示移到主窗口：「转接成功」后窗口随即关闭，结果仍看得到 */
function followClose(window: OverlayWindow): void {
  if (window.main || followed.has(window)) return
  followed.add(window)
  onOverlayWindowClose(window, () => {
    followed.delete(window)
    toastItems.update((list) => evict(list.map((item) => (item.window === window ? { ...item, window: mainOverlayWindow } : item)), mainOverlayWindow))
  })
}

/** tone 优先；只给了旧的 kind 时按 error → destructive 换过来 */
function toastTone(input: Pick<ToastInput, 'tone' | 'kind'>): ToastTone {
  if (input.tone) return input.tone
  return input.kind === 'error' ? 'destructive' : input.kind ?? 'info'
}

export const toast = {
  show(input: ToastInput): void {
    const tone = toastTone(input)
    // 手机端：能不弹就不弹，成功只弹界面上看不出结果的；失败不自动消失，免得坐席没看到就错过
    if (TOUCH && tone === 'success' && !input.essential) return
    const window = overlayTarget(input.window, 'toast') ?? mainOverlayWindow
    followClose(window)
    const sticky = TOUCH && (tone === 'destructive' || tone === 'warning') && input.duration === undefined
    // 同样的话还在屏上就不再叠一条（并发请求各自报同一个 403 / IP 受限，手机端失败提示常驻，会堆成几张一样的卡片）：留原卡片，计时从头算。
    // 不比类型：同一次 403 全局报一张警告、调用方又报一张错误，文案相同就是同一件事，卡片升到更严重的那种
    const same = input.key === undefined ? toastItems().find((old) => !old.leaving && old.window === window && old.message === input.message && old.description === input.description) : undefined
    if (same) {
      const upgrade = SEVERITY[tone] > SEVERITY[same.tone]
      if (upgrade) toastItems.update((list) => list.map((old) => (old.id === same.id ? { ...old, tone, sticky: old.sticky || sticky, action: input.action ?? old.action } : old)))
      if (same.sticky || (upgrade && sticky)) {
        const timer = timers.get(same.id)
        if (timer?.handle) clearTimeout(timer.handle)
        timers.delete(same.id)
        return
      }
      restartTimer(same.id, input.duration ?? (tone === 'destructive' || input.action ? LONG_DURATION_MS : DURATION_MS))
      return
    }
    const item: ToastItem = { id: nextId++, window, tone, message: input.message, description: input.description, action: input.action, key: input.key, sticky }
    const replaced = toastItems().filter((old) => input.key !== undefined && old.key === input.key)
    for (const old of replaced) {
      const timer = timers.get(old.id)
      if (timer?.handle) clearTimeout(timer.handle)
      timers.delete(old.id)
    }
    toastItems.update((list) => evict([...list.filter((old) => !replaced.includes(old)), item], window))
    if (!sticky) startTimer(item.id, input.duration ?? (tone === 'destructive' || input.action ? LONG_DURATION_MS : DURATION_MS))
  },
  /** 按 id 或 key 收起；这条已经不在时什么也不做 */
  dismiss(target: number | string): void {
    if (typeof target === 'number') return dismiss(target)
    for (const item of toastItems()) if (item.key === target) dismiss(item.id)
  },
}
