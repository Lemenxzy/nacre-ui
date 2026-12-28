import { AnimatedNode, Canvas, View, cleanup, computed, createAnimatedValue, effect, lifecycle, reduceMotion, signal, token, untracked } from 'nsh'
import type { AnimatedValue, CanvasNumber, CanvasRenderingContext2D } from 'nsh'
import type { ColorToken } from './Icon'
import { MOTION } from './motion'
import { AI_MARK_DURATION, AI_MARK_STILL, blend, pose } from './aiMarkShape'
import type { AiMarkState, Dot } from './aiMarkShape'
import { iconSize } from './textSize'

export type AiMarkProps = {
  /**
   * rest 静止；think 思考、search 查资料、write 输出，循环播放；done 拼成对勾、fail 拼成叉，播一次停住
   * @default 'rest'
   */
  state?: 'rest' | 'think' | 'search' | 'write' | 'done' | 'fail'
  /**
   * 同 `Icon` 的 size
   * @default 16
   */
  size?: number
  /**
   * rest 与 fail 的颜色 token；其余状态固定用 ai 与 ai-dot
   * @default 'muted-foreground'
   */
  color?: ColorToken
  /** 根节点的布局类（外边距、self）；不改颜色 */
  class?: string
  /** 测试标识；画布另带一个写明状态的 `${testID}-playing`、`-still`、`-rest`、`-done`、`-fail` */
  testID?: string
  /** 图标单独表达含义时给，才会进读屏树；工作中同时报忙碌 */
  accessibilityLabel?: string
}

/** 一段动画：从 from 过渡到 state 的队形，phase 是队形自己的进度，enter 是过渡的进度 */
type Run = { from: Dot[]; phase: AnimatedValue; enter: AnimatedValue }
type Scene = { state: AiMarkState; run?: Run }

/** 每秒取这么多个姿态，之间由原生动画插值 */
const POSES_PER_SECOND = 30
const PAINTS = [['neutral', undefined], ['dot', 'ai-dot'], ['ai', 'ai']] as const

const isWorking = (state: AiMarkState) => state === 'think' || state === 'search' || state === 'write'

/** 上面盖着透明度 above 的同色块时，下面一层要画多深，叠出来的总透明度才对 */
const under = (value: CanvasNumber, above: CanvasNumber): CanvasNumber =>
  value instanceof AnimatedNode && above instanceof AnimatedNode ? value.div(above.mul(-1).add(1.001)) : Number(value) / (1.001 - Number(above))

const plus = (a: CanvasNumber, b: CanvasNumber): CanvasNumber => (a instanceof AnimatedNode ? a.add(b) : Number(a) + Number(b))

const loops = new Map<string, Dot[][]>()
/** 一轮的全部姿态，算一次约 4ms，同一状态的图标共用 */
function posesOf(state: AiMarkState, inputRange: number[], size: number): Dot[][] {
  const key = `${state}-${inputRange.length}-${size}`
  const poses = loops.get(key) ?? inputRange.map((phase) => pose(state, phase, size))
  loops.set(key, poses)
  return poses
}

function drawScene(g: CanvasRenderingContext2D, { state, run }: Scene, size: number, color: ColorToken) {
  const count = run ? Math.ceil((AI_MARK_DURATION[state] / 1000) * POSES_PER_SECOND) : 0
  const inputRange = Array.from({ length: count + 1 }, (_, i) => (count ? i / count : AI_MARK_STILL[state]))
  const poses = posesOf(state, inputRange, size)
  const track = (index: number, key: keyof Dot, scale = 1): CanvasNumber => {
    const values = poses.map((dots) => dots[index][key] * scale)
    if (!run) return values[0]
    const start = run.from[index][key] * scale
    if (values.every((value) => value === values[0])) return run.enter.interpolate({ inputRange: [0, 1], outputRange: [start, values[0]] })
    return run.phase.interpolate({ inputRange, outputRange: values.map((value) => value - start) }).mul(run.enter).add(start)
  }
  // 中心点最后画，盖在别的点上面
  for (let index = poses[0].length - 1; index >= 0; index--) {
    const x = track(index, 'x', size)
    const y = track(index, 'y', size)
    const radius = track(index, 'radius', size)
    const layers = PAINTS.filter(([key]) => (run?.from[index][key] ?? 0) > 0 || poses.some((dots) => dots[index][key] > 0))
      .map(([key, paint]) => ({ alpha: track(index, key), paint: paint ?? color }))
    layers.forEach(({ alpha, paint }, i) => {
      const above = layers.slice(i + 1).map((layer) => layer.alpha)
      g.fillStyle = String(token(paint))
      g.globalAlpha = above.length ? under(alpha, above.reduce(plus)) : alpha
      g.beginPath()
      g.arc(x, y, radius, 0, Math.PI * 2)
      g.fill()
    })
  }
}

/** AI 的专属图标：七个点变换队形。工作和完成时带颜色，减少动态效果时停在该状态的静止队形 */
export function AiMark(props: AiMarkProps) {
  const box = () => iconSize(props.size ?? 16)
  // 按值去重：state 往往由别的数据算出来，数据变了、状态没变时不能从头再播
  const state = computed<AiMarkState>(() => props.state ?? 'rest')
  // 原生动画在最小化、被遮住时不会自己停，进后台要手动停
  const animated = computed(() => !reduceMotion() && lifecycle() !== 'background')
  const scene = signal<Scene>({ state: 'rest' })
  let turn = 0

  const halt = async ({ state, run }: Scene) => {
    if (!run) return pose(state, AI_MARK_STILL[state], box())
    const [phase, enter] = await Promise.all([run.phase.stop(), run.enter.stop()])
    return blend(run.from, pose(state, AI_MARK_DURATION[state] ? phase.value : 0, box()), enter.value)
  }

  const show = async (next: AiMarkState, animate: boolean) => {
    const mine = ++turn
    const current = scene()
    if (!animate) {
      void halt(current)
      scene.set({ state: next })
      return
    }
    if (current.state === next && !isWorking(next)) return
    const from = current.run ? await halt(current) : pose(current.state, AI_MARK_STILL[current.state], box())
    if (mine !== turn) return
    // 每段用新的动画值：画布换到新图形的那一帧，起点一定是 from
    const run = { from, phase: createAnimatedValue(0), enter: createAnimatedValue(0) }
    scene.set({ state: next, run })
    void run.enter.timing(1, MOTION.aiMark.enter)
    if (isWorking(next)) void run.phase.keyframes([0, 1], MOTION.aiMark.loop(AI_MARK_DURATION[next]))
    else if (AI_MARK_DURATION[next]) void run.phase.timing(1, MOTION.aiMark.once(AI_MARK_DURATION[next]))
  }

  effect(() => {
    const next = state()
    const animate = animated()
    untracked(() => void show(next, animate))
  })
  cleanup(() => {
    turn++
    void halt(untracked(scene))
  })

  const status = () => (isWorking(state()) ? (animated() ? 'playing' : 'still') : state())
  return (
    <View
      testID={props.testID}
      class={props.class}
      accessible={props.accessibilityLabel !== undefined}
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ busy: isWorking(state()) }}
      style={{ width: box(), height: box() }}
    >
      <View testID={props.testID && isWorking(state()) ? `${props.testID}-${state()}` : undefined}>
        <Canvas
          testID={props.testID ? `${props.testID}-${status()}` : undefined}
          style={{ width: box(), height: box() }}
          draw={(g) => drawScene(g, scene(), box(), props.color ?? 'muted-foreground')}
        />
      </View>
    </View>
  )
}
