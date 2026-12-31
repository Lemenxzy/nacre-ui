import { context, effect, signal, untracked } from 'nsh'

/** 对话框、抽屉、浮层的「暂时关不掉」：里面有几处正在等接口，大于 0 时关闭不生效 */
export type SurfaceLock = { locked: () => boolean; hold: () => () => void }

export const SurfaceLockContext = context<SurfaceLock | undefined>(undefined)

/** 对话框、抽屉、浮层的组件体里调用。里层锁住时外层也锁住：关掉外层，里层一样没了 */
export function createSurfaceLock(): SurfaceLock {
  const outer = SurfaceLockContext()
  const holds = signal(0)
  return {
    locked: () => holds() > 0,
    hold() {
      holds.update((n) => n + 1)
      const release = outer?.hold()
      return () => {
        holds.update((n) => n - 1)
        release?.()
      }
    },
  }
}

/** `busy` 为真时，所在的对话框、抽屉、浮层关不掉；不在里面时什么都不做 */
export function useSurfaceLock(busy: () => boolean): void {
  const lock = SurfaceLockContext()
  if (!lock) return
  effect(() => {
    if (busy()) return untracked(lock.hold)
  })
}
