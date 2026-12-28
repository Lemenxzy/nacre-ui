import { Text, View, cleanup, createAnimatedValue, effect, reduceMotion, signal, untracked } from 'nsh'
import type { JSX, Signal } from 'nsh'
import { SurfaceToneContext, surfaceFill } from '../cardSurface'
import { SPRING, springTo } from '../motion'
import { TEXT_SIZE } from '../textSize'

/** 动作按钮的底色：neutral 灰、brand 主题色、destructive 红 */
export type SwipeRowTone = 'neutral' | 'brand' | 'destructive'

/** 自己画的按钮拿到的东西 */
export type SwipeRowButton = {
  /** 库排好的类：尺寸、底色、按下和焦点，原样放到按钮根节点上 */
  class: string
  /** 排好颜色和字号的文字 */
  content: JSX.Element
  /** 按钮的 testID：`${行的 testID}-${key}` */
  testID: string
  /** 读屏名，就是 `label` */
  accessibilityLabel: string
  /** 这个动作现在不能用；按钮自己画禁用的样子 */
  disabled: boolean
  /** 收起这一行 */
  close: () => void
}

export type SwipeRowAction = {
  /** 读屏自定义动作的名字，也是按钮 testID 的后缀 */
  key: string
  /** 按钮上的字，也是读屏名 */
  label: string
  /**
   * 底色：neutral 灰、brand 主题色、destructive 红（删除、结束，放最右）
   * @default 'neutral'
   */
  tone?: SwipeRowTone
  /** 这个动作现在不能用：按钮变淡、按不动，读屏的自定义动作里也没有它 */
  disabled?: boolean
  /** 点按和读屏自定义动作的回调；点按时先收起行再调用 */
  onPress: () => void
  /** 自己画按钮（点按弹菜单这类）：返回的视图替换默认按钮，选完要收起行就调 `close` */
  button?: (button: SwipeRowButton) => JSX.Element
}

export type SwipeRowProps = {
  /** 行的标识；同一时刻只有一行展开，列表复用格子时换了 key 的行直接归位 */
  rowKey: string
  /** 露出来的动作，从左到右，不超过三个 */
  actions: SwipeRowAction[]
  /** 展开时行身左移的距离（行首到文字起点再留出边距）：按钮从右缘盖上来，行身只让出这一截，其余内容仍可见 */
  shift: number
  /** 挂上时就是展开的（第一次用时引导）；只在创建时读一次 */
  defaultOpen?: boolean
  /** 根节点的布局类（外边距），不改颜色 */
  class?: string
  /** 行身的 testID；按钮是 `${testID}-${action.key}` */
  testID?: string
  /** 行的内容，自己带角色、读屏名和点按；底色跟着外面走，不用铺 */
  children: JSX.Element
}

const openRow: Signal<string | null> = signal<string | null>(null)

/** 收起展开的行；返回是否真有行被收起（行的点按据此只收起、不进详情） */
export function closeSwipeRows(): boolean {
  if (untracked(openRow) === null) return false
  openRow.set(null)
  return true
}

// 焦点环画在里面（行会裁切），用字的颜色：焦点色压在这几种实底上分不出来
const TONE_CLASS: Record<SwipeRowTone, { bg: string; press: string; fg: string }> = {
  neutral: { bg: 'bg-muted-foreground outline-background', press: 'active:bg-text-secondary', fg: 'text-background' },
  brand: { bg: 'bg-primary outline-primary-foreground', press: 'active:bg-primary-pressed', fg: 'text-primary-foreground' },
  destructive: { bg: 'bg-destructive outline-destructive-foreground', press: 'active:bg-destructive-pressed', fg: 'text-destructive-foreground' },
}

// 松手时按位置加 0.2s 惯性投影判断：越过按钮总宽一半就展开，否则收回
const FLING_PROJECTION = 0.2
const OFFSCREEN = 10_000

/**
 * 左滑露出尾部动作的行。只绑水平拖动，竖向手势照常交给列表滚动；开另一行、滚动列表（调用方接 `closeSwipeRows`）都会收起当前行。
 * 有行展开时点任一行只收起：行的点按先调 `closeSwipeRows()`，返回 true 就不继续。
 */
export function SwipeRow(props: SwipeRowProps) {
  const x = createAnimatedValue(0)
  const width = signal(0)
  const surface = SurfaceToneContext()
  if (untracked(() => props.defaultOpen)) openRow.set(untracked(() => props.rowKey))
  const open = () => openRow() === props.rowKey
  /** 按钮层露着：拖动中、展开着、收回去的路上。收好以后整层藏起来，键盘走不到看不见的按钮上 */
  const shown = signal(untracked(open))
  const rest = () => {
    if (untracked(reduceMotion)) {
      x.set(0)
      shown.set(false)
      return
    }
    // 半路又被拖住时弹簧报没走完，按钮层留着
    x.spring(0, SPRING.glide).then(({ finished }) => { if (finished && !untracked(open)) shown.set(false) }, () => {})
  }
  let key = untracked(() => props.rowKey)
  let wasOpen = untracked(open)
  effect(() => {
    const next = props.rowKey
    if (next === key) return
    key = next
    wasOpen = untracked(open)
    x.set(wasOpen ? -untracked(width) : 0)
    shown.set(wasOpen)
  })
  effect(() => {
    const now = open()
    if (wasOpen && !now) untracked(rest)
    wasOpen = now
  })
  const rowShift = () => x.interpolate({ inputRange: [-props.shift, 0], outputRange: [-props.shift, 0], extrapolateLeft: 'clamp', extrapolateRight: 'extend' })
  const actionsShift = () => {
    const w = width()
    if (w <= 0) return OFFSCREEN
    return x.interpolate({ inputRange: [-w, 0], outputRange: [0, w], extrapolateLeft: 'clamp', extrapolateRight: 'extend' })
  }
  const close = () => openRow.set(null)
  const usable = () => props.actions.filter((action) => action.disabled !== true)
  cleanup(() => {
    if (untracked(openRow) === props.rowKey) openRow.set(null)
  })
  return (
    <View class={`relative overflow-hidden ${props.class ?? ''}`}>
      <View
        testID={props.testID}
        pan={{ x }}
        onPanStart={() => {
          shown.set(true)
          const current = untracked(openRow)
          if (current !== null && current !== props.rowKey) close()
        }}
        onPanEnd={(e) => {
          const w = untracked(width)
          const projected = (e.value?.x ?? 0) + e.velocity.x * FLING_PROJECTION
          if (w > 0 && projected < -w / 2) {
            openRow.set(props.rowKey)
            springTo(x, -w, 'glide')
          } else {
            // 已经展开的行往回滑：收起由上面的 effect 接手；没展开的弹回去
            if (!closeSwipeRows()) rest()
          }
        }}
        accessibilityActions={usable().map((a) => ({ name: a.key, label: a.label }))}
        onAccessibilityAction={(e) => usable().find((a) => a.key === e.actionName)?.onPress()}
        style={{ translate: [rowShift(), 0] }}
      >
        {props.children}
      </View>
      <View
        class="absolute top-0 bottom-0 right-0 flex-row"
        // 收起时按钮层平移在屏外，headless 的命中测试不跟原生组件的平移，会把它当成还盖在行上：只在展开时接点按
        classList={{ 'pointer-events-none': !open(), invisible: !shown() }}
        accessibilityElementsHidden={!open()}
        onLayout={(e) => {
          width.set(e.bounds.size.width)
          // 一挂上就展开，或展开着时按钮的字变了：总宽变了，直接对齐新的宽
          if (untracked(open)) x.set(-e.bounds.size.width)
        }}
        style={{ translate: [actionsShift(), 0] }}
      >
        {props.actions.map((action) => {
          const tone = TONE_CLASS[action.tone ?? 'neutral']
          const disabled = action.disabled === true
          const testID = `${props.testID ?? 'swipe'}-${action.key}`
          const buttonClass = `min-w-18 px-3 items-center justify-center -outline-offset-[1.5px] focus-visible:outline-[1.5px] ${tone.bg} ${disabled ? 'opacity-40' : tone.press}`
          const content = <Text class={`${TEXT_SIZE.small} font-medium ${tone.fg}`}>{action.label}</Text>
          return (
            // 禁用的按钮变淡，下面垫一块和外面同色的底，行里的字不透上来
            <View class="flex-row" style={disabled ? surfaceFill(surface) : undefined}>
              {action.button ? action.button({ class: buttonClass, content, testID, accessibilityLabel: action.label, disabled, close }) : (
                <View
                  role="button"
                  testID={testID}
                  accessibilityLabel={action.label}
                  disabled={disabled}
                  onPress={() => {
                    close()
                    action.onPress()
                  }}
                  class={buttonClass}
                >
                  {content}
                </View>
              )}
            </View>
          )
        })}
      </View>
    </View>
  )
}
