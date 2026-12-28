import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { TEXT_SIZE } from './textSize'
import { SeparatedText } from './SeparatorDot'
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
  /** 标题行右端（数据新鲜度、一个页面级动作）；标题行放不下时整块落到标题下面一行、左对齐，不和标题叠在一起 */
  aside?: JSX.Element
  /** 标题下面的一行（当天的几个数、一句说明） */
  children?: JSX.Element
  testID?: string
}

/**
 * 页面开头：页面内容的第一段就是标题，不另起带分隔线的栏头、不套卡片，
 * 下面最多一行补充。用在看板这类「打开先看一眼」的页面；列表、详情这类工作页仍用 PaneHeader
 */
export function PageIntro(props: PageIntroProps) {
  // 放不放得下：标题不截（detail 可截到 0），所以要的宽 = 头像 + 标题 + aside 加两处间距；超过容器宽时 aside 换到下一行。
  // 量的都是不收缩的自然宽（头像、标题、aside 都是 shrink-0），换行前后不变，不会来回跳
  const rowWidth = signal(0)
  const leadWidth = signal(0)
  const titleWidth = signal(0)
  const asideWidth = signal(0)
  const GAP = 12
  const stacked = () =>
    rowWidth() > 0 && asideWidth() > 0 && leadWidth() + (leadWidth() > 0 ? GAP : 0) + titleWidth() + GAP + asideWidth() > rowWidth()
  return (
    <View testID={props.testID} class="gap-2 min-w-0">
      {/* 头像、标题行、aside 在外层垂直居中；标题与 detail 在里层按基线对齐。放不下时外层改竖排，aside 落到标题下面 */}
      <View
        class="gap-3 min-w-0"
        classList={{ 'flex-row items-center': !stacked(), 'items-start': stacked() }}
        onLayout={(e) => rowWidth.set(e.bounds.size.width)}
      >
        <View class="flex-row items-center gap-3 min-w-0" classList={{ 'flex-1': !stacked(), 'self-stretch': stacked() }}>
          <If when={props.leading}>
            {(leading) => <View class="shrink-0" onLayout={(e) => leadWidth.set(e.bounds.size.width)}>{leading()}</View>}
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
            {/* detail 直接是行里的 Text（SeparatedText 就是一个 Text，圆点在行内）：基线对齐只看得到直接的文字子项，包一层 View 就按顶对齐，21 号标题旁的小字会浮高（2026-12-03 用户截图） */}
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
        {/* aside 也在外层居中：放进基线行会把行撑高（时段切换 32），标题贴着行顶，和头像差 2pt */}
        <If when={props.aside}>
          {(aside) => <View testID={props.testID ? `${props.testID}-aside` : undefined} class="shrink-0" onLayout={(e) => asideWidth.set(e.bounds.size.width)}>{aside()}</View>}
        </If>
      </View>
      <If when={props.children}>{(children) => children()}</If>
    </View>
  )
}
