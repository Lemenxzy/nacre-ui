import { Text, View, context, createMotion, effect, untracked } from 'nsh'
import { GroundFill } from './GroundFill'
import { formatBadge } from './format'
import { MOTION, Presence, presenceMotion } from './motion'
import type { Leave } from './motion'
import { TEXT_SIZE, TOUCH } from './textSize'
import { SidebarRail } from './sidebarRail'

/** 旧的圆点色调：recording 等于 `tone="destructive" size="xs"`，live 等于 `tone="success" size="xs"`，仍可用、效果相同 */
export type BadgeDotTone = 'brand' | 'neutral' | 'success' | 'destructive' | 'recording' | 'live'

/**
 * - `soft`：淡底胶囊 + 同色字（默认）
 * - `solid`：实底胶囊
 * - `plain`：只有灰色数字，不铺底，给不催人的计数
 * - `dot`：一个实心圆点，只说「这里有事」，不说几件
 * - `overlay`：叠在图标角上的圆点，外面隔一圈和图标所在的面同色的底
 */
export type BadgeVariant = 'soft' | 'solid' | 'plain' | 'dot' | 'overlay'
/**
 * brand：品牌色（默认，未读这类「有事要看」）；neutral：中性灰；success：正在进行（通话中），只给圆点用；
 * destructive：出错、失败、录音这类真正的警示才用（红色只表示危险与错误，NSH Design Guides「destructive only for destructive actions and errors」）。
 * `'attention'` 是 destructive 的旧名（已弃用，改用 destructive），仍可用、效果相同
 */
export type BadgeTone = 'destructive' | 'brand' | 'neutral' | 'success' | 'attention'
type CountTone = Exclude<BadgeTone, 'attention' | 'success'>

export type BadgeProps = {
  /** 计数；0 不显示。`dot` 不看它；`overlay` 给了就在大于 0 时亮，读屏念条数，不给由调用方控制显隐 */
  count?: number
  /**
   * 计数的样子，或者换成一个圆点。放进收起的侧栏时自动变成 `overlay`
   * @default 'soft'
   */
  variant?: BadgeVariant
  /**
   * 色调。只靠颜色分不清两种圆点，旁边要有字（`success` 只给圆点用，计数写它按 brand 画）
   * @default 'brand'
   */
  tone?: BadgeTone | BadgeDotTone
  /**
   * 圆点的大小：sm 是 8pt 提醒点；xs 是 6pt，放在计时、状态文字旁边。计数不看它
   * @default 'sm'
   */
  size?: 'xs' | 'sm'
  /** 读屏念的完整说法（「3 条待处理留言」）。计数不给就只念数字；圆点单独出现时必须给，旁边已经写着同样的字就不给，免得念两遍 */
  accessibilityLabel?: string
  /**
   * 旧写法，效果一样
   * @deprecated 用 `accessibilityLabel`
   */
  label?: string
  /**
   * 旧写法，效果和 `variant="dot"` 一样；和 `ring` 一起给等于没给条数的 `variant="overlay"`
   * @deprecated 用 `variant="dot"`
   */
  dot?: boolean
  /**
   * 旧写法，效果和 `variant="overlay"` 一样
   * @deprecated 用 `variant="overlay"`
   */
  ring?: boolean
  /** 根节点的布局类 */
  class?: string
  /** 根节点的 testID；圆点另有 `${testID}-fill`，叠角时外圈是 `${testID}-ring` */
  testID?: string
}

/**
 * 收起后的侧栏把计数显示为圆点。用 getter 切换行尾与叠角，保留原来的 Badge。
 */
export const BadgeOverlay = context<boolean | (() => boolean)>(false)

/**
 * 计数所在的行或页签正选中。选中底和计数的淡底差不多深，胶囊会糊在上面，给它描一圈 1pt 边；
 * 点换成深一档的颜色，品牌色的和图标页签的点一样（noticeDot.ts）。
 */
export const BadgeOnSelected = context<boolean | (() => boolean)>(false)

const SOFT: Record<CountTone, string> = { destructive: 'bg-destructive/10', brand: 'bg-brand-subtle', neutral: 'bg-fill-subtle' }
const SOFT_TEXT: Record<CountTone, string> = { destructive: 'text-destructive-text', brand: 'text-brand-text', neutral: 'text-text-secondary' }
const SOFT_EDGE: Record<CountTone, string> = { destructive: 'border-destructive/25', brand: 'border-brand-subtle-border', neutral: 'border-foreground/15' }
const SOLID: Record<CountTone, string> = { destructive: 'bg-destructive', brand: 'bg-brand-strong', neutral: 'bg-foreground' } // ui-detail-allow foreground-fill: 中性实底计数（不带语义的条数），品牌与提醒各有自己的色调
const SOLID_TEXT: Record<CountTone, string> = { destructive: 'text-destructive-foreground', brand: 'text-brand-foreground', neutral: 'text-background' }
const countTone = (tone: BadgeProps['tone']): CountTone => (tone === 'destructive' || tone === 'attention' ? 'destructive' : tone === 'neutral' ? 'neutral' : 'brand')
const DOT: Record<NonNullable<BadgeProps['tone']>, string> = {
  brand: 'bg-brand-strong',
  neutral: 'bg-muted-foreground',
  success: 'bg-presence-online',
  live: 'bg-presence-online',
  destructive: 'bg-destructive',
  attention: 'bg-destructive',
  recording: 'bg-destructive',
}
/** 选中底深一档，上面那几色的点压着它最低只有 2.56 到 2.9∶1，看不清（组件标准 4.4 要 3），换成同色里给文字用的那一档 */
const DOT_ON_SELECTED: typeof DOT = {
  brand: 'bg-selection-indicator',
  neutral: 'bg-muted-foreground',
  success: 'bg-success-text',
  live: 'bg-success-text',
  destructive: 'bg-destructive-text',
  attention: 'bg-destructive-text',
  recording: 'bg-destructive-text',
}

/**
 * 计数徽标（ADR 0027）：默认是 18 高的淡底胶囊，同色 600 字重的数字——有事要看，但不像实心胶囊那样抢眼；
 * `plain` 只有灰色数字（待处理这类不催人的计数）；`solid` 是实底胶囊；叠角只亮一个点，数字进读屏名。0 不显示。
 * 动效：从无到有 0.96 淡入、归零缩小淡出；数字变了，新数字从变化的方向滑入 4pt（增加从下、减少从上，150ms 软落定），只动数字、框不动。
 */
export function Badge(props: BadgeProps) {
  const rail = !TOUCH && SidebarRail()
  const collapsedValue = BadgeOverlay()
  const collapsed = () => (typeof collapsedValue === 'function' ? collapsedValue() : collapsedValue)
  const asked = (): BadgeVariant => props.variant ?? (props.ring === true ? 'overlay' : props.dot === true ? 'dot' : 'soft')
  const look = (): BadgeVariant => (asked() !== 'dot' && props.ring !== false && collapsed() ? 'overlay' : asked())
  // 叠角点没给条数：显隐归调用方。旧写法里只有 dot 加 ring 是这个意思，单写 ring 一直是看条数
  const uncounted = () => props.dot === true || (props.variant === 'overlay' && props.count === undefined)
  const dot = () => look() === 'dot' || (look() === 'overlay' && (uncounted() || (props.count ?? 0) > 0))
  const name = () => props.accessibilityLabel ?? props.label
  const dotName = () => name() ?? (look() === 'overlay' && !uncounted() ? String(props.count) : undefined)
  // 图标栏里的点移到图形外面，小一号，不隔底
  const railDot = () => rail && collapsed()
  const selectedValue = BadgeOnSelected()
  const onSelected = () => (typeof selectedValue === 'function' ? selectedValue() : selectedValue)
  const color = () => (onSelected() ? DOT_ON_SELECTED : DOT)[props.tone ?? 'brand']
  const small = () => railDot() || (props.size ?? (props.tone === 'recording' || props.tone === 'live' ? 'xs' : 'sm')) === 'xs'
  return (
    <If when={dot()} else={<If when={look() !== 'overlay'}><CountBadge count={props.count ?? 0} label={name()} variant={look()} tone={countTone(props.tone)} class={props.class} testID={props.testID} /></If>}>
      <View
        testID={props.testID}
        accessible={!!dotName()}
        accessibilityLabel={dotName() || undefined}
        class={`shrink-0 ${small() ? 'w-1.5 h-1.5' : 'w-2 h-2'} ${props.class ?? ''}`}
      >
        {/* 外圈是垫在点下面的一块实心圆，和图标压着的底同色（同 PresenceDot） */}
        <If when={look() === 'overlay' && !railDot()}>
          <GroundFill testID={props.testID ? `${props.testID}-ring` : undefined} class="-inset-0.5" />
        </If>
        <View testID={props.testID ? `${props.testID}-fill` : undefined} class={`absolute inset-0 rounded-full ${color()}`} />
      </View>
    </If>
  )
}

type CountProps = { count: number; label?: string; variant: BadgeVariant; tone: CountTone; class?: string; testID?: string }

function CountBadge(props: CountProps) {
  // 挂载时就有数的徽标是「本来就在」：首屏与换页重建都不播入场（design-system §7）；之后从 0 变成有数才播
  let first = untracked(() => props.count > 0)
  return (
    <Presence when={props.count > 0 ? props.count : null}>
      {(count, leave) => {
        const animate = !first
        first = false
        return <BadgeBody count={count()} leave={leave} label={props.label} variant={props.variant} tone={props.tone} class={props.class} testID={props.testID} animate={animate} />
      }}
    </Presence>
  )
}

function BadgeBody(props: CountProps & { leave: Leave; animate: boolean }) {
  const motion = presenceMotion(props.leave, { enter: props.animate ? MOTION.badgeIn : undefined, exit: () => MOTION.badgeOut })
  // 数字变化：新数字从变化的方向滑入（只动数字这一层的 opacity / translateY，框不重排）
  const digits = createMotion()
  let last = untracked(() => props.count)
  effect(() => {
    const now = props.count
    if (now === last || now <= 0) return
    const up = now > last
    last = now
    untracked(() => digits.play(up ? MOTION.countUp : MOTION.countDown).catch(() => {}))
  })
  const solid = () => props.variant === 'solid'
  const plain = () => props.variant === 'plain'
  const selectedValue = BadgeOnSelected()
  const edged = () => !solid() && !plain() && (typeof selectedValue === 'function' ? selectedValue() : selectedValue)
  return (
    <View
      testID={props.testID}
      accessibilityLabel={props.label}
      class={`items-center justify-center overflow-hidden ${props.class ?? ''}`}
      style={motion.style}
      classList={{
        [SOLID[props.tone]]: solid(),
        [SOFT[props.tone]]: !solid() && !plain(),
        // 计数一律胶囊（macOS 邮件、访达侧栏的计数都是圆的）：浅底原先是小圆角方块，读成标签（2026-12-07 用户定）
        'rounded-full': !plain(),
        'min-w-5 h-5 px-1.5': TOUCH,
        'min-w-4.5 h-4.5 px-1.5': !TOUCH && solid(),
        'min-w-4.5 h-4.5 px-1': !TOUCH && !solid() && !plain(),
        'h-4.5': !TOUCH && plain(),
      }}
    >
      {/* 叠在里面画，选中前后尺寸不变 */}
      <If when={edged()}>
        <View testID={props.testID ? `${props.testID}-edge` : undefined} class={`absolute inset-0 rounded-full border ${SOFT_EDGE[props.tone]}`} style={{ pointerEvents: 'none' }} />
      </If>
      <View style={digits.style}>
        <Text
          class={`${TEXT_SIZE.caption} tabular-nums`}
          classList={{
            'font-semibold': !plain(),
            [SOLID_TEXT[props.tone]]: solid(),
            [SOFT_TEXT[props.tone]]: !solid() && !plain(),
            'text-muted-foreground': plain(),
          }}
        >
          {formatBadge(props.count)}
        </Text>
      </View>
    </View>
  )
}
