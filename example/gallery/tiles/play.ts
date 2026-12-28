import { cleanup, effect, signal, untracked } from 'nsh'
import type { TileScene } from './scene'
import { leadTime } from './turns'

/** 按步放画面，返回当前是第几步。round 每加一就从静止的那一步放一圈，变回 0 就停下；放完一圈调 finish */
export function playScene(scene: TileScene, round: () => number, finish: () => void): () => number {
  const step = signal(scene.poster)
  let ended = -Infinity
  effect(() => {
    if (!round()) { step.set(scene.poster); return }
    let timer: ReturnType<typeof setTimeout>
    const go = () => {
      const next = (untracked(step) + 1) % scene.steps.length
      step.set(next)
      timer = next === scene.poster ? setTimeout(done, 400) : setTimeout(go, scene.steps[next])
    }
    const done = () => { ended = Date.now(); finish() }
    timer = setTimeout(go, leadTime(scene.steps[scene.poster]!, Date.now() - ended))
    cleanup(() => clearTimeout(timer))
  })
  return step
}
