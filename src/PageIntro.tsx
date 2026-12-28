import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { TEXT_SIZE, TOUCH } from './textSize'
import { SeparatedText } from './SeparatorDot'
import { present, slot } from './slot'
import { textParts, type PartedText } from '../text'

export type PageIntroProps = {
  /** 页面大标题（「下午好，林嘉怡」） */
  title: string
  /** 标题前的头像（看板问候前的坐席头像，28 = 标题行高），和标题行垂直居中 */
  leading?: JSX.Element
  /** 标题后淡一档的一句（日期、分组）；几段时传数组，段间画分隔圆点。放不下先截断它，标题不截。和标题按基线对齐，所以只收文字 */
  detail?: PartedText
  /** detail 截断后悬停看全文（分组标签很多时） */
  detailTooltip?: string
  /**
   * 标题行右端（数据新鲜度、一个页面级动作）；标题行放不下时整块落到标题下面一行、左对齐，不和标题叠在一起。
   * 是一行小字时落在标题的基线上，是按钮、分段这类控件时和标题按中线对齐
   */
  aside?: JSX.Element
  /** 标题下面的一行（当天的几个数、一句说明） */
  children?: JSX.Element
  /** 根节点的测试标识；标题是 `${testID}-title`，次要信息 `-detail`，右端 `-aside` */
  testID?: string
}

/** 12 号字和 20 号标题都居中时，小字的基线高出的那一截 */
const BASELINE_DROP = TOUCH ? 2 : 3
/** 控件最矮 24（component-standard §2），更矮的就是一行小字、标签 */
const CONTROL_MIN = 24

/**
 * 页面开头：页面内容的第一段就是标题，不另起带分隔线的栏头、不套卡片，
 * 下面最多一行补充。用在看板这类「打开先看一眼」的页面；列表、详情这类工作页仍用 PaneHeader
 */
export function PageIntro(props: PageIntroProps) {
  // 插槽各读一次：判断有没有和画出来用同一份，里面的组件只建一次（slot.ts）
  const leading = slot(() => props.leading)
  const aside = slot(() => props.aside)
  const children = slot(() => props.children)
  // 放不放得下：标题不截（detail 可截到 0），所以要的宽 = 头像 + 标题 + aside 加两处间距；超过容器宽时 aside 换到下一行。
  // 量的都是不收缩的自然宽（头像、标题、aside 都是 shrink-0），换行前后不变，不会来回跳
  const rowWidth = signal(0)
  const leadWidth = signal(0)
  const titleWidth = signal(0)
  const asideWidth = signal(0)
  const asideHeight = signal(0)
  const GAP = 12
  // 头像中途没了时量过的宽还在，先看有没有
  const lead = () => (present(leading()) && leadWidth() > 0 ? leadWidth() + GAP : 0)
  const stacked = () =>
    rowWidth() > 0 && asideWidth() > 0 && lead() + titleWidth() + GAP + asideWidth() > rowWidth()
  return (
    <View testID={props.testID} class="gap-2 min-w-0">
      {/* 头像、标题行、aside 在外层垂直居中；标题与 detail 在里层按基线对齐。放不下时外层改竖排，aside 落到标题下面 */}
      <View
        class="gap-3 min-w-0"
        classList={{ 'flex-row items-center': !stacked(), 'items-start': stacked() }}
        onLayout={(e) => rowWidth.set(e.bounds.size.width)}
      >
        <View class="flex-row items-center gap-3 min-w-0" classList={{ 'flex-1': !stacked(), 'self-stretch': stacked() }}>
          <If when={present(leading())}>
            <View class="shrink-0" onLayout={(e) => leadWidth.set(e.bounds.size.width)}>{leading() as JSX.Element}</View>
          </If>
          <View class="flex-1 flex-row items-baseline gap-3 min-w-0">
            <Text
              testID={props.testID ? `${props.testID}-title` : undefined}
              class={`shrink-0 ${TEXT_SIZE.heading} font-semibold tracking-tight text-foreground`}
              role="header"
              onLayout={(e) => titleWidth.set(e.bounds.size.width)}
            >
              {props.title}
            </Text>
            {/* detail 直接是行里的 Text（SeparatedText 就是一个 Text，圆点在行内）：基线对齐只看得到直接的文字子项，包一层 View 就按顶对齐，大标题旁的小字会浮高（2026-12-03 用户截图） */}
            <If when={props.detail !== undefined && textParts(props.detail).length > 0}>
              <SeparatedText
                testID={props.testID ? `${props.testID}-detail` : undefined}
                class={`min-w-0 shrink truncate ${TEXT_SIZE.small} text-muted-foreground`}
                tooltip={textTooltip(props.detailTooltip)}
                parts={props.detail ?? ''}
              />
            </If>
          </View>
        </View>
        {/* aside 也在外层居中：放进基线行会把行撑高（时段切换 32），标题贴着行顶，和头像差 2pt。只有一行小字时往下挪到标题的基线 */}
        <If when={present(aside())}>
          <View
            testID={props.testID ? `${props.testID}-aside` : undefined}
            class="shrink-0"
            style={{ top: !stacked() && asideHeight() < CONTROL_MIN ? BASELINE_DROP : 0 }}
            onLayout={(e) => {
              asideWidth.set(e.bounds.size.width)
              asideHeight.set(e.bounds.size.height)
            }}
          >
            {aside() as JSX.Element}
          </View>
        </If>
      </View>
      <If when={present(children())}>{children() as JSX.Element}</If>
    </View>
  )
}
