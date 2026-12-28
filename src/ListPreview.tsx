import { Text, View } from 'nsh'
import type { JSX } from 'nsh'
import { OnBaseline } from './baseline'
import { textTooltip } from './HelpTip'
import { Highlight } from './Highlight'
import { TRANSITION } from './motionTokens'
import { RowCoveredContext } from './rowState'
import { SeparatedText, isTextParts } from './SeparatorDot'
import { joinText } from '../text'
import type { PartedText } from '../text'
import { present, slot } from './slot'
import { TEXT_SIZE } from './textSize'

/** 一行信息：几段文字（圆点分隔）或自己排的元素（状态标签 + 元信息） */
export type ListPreviewDetail = PartedText | JSX.Element

export type ListPreviewProps = {
  /** 首行标题（客户、发件人、工单标题）：大一号正文 600，单行截断，截断时悬停看全文 */
  title: string
  /** 标题后的标记（重大、无效、未读）：一般是 `Tag`，紧跟标题、不被挤掉 */
  marks?: JSX.Element
  /** 首行行尾的时间，调用方按分组格式化好（已按天分组时只写时分）。行尾操作浮出来时它淡掉，不和按钮叠在一起 */
  time?: string
  /** 时间的悬停提示：完整日期时间 */
  timeTooltip?: string
  /** 第二行主题（分类、邮件主题）：正文字号 500、前景色，单行截断，截断时悬停看全文 */
  subject?: string
  /** 主题行行尾的状态：一般是 `Tag variant="dot"`；没有 subject 时自成一行，靠右 */
  status?: JSX.Element
  /** 摘要（诉求、留言正文）：小号宽松行高、说明色，最多 excerptLines 行，截断时悬停看全文 */
  excerpt?: string
  /**
   * 摘要最多几行
   * @default 2
   */
  excerptLines?: 1 | 2
  /** 末尾的信息行，一项一行：文字或分段数组画成圆点分隔的一行小字（说明色、等宽数字，悬停看全文）；元素原样放进一行 */
  details?: readonly ListPreviewDetail[]
  /** 搜索关键词：标题、主题、摘要里命中的部分加亮 */
  keyword?: string
  /** 子部件：`-title` `-time` `-subject` `-excerpt` `-detail-<i>`（从 0 起；文字信息行的文字是 `-detail-<i>-text`，圆点同 SeparatedText） */
  testID?: string
  /** 根节点的布局逃生口（宽、外边距、flex），不改颜色 */
  class?: string
}

const sub = (testID: string | undefined, part: string) => (testID ? `${testID}-${part}` : undefined)

function Detail(props: { detail: ListPreviewDetail; testID?: string }) {
  const text = () => typeof props.detail === 'string' || isTextParts(props.detail)
  const parts = () => props.detail as PartedText
  const full = () => joinText(parts())
  return (
    <View testID={props.testID} class="min-h-5 flex-row items-center gap-1 min-w-0">
      <If when={text()} else={props.detail as JSX.Element}>
        <SeparatedText testID={props.testID ? `${props.testID}-text` : undefined} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={parts()} tooltip={textTooltip(full())} />
      </If>
    </View>
  )
}

/**
 * 列表预览行的内容（参照 Apple Mail、Front 的收件箱行）：标题与时间、主题与状态、摘要、信息行，从上到下依次减重。
 * 放在 `ListRow` 的 content 里，底色、焦点、按下和行尾操作由行管；头像、方向徽记放 ListRow 的 leading。
 * 字号、颜色、行高与间距由组件定，各页面只填字段：同一个应用里的记录列表读起来是一套。
 * 单行都至少 20 高、行间 4（以客诉工单列表为准）；配 RecordList 一类按内容撑高的预览列表
 */
export function ListPreview(props: ListPreviewProps) {
  const marks = slot(() => props.marks)
  const status = slot(() => props.status)
  const hasSubject = () => !!props.subject
  const covered = RowCoveredContext()
  return (
    <View testID={props.testID} class={`gap-1 min-w-0 ${props.class ?? ''}`}>
      {/* 标题与标记是一块可收缩的左区，时间独立靠右：两者最少隔 8，没有时间时不留空 */}
      <View class="min-h-5 flex-row items-center gap-2 min-w-0">
        <View class="flex-1 min-w-0 flex-row items-center gap-2">
          <Highlight testID={sub(props.testID, 'title')} text={props.title} keyword={props.keyword}
            class={`shrink min-w-0 ${TEXT_SIZE.bodyLg} font-semibold text-foreground`} />
          <If when={present(marks())}>
            <View class="shrink-0 flex-row items-center gap-1">{marks() as JSX.Element}</View>
          </If>
        </View>
        <If when={props.time}>
          <OnBaseline of={`${TEXT_SIZE.bodyLg} font-semibold`} class="shrink-0">
            <Text testID={sub(props.testID, 'time')} class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums ${TRANSITION.fade}`} classList={{ 'opacity-0': covered() }}
              tooltip={props.timeTooltip ? textTooltip(props.timeTooltip) : undefined}>
              {props.time}
            </Text>
          </OnBaseline>
        </If>
      </View>
      <If when={hasSubject() || present(status())}>
        <View class="min-h-5 flex-row items-center gap-2 min-w-0">
          <If when={hasSubject()} else={<View class="flex-1" />}>
            <Highlight testID={sub(props.testID, 'subject')} text={props.subject ?? ''} keyword={props.keyword}
              class={`flex-1 min-w-0 ${TEXT_SIZE.body} font-medium text-foreground`} />
          </If>
          <If when={present(status())}>
            <View class="shrink-0 flex-row items-center">{status() as JSX.Element}</View>
          </If>
        </View>
      </If>
      <If when={props.excerpt}>
        {/* 单行摘要也至少 20 高，和其余各行一致；两行时按宽松行高撑开 */}
        <View class="min-h-5 justify-center min-w-0">
          <Highlight testID={sub(props.testID, 'excerpt')} text={props.excerpt ?? ''} keyword={props.keyword}
            lines={props.excerptLines ?? 2} class={`${TEXT_SIZE.smallLoose} text-muted-foreground`} />
        </View>
      </If>
      <Each of={(props.details ?? []).filter(present)} key="index">
        {(detail, i) => <Detail detail={detail()} testID={sub(props.testID, `detail-${i()}`)} />}
      </Each>
    </View>
  )
}
