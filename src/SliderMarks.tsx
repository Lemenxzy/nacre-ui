import { View, announce, computed, effect, signal, untracked } from 'nsh'
import type { GestureResponderEvent, JSX, ViewRef } from 'nsh'
import { useWindowKeymap } from './Activity'
import { markTintClass } from './surface'
import { TextHint } from './textHint'
import { TOUCH } from './textSize'

/** 滑条上的一个标记：录音里命中的一处、播放列表里的分段点 */
export type SliderMark = {
  /** 这一组里唯一 */
  key: string
  /** 在滑条上的位置，和 `value` 同一个刻度，不必落在 `step` 上；超出范围的画在两端 */
  value: number
  /** 默认 neutral。越严重画得越高，不只靠颜色分。几个叠在一起时，严重的画在上面、按下去也先算它；一样严重的，算排在最后的那个 */
  tone?: 'neutral' | 'warning' | 'destructive'
  /** 名字，写清是什么、在哪：「未核实身份，02:13」。指针停在标记旁、手指按着时写在它上面，也是读屏名。读屏先念轻的、最后念出错的，不按位置先后，所以在哪一定要写 */
  label: string
}

const MARK_WIDTH = 3
/** 轻重也用高矮分，灰度下照样认得出。最矮的也要比轨道上下各多出 3：压在已走过的那一段上时，全靠多出来的部分看见 */
const MARK_HEIGHT = { neutral: 10, warning: 14, destructive: 18 }
/** 名字离标记中线至少多远。桌面贴着最高的标记；手机要写在手指上方，指腹从按着的那一点往上还要盖住二十多 */
const NAME_ABOVE = TOUCH ? 48 : MARK_HEIGHT.destructive / 2 + 4
/** 指针停多久才写名字；刚收起多久以内挪到别的标记，马上写。和库里别的提示一样：标记自己收不到指针，原生的计时用不上 */
const NAME_WAIT = 500
const NAME_GRACE = 300
/** 按下的点离标记多近算按在标记上：左右合起来是标准的命中区（桌面 24、手机 44）。离谁近算谁，所以挨着的两个从中点分开，不重叠 */
const REACH = TOUCH ? 22 : 12
/** 按下后横着挪开超过这么多，就不算按标记了；又比竖着多，就是在拖滑条。竖着和按钮一样，离开滑条才算挪开 */
const SLOP = TOUCH ? 8 : 3
const FILL = { neutral: 'bg-muted-foreground', warning: 'bg-warning', destructive: 'bg-destructive' }
const WEIGHT = { neutral: 0, warning: 1, destructive: 2 }

export type MarkedTrackProps = {
  marks: readonly SliderMark[]
  value: number
  min: number
  max: number
  step: number
  disabled?: boolean
  class: string
  /** 把手的直径：把手正压着的标记不画 */
  knob: number
  testID?: string
  onChange?: (value: number) => void
  onChangeEnd?: (value: number) => void
  onMarkPress?: (mark: SliderMark) => void
  /** 滑条本身，两个回调接给它 */
  children: (track: { onChange: (value: number) => void; onChangeEnd: (value: number) => void }) => JSX.Element
}

/** 滑条在窗口里的位置 */
type Box = { left: number; top: number; bottom: number }
/**
 * 从按下到这一次有了结果。坐标都从窗口左上量：`x`、`y` 是按下的那一点，`at` 是没挪开时手指最后在哪，`high`、`low` 是手指到过的最高和最低。
 * `on` 是按下的地方有没有标记，这一次算按标记还是用滑条，按下时就定了；量好滑条的位置才知道。`moved` 是挪开过，`dragged` 是横着拖过。
 * `wait` 是滑条报过、还没往外报的值。`end` 是滑条报的「改完了」：它和松手谁先谁后各端不同，两种都要接得住
 */
type Gesture = {
  x: number
  y: number
  at: number
  high: number
  low: number
  moved: boolean
  dragged: boolean
  measured: Promise<unknown>
  box?: Box
  on?: boolean
  wait?: number[]
  end?: number
  done?: boolean
}

/**
 * 滑条加一层标记。标记不接指针，按下和拖动都落在滑条上，再密也不挡；松手时没有拖动、又离某个标记很近，才算按了它。
 * 标记自己的 onPress 只给读屏用，不进 Tab 序列：有几个标记，就要多按几次 Tab。键盘在滑条上按 ⌥← / ⌥→ 逐个跳
 */
export function MarkedTrack(props: MarkedTrackProps) {
  const width = signal(0)
  /** 拖动途中把手在哪；没在拖就是 value */
  const live = signal<number | undefined>(undefined)
  let root: ViewRef | undefined
  let gesture: Gesture | undefined
  /** 上一次跳到的标记，和跳完停在哪。标记在 30、调用方从 28 开播时，只看值的话，往后跳会一直回到同一个。调用方还没改值时，停在哪先空着；`before` 是跳之前在哪 */
  let last: { key: string; at: number; from?: number; before: number } | undefined

  const place = (value: number) => {
    const span = props.max - props.min
    // 值映射的那段两头各收半个把手，标记和把手的中心才对得上
    return props.knob / 2 + (span > 0 ? Math.min(1, Math.max(0, (value - props.min) / span)) * (width() - props.knob) : 0)
  }
  const marks = () => [...props.marks].sort((a, b) => WEIGHT[a.tone ?? 'neutral'] - WEIGHT[b.tone ?? 'neutral'])
  /** 把手压着的标记不画。按着的那个例外：按下去把手就到手指下面了，松手还要回到标记上，标记得一直看得见 */
  const covered = (mark: SliderMark) => Math.abs(place(mark.value) - place(live() ?? props.value)) < props.knob / 2

  /** 这一点够不够得着它。靠两头的标记，滑条外面那一截按不到，少掉的补到里面这边，合起来还是一整个命中区 */
  const reaches = (at: number, x: number) => {
    const before = Math.min(REACH, at)
    const after = Math.min(REACH, width() - at)
    return x >= at - Math.max(before, 2 * REACH - after) && x <= at + Math.max(after, 2 * REACH - before)
  }
  /** 离这一点最近、够得着的标记；一样近时取严重的，一样严重取排在最后的 */
  const nearest = (x: number) => {
    let found: SliderMark | undefined
    let best = Infinity
    for (const mark of marks()) {
      const at = place(mark.value)
      const away = Math.abs(at - x)
      if (away <= best && reaches(at, x)) [found, best] = [mark, away]
    }
    return found
  }
  /** 按了没人接的标记只是看的：指着不变色，也不出名字 */
  const pressable = () => !props.disabled && !!(props.onMarkPress ?? props.onChangeEnd ?? props.onChange)
  /** 指针在哪、按着的手指在哪，都从滑条左边量。拖起来以后两样都没有：松手落在哪和标记无关 */
  const pointer = signal<number | undefined>(undefined)
  const held = signal<number | undefined>(undefined)
  /** 现在按下去、或者松手，会跳到的标记 */
  const aimed = computed(() => {
    const x = held() ?? pointer()
    return x === undefined || !pressable() ? undefined : nearest(x)
  })
  const naming = createNaming(computed(() => aimed()?.key))
  const inside = (mark: SliderMark) => Math.min(props.max, Math.max(props.min, mark.value))
  const press = (mark: SliderMark) => {
    if (props.disabled) return
    const value = inside(mark)
    const before = untracked(() => props.value)
    props.onChange?.(value)
    // 两个都报，在里面跳转的调用方就会跳两次
    if (props.onMarkPress) props.onMarkPress(mark)
    else props.onChangeEnd?.(value)
    const now = untracked(() => props.value)
    // 本来就停在这个标记上，再按一次：值不会变，停在哪照旧
    const again = last?.key === mark.key && last.from !== undefined && before >= last.from - slack() ? last.from : undefined
    last = { key: mark.key, at: value, before, from: now === before && Math.abs(now - value) > slack() ? again : now }
  }
  /** 播放器落得不准，差一格以内不算差 */
  const slack = () => props.step || (props.max - props.min) / 100
  // 值晚一点才到：头一回到了标记这边，才知道停在哪。往标记走的路上跟着往前记，跨段加载先退回段首、再到位的，记的是到位以后的
  effect(() => {
    const now = props.value
    if (!last) return
    if (last.from === undefined && now > last.at + untracked(slack)) {
      // 没跳成，接着播远了：不算停在它上面。从后面往回跳、落在标记后面一点的：到了
      if (now > last.before + untracked(slack)) last = undefined
      else if (now < last.before) last.from = last.at
      return
    }
    last.from = Math.max(last.from ?? now, Math.min(now, last.at))
  })

  /** 前面或后面紧挨着的标记，按位置排，不分轻重 */
  const beside = (way: -1 | 1) => {
    const line = [...props.marks].sort((a, b) => a.value - b.value)
    // 按键这一刻才看还在不在：退到了落点前面，就是从别处跳开了。加载途中先退回段首再到位的不受影响
    const here = last && (last.from === undefined || props.value >= last.from - slack()) ? line.findIndex((mark) => mark.key === last!.key) : -1
    // 值还在路上：当它已经到了
    const value = here >= 0 && last!.from === undefined ? last!.at : props.value
    if (way > 0) return line.find((mark, index) => (here < 0 ? inside(mark) > value : index > here && inside(mark) >= value))
    // 还停在上次那个标记上，往前就是它前面的一个；播过去走远了，先回到最近的
    const on = here >= 0 && (inside(line[here]!) >= value || covered(line[here]!))
    return line.findLast((mark, index) => (on ? index < here : inside(mark) < value))
  }
  const jump = (way: -1 | 1) => {
    if (gesture && !gesture.done) return
    const mark = beside(way)
    if (!mark) return
    // 方向键还按着就来跳，松开时那次「改完了」不算数，免得盖住标记的位置
    gesture = { x: 0, y: 0, at: 0, high: 0, low: 0, moved: false, dragged: false, measured: Promise.resolve(), done: true }
    press(mark)
    // 读屏只会念滑条的新数值，跳到了哪一处要另外说
    announce(mark.label)
  }
  const focused = signal(false)
  const some = computed(() => props.marks.length > 0)
  const keys = useWindowKeymap()
  effect(() => {
    if (focused() && some() && !props.disabled) return keys.bind({ 'alt+left': () => jump(-1), 'alt+right': () => jump(1) })
  })

  /** 滑条改值，往外报。拖过、按过方向键，就不再停在上次那个标记上了 */
  const change = (value: number) => {
    live.set(value)
    last = undefined
    props.onChange?.(value)
  }
  /** 攒着的照原样补报，往后来一个报一个 */
  const flush = (from: Gesture) => {
    const wait = from.wait
    from.wait = undefined
    wait?.forEach(change)
  }
  const settle = (from: Gesture, mark: SliderMark | undefined, cancelled = false) => {
    if (gesture !== from) return
    naming.hush()
    live.set(undefined)
    held.set(undefined)
    // 按了标记、滑开取消了，滑条的「改完了」还没到：留着，到了吞掉，免得盖住标记的位置。
    // 值没变过也要留：按在把手上手抖一下，滑条不报 onChange，松手后照样报「改完了」；一动没动的不报，留到下一次改值再丢
    gesture = (mark || cancelled) && from.end === undefined ? from : undefined
    from.done = true
    if (mark) return press(mark)
    // 取消的什么都没往外报过，也就没有要放回去的
    if (cancelled) return
    flush(from)
    if (from.end !== undefined) props.onChangeEnd?.(from.end)
  }
  const at = (from: Gesture, x: number) => (from.box ? nearest(x - from.box.left) : undefined)
  /** 挪开没有。横着挪一点就算；竖着要离开滑条，从边上按下去的手抖一下也不算 */
  const stray = (from: Gesture, across = 0) => {
    const box = from.box
    if (from.moved || !(across > SLOP || (box && (from.high < Math.min(box.top, from.y - SLOP) || from.low > Math.max(box.bottom, from.y + SLOP))))) return
    from.moved = true
    naming.hush()
    held.set(undefined)
    pointer.set(undefined)
  }
  const down = (e: GestureResponderEvent) => {
    if (props.disabled) return
    // 没有标记时什么都不用等
    const from: Gesture = { x: e.pageX, y: e.pageY, at: e.pageX, high: e.pageY, low: e.pageY, moved: false, dragged: false, wait: untracked(some) ? [] : undefined, measured: Promise.resolve() }
    gesture = from
    if (!TOUCH && !untracked(naming.open)) naming.hush()
    from.measured = Promise.resolve(root?.measure()).catch(() => null).then((m) => untracked(() => {
      if (m) from.box = { left: m.pagePosition.x, top: m.pagePosition.y, bottom: m.pagePosition.y + m.bounds.size.height }
      from.on = at(from, from.x) !== undefined
      if (gesture !== from || from.done) return
      // 按下的地方没有标记，就是在用滑条：滑条报什么，调用方就收到什么
      if (!from.on) return flush(from)
      // 和 held 一起记：把手先盖到标记上、再把它画出来，标记会闪一下
      if (from.wait?.length) live.set(from.wait.at(-1))
      stray(from)
      if (!from.moved) held.set(from.at - from.box!.left)
    }))
  }
  const move = (e: GestureResponderEvent) => {
    const from = gesture
    if (!from || from.done || from.dragged) return
    const across = Math.abs(e.pageX - from.x)
    const along = Math.abs(e.pageY - from.y)
    from.high = Math.min(from.high, e.pageY)
    from.low = Math.max(from.low, e.pageY)
    stray(from, across)
    // 竖着滑开时横着总会偏一点，滑得越远偏得越多，不当成拖；横着偏出一个命中区、又有竖着的一半，才是斜着拖。拖起来以后再往上下偏，照旧是拖
    from.dragged = across > SLOP && (across >= along || (across > REACH && 2 * across >= along))
    if (from.dragged) return flush(from)
    if (from.moved) return
    from.at = e.pageX
    if (!from.on) return
    held.set(from.at - from.box!.left)
    // 按着时指针的移动不另报，松手以后还停在这里
    if (untracked(pointer) !== undefined) pointer.set(from.at - from.box!.left)
  }
  /** 手抬起来，或者被系统拿走（外层跟着手指滚起来了）。按在标记上的：没挪开就是按了它，挪开了当没按过。其余的照常报改完了 */
  const release = (lost: boolean) => {
    const from = gesture
    if (!from || from.done) return
    if (from.dragged) return settle(from, undefined)
    void from.measured.then(() => untracked(() => {
      if (!from.on) settle(from, undefined)
      else if (from.moved || lost) settle(from, undefined, true)
      else settle(from, at(from, from.at))
    }))
  }

  return (
    <View
      ref={(node) => (root = node)}
      class={props.class}
      classList={{ 'opacity-40': props.disabled === true }}
      onLayout={(e) => width.set(e.bounds.size.width)}
      onTouchStart={down}
      onTouchMove={move}
      onTouchEnd={(e) => {
        move(e)
        release(false)
      }}
      onTouchCancel={() => release(true)}
      onMouseMove={TOUCH ? undefined : (e) => void (e.pressedButton === null && pointer.set(e.position.x))}
      onMouseLeave={TOUCH ? undefined : () => pointer.set(undefined)}
      onFocusIn={() => focused.set(true)}
      onFocusOut={() => focused.set(false)}
    >
      {props.children({
        onChange: (value) => {
          // 上一次按标记已经有了结果，又来改值：是键盘或读屏在调，跟那一次没关系了
          if (gesture?.done) gesture = undefined
          if (!gesture?.wait) return change(value)
          // 按在标记旁，还没拖起来：先攒着。松手会跳到标记，滑开就不算，中间这些值调用方用不上；报了，它就要等一个「改完了」
          gesture.wait.push(value)
          if (gesture.on) live.set(value)
        },
        onChangeEnd: (value) => {
          const from = gesture
          if (from && !from.done) return void (from.end = value)
          gesture = undefined
          live.set(undefined)
          if (!from) props.onChangeEnd?.(value)
        },
      })}
      <View class="absolute left-0 right-0 top-0 bottom-0 justify-center" style={{ pointerEvents: 'none' }}>
        <Each of={width() > 0 ? marks() : []} key={(mark) => mark.key}>
          {(mark) => (
            <View
              testID={props.testID ? `${props.testID}-mark-${mark().key}` : undefined}
              class={`absolute rounded-full ${FILL[mark().tone ?? 'neutral']}`}
              classList={{ 'opacity-0': covered(mark()) && !(held() !== undefined && aimed()?.key === mark().key) }}
              style={{ left: Math.round(place(mark().value) - MARK_WIDTH / 2), width: MARK_WIDTH, height: MARK_HEIGHT[mark().tone ?? 'neutral'] }}
              role="button"
              accessibilityLabel={mark().label}
              focusable={false}
              // 指针到不了这里：只有读屏「激活」会来。无头运行会越过 pointerEvents 直接按到标记上，按下不往外传，免得外层再算一遍
              onTouchStart={(e) => e.stopPropagation()}
              onPress={() => {
                gesture = undefined
                press(mark())
              }}
            >
              <If when={aimed()?.key === mark().key}>
                <View testID={props.testID ? `${props.testID}-mark-${mark().key}-lit` : undefined} class={`absolute inset-0 rounded-full ${markTintClass(held() !== undefined)}`} />
              </If>
            </View>
          )}
        </Each>
        <MarkName mark={aimed()} open={naming.open()} left={(mark) => Math.round(place(mark.value) - MARK_WIDTH / 2)} />
      </View>
    </View>
  )
}

/**
 * 名字什么时候写出来。指针第一次停到标记旁等 500；开着的时候挪到别的标记跟着换，刚离开 300 以内又到了一个，马上写。
 * 按过以后收起，离开这个标记再回来才重新算。手指没有悬停，按下就写，不然轻点一下永远看不到
 */
function createNaming(target: () => string | undefined) {
  const open = signal<boolean | 'now'>(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let left = -Infinity
  let done: string | undefined
  effect(() => {
    const key = target()
    if (key !== undefined && key === done) return
    done = undefined
    if (key === undefined) {
      if (untracked(open)) left = performance.now()
      open.set(false)
    } else if (!untracked(open)) {
      if (TOUCH) open.set(true)
      else if (performance.now() - left < NAME_GRACE) open.set('now')
      else timer = setTimeout(() => open.set(true), NAME_WAIT)
    }
    return () => clearTimeout(timer)
  })
  return {
    open,
    hush: () => {
      clearTimeout(timer)
      done = untracked(target)
      open.set(false)
    },
  }
}

/** 指着、按着的那个标记叫什么。整条滑条只有一个气泡，换标记时挪过去；锚点一样高，气泡上下不跳 */
function MarkName(props: { mark: SliderMark | undefined; open: boolean | 'now'; left: (mark: SliderMark) => number }) {
  // 收起途中还写着刚才那个名字，留在刚才的位置
  let last: SliderMark | undefined
  const shown = () => (last = props.mark ?? last)
  return (
    <View accessibilityElementsHidden class="absolute" style={{ left: shown() ? props.left(shown()!) : 0, width: MARK_WIDTH, height: MARK_HEIGHT.destructive }}
      tooltip={<TextHint text={shown()?.label ?? ''} placement="top" gap={NAME_ABOVE - 4 - MARK_HEIGHT.destructive / 2} open={props.mark === undefined ? false : props.open} />} />
  )
}
