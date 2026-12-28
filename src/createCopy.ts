import { Clipboard, announce, cleanup, effect, signal, untracked } from 'nsh'
import { uiText } from '../text'
import { TOUCH } from './textSize'
import { toast } from './toastStore'

const COPIED_MS = 1500

/** 直接把组件的 props 交进来：每次都现读，值和文案变了跟着变 */
export type CopySource = {
  value: string
  copiedLabel?: string
  onError?: (error: unknown) => void
}

/**
 * 复制这个动作的反应，CopyText 和 CopyButton 合用一份（组件标准 11.5）：成功后 `copied` 亮 1.5 秒，桌面向读屏播报，手机弹提示。
 * 等结果的时候值换了，这次的结果作废。没复制成也要说一声：给了 `onError` 交给调用方，没给就提示「复制失败」
 */
export function createCopy(source: CopySource) {
  const copied = signal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let request = 0
  let current = untracked(() => source.value)
  const reset = () => {
    request++
    clearTimeout(timer)
    copied.set(false)
  }
  effect(() => {
    if (current === source.value) return
    current = source.value
    untracked(reset)
  })
  cleanup(reset)
  const doneLabel = () => source.copiedLabel ?? uiText('ui.common.copied')
  const fail = (error: unknown) => {
    if (source.onError) source.onError(error)
    else toast.show({ tone: 'destructive', message: uiText('ui.common.copy_failed'), key: 'ui-copy-failed' })
  }
  const copy = () => {
    const value = source.value
    if (!value) return
    const attempt = ++request
    const stale = () => attempt !== request || value !== source.value
    Clipboard.writeText(value).then(
      (result) => {
        if (stale()) return
        // 系统不收时不会抛错，而是给回 `failed`
        if (result === 'failed') return fail(new Error('The system clipboard refused the text'))
        if (TOUCH) toast.show({ tone: 'success', message: doneLabel(), essential: true })
        else if (!copied()) announce(doneLabel())
        copied.set(true)
        clearTimeout(timer)
        timer = setTimeout(() => copied.set(false), COPIED_MS)
      },
      (error: unknown) => { if (!stale()) fail(error) },
    )
  }
  return { copied, copy, doneLabel }
}
