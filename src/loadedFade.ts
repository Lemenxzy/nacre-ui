import { computed, createMotion, effect, untracked } from 'nsh'
import type { Accessor } from 'nsh'
import { useActive } from './Activity'
import { MOTION } from './motion'

/** 骨架显示过一帧，换成内容时才淡入。只给原来的内容加透明度，不留着骨架一起淡 */
export function useLoadedFade(shown: Accessor<boolean>, ready: Accessor<boolean> = () => true) {
  const active = useActive()
  const state = computed(() => !active() ? 'idle' : shown() ? 'skeleton' : ready() ? 'ready' : 'idle')
  const motion = createMotion()
  let seen = false
  effect(() => {
    const now = state()
    if (now === 'skeleton') {
      const frame = requestAnimationFrame(() => { seen = true })
      return () => cancelAnimationFrame(frame)
    }
    const fade = seen && now === 'ready'
    seen = false
    if (!fade) return
    untracked(() => motion.play(MOTION.fadeIn).catch(() => {}))
    return () => motion.reset()
  })
  return { opacity: motion.opacity }
}
