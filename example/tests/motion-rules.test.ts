// 动效的共用规矩（组件标准 §7），按配方算：换东西时不叠成一团、中间也不空，走比来快，不回弹，错开的总长不超
import { expect, test } from 'nsh/test'
import type { MotionSpec } from 'nsh'
import { DIGITS_MS, MOTION, SPRING, TRANSITION } from '../../src/motion'
import { DURATION, EASE, FOLLOW, MACOS_RECIPES, STAGGER_MAX_ITEMS, STAGGER_STEP } from '../../src/motionTokens'

type Curve = readonly [number, number, number, number]
const cubic = (a: number, b: number, t: number) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3
/** 曲线走到第几成：x 是时间，返回值是进度 */
function progress([x1, y1, x2, y2]: Curve, x: number): number {
  if (x <= 0 || x >= 1) return x <= 0 ? 0 : 1
  let [low, high] = [0, 1]
  for (let i = 0; i < 40; i++) {
    const t = (low + high) / 2
    if (cubic(x1, x2, t) < x) low = t
    else high = t
  }
  return cubic(y1, y2, low)
}
type Fade = { duration: number; easing: Curve; delay: number }
const of = (spec: MotionSpec): Fade => ({ duration: spec.duration!, easing: spec.easing as Curve, delay: spec.delay ?? 0 })
/** 类名里写的那种（`duration-[100ms] delay-[30ms] ease-ui`） */
const parse = (cls: string): Fade => ({ duration: Number(/duration-\[(\d+)ms\]/.exec(cls)![1]), delay: Number(/delay-\[(\d+)ms\]/.exec(cls)?.[1] ?? 0), easing: / ease-out\b/.test(cls) ? EASE.enter : EASE.state })
/** 屏幕每秒 120 帧，逐帧算旧的、新的各有多浓 */
const frames = (out: Fade, into: Fade) => Array.from({ length: Math.floor((into.delay + into.duration) / (1000 / 120)) }, (_, i) => {
  const t = (i + 1) * (1000 / 120)
  return [1 - progress(out.easing, (t - out.delay) / out.duration), progress(into.easing, (t - into.delay) / into.duration)] as const
})

test('同一个位置换东西：叠着的时候淡的那个不超过 0.25，中间没有空的一帧', () => {
  const swaps: Record<string, [Fade, Fade]> = {
    图标换图标: [of(MOTION.iconOut), of(MOTION.iconIn)],
    字换成转圈: [parse(TRANSITION.cover), of(MOTION.iconIn)],
    勾换回字: [of(MOTION.iconOut), parse(TRANSITION.uncover)],
    数字换数字: [of(MOTION.digitOut(0)), of(MOTION.digitIn(0))],
  }
  for (const [name, [out, into]] of Object.entries(swaps)) {
    const both = frames(out, into)
    expect({ name, clear: Math.max(...both.map(([a, b]) => Math.min(a, b))) <= 0.25 }).toEqual({ name, clear: true })
    expect({ name, filled: Math.min(...both.map(([a, b]) => a + b)) >= 0.25 }).toEqual({ name, filled: true })
    expect(into.delay).toBe(FOLLOW)
  }
})

test('走比来快，走的时候不等', () => {
  const pairs: Record<string, [MotionSpec, MotionSpec]> = {
    换图标: [MOTION.iconOut, MOTION.iconIn],
    换实心: [MOTION.toggleOut, MOTION.toggle],
    数字: [MOTION.digitOut(0), MOTION.digitIn(0)],
    对话框: [MOTION.popOut, MOTION.popIn],
    遮罩: [MOTION.fadeOut, MOTION.fadeIn],
    通知: [MOTION.dropOut, MOTION.dropIn],
    徽标: [MOTION.badgeOut, MOTION.badgeIn],
  }
  for (const [name, [out, into]] of Object.entries(pairs)) expect({ name, ratio: out.duration! / into.duration! <= 0.75, wait: out.delay ?? 0 }).toEqual({ name, ratio: true, wait: 0 })
  expect(parse(TRANSITION.unmark).duration / parse(TRANSITION.mark).duration).toBeLessThan(0.75)
  for (const [name, { enter, exit }] of Object.entries(MACOS_RECIPES)) {
    // 菜单直接出现，没有「来」的那一段；悬停换色来回一样
    if (enter.duration === DURATION.none || name === 'feedback.color') continue
    expect({ name, ratio: exit.duration / enter.duration <= 0.75 }).toEqual({ name, ratio: true })
  }
})

test('弹簧不回弹，只有开关的滑块例外', () => {
  for (const [name, { stiffness, damping }] of Object.entries(SPRING)) expect({ name, bounces: damping / (2 * Math.sqrt(stiffness)) < 1 }).toEqual({ name, bounces: name === 'switch' })
})

const forward = (values: readonly number[]) => {
  const direction = Math.sign(values[values.length - 1]! - values[0]!)
  return values.every((value, i) => i === 0 || value === values[i - 1] || Math.sign(value - values[i - 1]!) === direction)
}

test('尚未抵达终点就回退或原地绕一圈也算回弹', () => {
  for (const values of [[0, 0.8, 0.6, 1], [1, 0.2, 0.4, 0], [0, 0.1, 0]]) expect(forward(values)).toBe(false)
})

test('配方不越过终点再回来：曲线在 0 到 1 之间，中间的值不超出头尾', () => {
  // 提醒晃一下、定位时亮一下、呼吸、流光、接通的光晕本来就不是「从这儿到那儿」；弹簧在上一条
  const others = ['nudge', 'locate', 'breathe', 'aiMark', 'textSweep', 'shimmer', 'shimmerEdge', 'ripple']
  const seen: string[] = []
  for (const [name, recipe] of Object.entries(MOTION)) {
    if (others.includes(name)) continue
    const { duration, easing, keyframes } = (typeof recipe === 'function' ? (recipe as (from: number, index: number) => MotionSpec)(6, 3) : recipe) as MotionSpec
    seen.push(name)
    if (Array.isArray(easing)) expect({ name, inside: Math.min(easing[1]!, easing[3]!) >= 0 && Math.max(easing[1]!, easing[3]!) <= 1 }).toEqual({ name, inside: true })
    // 这两种提示按时刻列帧。行底色停住后褪掉，分段提示有意亮起再褪掉，逐帧核对时刻和透明度。
    if (name === 'rowTint' || name === 'segmentFlash') {
      const stops = name === 'rowTint'
        ? [[0, 1], [600, 1], [2000, 0]] as const
        : [[0, 0], [180, 1], [450, 1], [900, 0]] as const
      expect(duration).toBe(stops[stops.length - 1]![0])
      expect(keyframes).toEqual(stops.map(([ms, opacity]) => ({ offset: ms / duration!, opacity })))
      continue
    }
    for (const [channel, values] of Object.entries(keyframes as Record<string, number[]>)) {
      const [low, high] = [values[0]!, values[values.length - 1]!].sort((a, b) => a - b)
      expect({ name, channel, inside: values.every((value) => value >= low! && value <= high!) }).toEqual({ name, channel, inside: true })
      expect({ name, channel, forward: forward(values) }).toEqual({ name, channel, forward: true })
    }
  }
  expect(seen.includes('rowTint')).toBe(true)
  expect(seen.includes('segmentFlash')).toBe(true)
  expect(seen.length).toBeGreaterThan(20)
})

test('一次动几样，前后错开也在 300 以内停下来', () => {
  const listed = MOTION.fadeUp(99)
  expect(listed.delay! + listed.duration!).toBeLessThanOrEqual(DURATION.layoutBudget)
  const last = MOTION.digitIn(0, 99)
  expect(last.delay).toBe((STAGGER_MAX_ITEMS - 1) * STAGGER_STEP + FOLLOW)
  expect(last.delay! + last.duration!).toBeLessThanOrEqual(DIGITS_MS)
  expect(DIGITS_MS).toBeLessThanOrEqual(DURATION.layoutBudget)
  expect(of(MOTION.iconIn).delay + of(MOTION.iconIn).duration).toBeLessThanOrEqual(DURATION.layoutBudget)
})
