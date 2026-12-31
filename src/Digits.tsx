import { Text, View, cleanup, effect, reduceMotion, signal, untracked } from 'nsh'
import type { JSX } from 'nsh'
import { useActive } from './Activity'
import { DIGITS_MS, MOTION, layerMotion, swapStack } from './motion'

export type DigitsProps = {
  /** 显示的字，已经排好格式（「1,286」「3 / 12」「第 9 页」「99+」） */
  value: string
  /** 朝哪边滚：增加从下往上，减少从上往下。不给时按那一段数字自己变大还是变小；倒计时这类看着变大、其实在减的才要给 */
  up?: boolean
  /** 文字的类：字号、字重、颜色。数字要等宽，组件自己加 `tabular-nums` */
  textClass?: string
  /** 按条件加的文字类 */
  textClassList?: Record<string, boolean | undefined>
  /** 最外层的布局类 */
  class?: string
  /** 读屏名；不给时读显示的字 */
  accessibilityLabel?: string
  /** 读屏名后面的补充 */
  accessibilityHint?: string
  /** 换了以后读屏要不要念 */
  accessibilityLiveRegion?: 'none' | 'polite' | 'assertive'
  /** 悬停提示 */
  tooltip?: JSX.Element
  /** 测试用的标识，挂在文字上，读到的始终是整段；正在滚的每一位是 `${testID}-roll`。滚的那三百毫秒里，按字找会多找到叠着的那几层 */
  testID?: string
}

/** 正在滚的一位 */
type Place = {
  /** 第几段数字、从右数第几位：位数变了，个位还是个位 */
  key: string
  /** 在整段字里排第几个 */
  at: number
  char: string
  /** 开始滚时原来的字；新多出来的一位没有 */
  from?: string
  up: boolean
  /** 这次一起变的里面排第几，从左往右 */
  order: number
}

/** 一段数字：中间可以夹千分位和小数点 */
const RUN = /\d+(?:[.,'\u00a0\u202f]\d+)*/g
const isDigit = (char: string) => char >= '0' && char <= '9'

/** 小数点后面有几位。逗号后面正好三位是千分位，不是小数 */
const decimals = (run: string) => {
  const [, mark, tail = ''] = /^[^.]*([.,])(\d+)$/.exec(run) ?? []
  return mark === '.' || (mark === ',' && tail.length !== 3) ? tail.length : 0
}

/** 拆成两样：数字以外的字（`frame`），和一位一位的数。每位按「第几段、从右数第几位」记，99 变 100 时个位对个位 */
function spell(text: string) {
  const runs = [...text.matchAll(RUN)]
  return {
    frame: text.replace(RUN, '0'),
    decimals: runs.map(([run]) => decimals(run)).join(),
    // 前面是负号的，数越大越小。「3-12」「2026-12」中间那一横不算
    size: runs.map(({ 0: run, index = 0 }) => Number(run.replace(/\D/g, '')) * (/(^|\D)[-−]$/.test(text.slice(0, index)) ? -1 : 1)),
    chars: new Map(runs.flatMap(({ 0: run, index = 0 }, n) => [...run].map((char, i) => [`${n}-${run.length - 1 - i}`, { run: n, at: index + i, char }] as const))),
  }
}

/** 从 `from` 到 `to` 变了的那几位，连同 `rolling` 里还没滚完的。数字以外的字变了、小数位数变了，对不上位，返回空的：直接换 */
function moved(from: string, to: string, rolling: readonly Place[], up: boolean | undefined): Place[] {
  const [old, next] = [spell(from), spell(to)]
  if (old.frame !== next.frame || old.decimals !== next.decimals) return []
  const places: Place[] = []
  let order = 0
  for (const [key, { run, at, char }] of next.chars) {
    const was = old.chars.get(key)?.char
    if (was !== undefined && isDigit(was) !== isDigit(char)) return []
    if (!isDigit(char)) continue
    const running = rolling.find((place) => place.key === key)
    if (char !== was) places.push({ key, at, char, from: was, up: up ?? next.size[run]! > old.size[run]!, order: order++ })
    else if (running) places.push({ ...running, at })
  }
  return order ? places : []
}

/**
 * 会变的数字：只有变了的那几位滚一格——旧的先走，新的随后，增加从下往上、减少从上往下；没变的位、数字以外的字一直在原处，框不重排。
 * 始终是一整段字，变的那三百来毫秒里只把变了的几位透明、上面叠着滚；读屏、选中、测试读到的都是整段。
 * 首次挂载不播；减少动态效果、所在的页面切走了，直接换；连着变、变到一半又变回去，都从眼下的样子接着滚。
 * 字和符号变了（「99」变「99+」）、小数位数变了，对不上位，也直接换；位数变少时，多出来的那几位当场撤，剩下的照样滚
 */
export function Digits(props: DigitsProps) {
  const active = useActive()
  /** 滚着的时候是哪段字、哪几位；不滚是空的 */
  const roll = signal<{ text: string; places: readonly Place[] } | undefined>(undefined)
  const height = signal(16)
  let last = untracked(() => props.value)
  let timer: ReturnType<typeof setTimeout> | undefined
  effect(() => {
    const now = props.value
    if (!active() || reduceMotion()) {
      last = now
      clearTimeout(timer)
      roll.set(undefined)
      return
    }
    if (now === last) return
    const from = last
    last = now
    untracked(() => {
      clearTimeout(timer)
      const places = moved(from, now, roll()?.places ?? [], props.up)
      if (!places.length) return roll.set(undefined)
      roll.set({ text: now, places })
      timer = setTimeout(() => roll.set(undefined), DIGITS_MS)
    })
  })
  cleanup(() => clearTimeout(timer))
  const face = () => `tabular-nums ${props.textClass ?? ''}`
  /** 整段字；正在滚的那几位透明，位置照占 */
  const whole = () => {
    const now = roll()
    if (!now) return props.value
    const pieces: JSX.Element[] = []
    let from = 0
    for (const { at, char } of now.places) {
      pieces.push(now.text.slice(from, at), <Text class="text-transparent">{char}</Text>)
      from = at + 1
    }
    return [...pieces, now.text.slice(from)]
  }
  return (
    <View class={`relative ${props.class ?? ''}`}>
      <Text
        testID={props.testID}
        accessibilityLabel={props.accessibilityLabel}
        accessibilityHint={props.accessibilityHint}
        accessibilityLiveRegion={props.accessibilityLiveRegion}
        tooltip={props.tooltip}
        onLayout={(e) => height.set(e.bounds.size.height)}
        class={face()}
        classList={props.textClassList}
      >
        {whole()}
      </Text>
      <Each of={roll()?.places ?? []} key={(place) => place.key}>
        {(place) => <Rolling place={place()} lead={(roll()?.text ?? props.value).slice(0, place().at)} testID={props.testID && `${props.testID}-roll`} class={face()} classList={props.textClassList} shift={Math.round(untracked(height) * 0.35)} />}
      </Each>
    </View>
  )
}

/** 滚动的一位，叠在整段字上。和它前面那段透明的字（`lead`）排在同一行里，位置和整段字里的一模一样，滚完撤掉时一个像素都不挪 */
function Rolling(props: { place: Place; lead: string; testID?: string; class: string; classList?: DigitsProps['textClassList']; shift: number }) {
  const stack = swapStack<string | undefined>(untracked(() => props.place.from))
  effect(() => {
    const char = props.place.char
    untracked(() => stack.swap(char))
  })
  /** 新的从这一头来，旧的往另一头走 */
  const shift = () => (props.place.up ? props.shift : -props.shift)
  return (
    <View testID={props.testID} accessibilityElementsHidden class="absolute inset-0" style={{ pointerEvents: 'none' }}>
      <Each of={stack.layers()} key={(layer) => layer.id}>
        {(layer) => {
          const { id, value: char } = untracked(layer)
          if (char === undefined) return null
          const motion = layerMotion(stack, id, {
            enter: id === 0 ? undefined : untracked(() => MOTION.digitIn(shift(), props.place.order)),
            leave: () => MOTION.digitOut(-shift(), props.place.order),
            back: () => MOTION.digitIn(0),
          })
          return (
            <View class="absolute left-0 top-0" style={motion.style}>
              <Text class={props.class} classList={props.classList}><Text class="text-transparent">{props.lead}</Text>{char}</Text>
            </View>
          )
        }}
      </Each>
    </View>
  )
}
