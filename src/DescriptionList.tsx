import { Text, View, cleanup, context, signal } from 'nsh'
import type { JSX } from 'nsh'
import { SurfaceToneContext } from './cardSurface'
import type { SurfaceTone } from './cardSurface'
import { controlGap, tileRadius } from './controlMetrics'
import { CopyText } from './CopyText'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { textTooltip } from './HelpTip'
import { RowPitchContext } from './rowPitch'
import { uiText } from '../text'
import { TEXT_SIZE, TOUCH } from './textSize'
import { EMPTY_VALUE } from './format'

type ListSettings = { labelWidth: number; density: 'default' | 'compact'; truncateLabel: boolean; layout: 'rows' | 'tiles' | 'spread' }

const DEFAULT_LABEL_WIDTH = 72

const Settings = context<() => ListSettings>(() => ({ labelWidth: DEFAULT_LABEL_WIDTH, density: 'default', truncateLabel: false, layout: 'rows' }))

/** 能点着复制的行在建出来时报一声，紧凑档据此放宽行间 */
const JoinCopyRows = context<() => void>(() => {})

/** `text-tertiary` 在这几块灰底上不到 4.5:1，空值换深一档（组件标准 §4 的字色表） */
const GREY: readonly SurfaceTone[] = ['fill-subtle', 'secondary', 'muted']

export type DescriptionListProps = {
  /** 标签列宽（pt），默认 72；中文四字标签 64–72，英文长标签放宽到 96 或用 truncateLabel */
  labelWidth?: number
  /**
   * default（默认）行高 20（文字行与带 `sm` 标签的行一样高）、行间 6，右栏与详情；compact 行高 18、行间 2，预览块、卡片里的几行纯文字（有 Tag 的行用默认），
   * 有能点着复制的行时行间也是 6，上下两行的命中区才不叠。手机两档行高 24、20。
   * `'comfortable'` 是 default 的旧名（已弃用，改用 default），仍可用、效果相同
   * @default 'default'
   */
  density?: 'default' | 'compact' | 'comfortable'
  /** 标签单行截断、悬停看全文；默认放不下时折行（英文长标签不被截掉） */
  truncateLabel?: boolean
  /**
   * rows（默认）：标签列定宽在左、值在右，一行一项。
   * tiles：两列浅灰小块，标签（12 淡灰）在上、值（13 中等字重）在下，同一行的块等高；`span={2}` 的项占满一行。
   * 用在右栏头部这类「几个关键事实」：比一长串 label / value 行松，扫一眼就找到（如注册时间、当地时间）。
   * spread：属性行，图标 + 淡灰标签靠左、值（12 中等字重）靠右端，值长时在右侧折行（如会话的状态、来源）；
   * 用在右栏分区里的元信息，标签不用定宽，窄栏里也不会被值挤成两截
   */
  layout?: 'rows' | 'tiles' | 'spread'
  /** 挂在整个列表上 */
  testID?: string
  /** 根节点的布局类（宽、外边距、flex），不改颜色 */
  class?: string
  /** 各行 DescriptionItem；有条件的行直接用 If 包 */
  children?: JSX.Element
}

/**
 * 只读的 label / value 列表（详情、右栏资料、预览）：标签列定宽灰字、值 12pt 可折行。不是表单：可编辑的字段用 Field。
 * 标签宽、行距在这里定一次，DescriptionItem 跟着走；条件行直接用 If 包 Item。
 */
export function DescriptionList(props: DescriptionListProps) {
  const settings = (): ListSettings => ({
    labelWidth: props.labelWidth ?? DEFAULT_LABEL_WIDTH,
    density: props.density === 'compact' ? 'compact' : 'default',
    truncateLabel: props.truncateLabel === true,
    layout: props.layout ?? 'rows',
  })
  const copyRows = signal(0)
  const joinCopyRows = () => {
    copyRows.update((count) => count + 1)
    cleanup(() => copyRows.update((count) => count - 1))
  }
  /** 行间：紧凑档有能点着复制的行时放宽到 6，18 高的行加上它正好 24，上下两行的命中区不叠 */
  const spacing = () => (settings().density === 'default' ? 'default' : copyRows() > 0 ? 'copy' : 'tight')
  const pitch = () => ({ default: (TOUCH ? 24 : 20) + controlGap('sm'), copy: (TOUCH ? 20 : 18) + 6, tight: (TOUCH ? 20 : 18) + 2 })[spacing()]
  if (props.layout === 'tiles') {
    // 块之间 8：每块外留 4、整体往外让 4，两列宽各 50%
    return (
      <Settings.Provider value={settings}>
        <View testID={props.testID} class={`flex-row flex-wrap -m-1 ${props.class ?? ''}`}>
          {props.children}
        </View>
      </Settings.Provider>
    )
  }
  return (
    <Settings.Provider value={settings}>
      <JoinCopyRows.Provider value={joinCopyRows}>
        <RowPitchContext.Provider value={pitch}>
          <View testID={props.testID} class={props.class ?? ''} classList={{ 'gap-(--control-gap-sm)': spacing() === 'default', 'gap-1.5': spacing() === 'copy', 'gap-0.5': spacing() === 'tight' }}>
            {props.children}
          </View>
        </RowPitchContext.Provider>
      </JoinCopyRows.Provider>
    </Settings.Provider>
  )
}

export type DescriptionItemProps = {
  /** 标签：这个值是什么（「会话编号」），淡灰字 */
  label: string
  /** 纯文字的值：12pt、数字等宽，可折行；空串 / undefined 显示 emptyText（写了这个属性就按文字值排，哪怕值是 undefined）。和 children 二选一 */
  value?: string
  /** 自定义的值（标签、链接、多段），横排可折行；给了 value 时不渲染 */
  children?: JSX.Element
  /** 点着值就复制的内容：值后面跟复制图标，复制后换成对勾 1.5 秒（见 CopyText）。读屏念「客户 ID 1000000001，复制」。空串不能点 */
  copyValue?: string
  /**
   * 旧名：读屏名默认是「标签 值，复制」，不用再写。给了就代替标签（「复制号码 +852 9123 4567」）
   * @deprecated 默认的读屏名已经写全
   */
  copyLabel?: string
  /** 空值占位，默认 `EMPTY_VALUE`（「--」，淡色） */
  emptyText?: string
  /** 值已脱敏（含 `*`）：不出复制钮，读屏名补「已脱敏」 */
  masked?: boolean
  /** value 单行截断、悬停看全文（编号、号码这类不该折行的值） */
  truncate?: boolean
  /** 只这一行改标签宽（一般在 DescriptionList 上统一给） */
  labelWidth?: number
  /** 标签前的图标（14，比标签再淡一档）：spread 布局里每行一个，帮着扫读；rows、tiles 不画 */
  icon?: IconName
  /** rows、spread 文字值后的次要说明（排队时长、单位等）。窄栏中优先整段换行，不参与复制。空值不显示说明。 */
  detail?: string
  /** tiles 布局里占几列：1（默认）半行，2 占满一行（长值：邮箱、标签） */
  span?: 1 | 2
  /** 值的 testID：value 时在文字上，children 时在值容器上 */
  testID?: string
  /** 挂在能点着复制的那一段上；不能复制的时候没有 */
  copyTestID?: string
  /** 整行的布局类（外边距、self），不改颜色 */
  class?: string
}

/** DescriptionList 的一行：标签与值首行对齐，值折行时标签停在顶上 */
export function DescriptionItem(props: DescriptionItemProps) {
  const list = Settings()
  const width = () => props.labelWidth ?? list().labelWidth
  const truncateLabel = () => list().truncateLabel
  // default 行高 20：Tag（sm 20）那一行和纯文字行一样高，文字 18 行高上下各补 1
  const roomy = () => list().density === 'default'
  const surface = SurfaceToneContext()
  const emptyColor = () => (list().layout === 'tiles' || GREY.includes(surface) ? 'text-muted-foreground' : 'text-text-tertiary')
  // 写了 value 属性（哪怕此刻是 undefined）就是文字值：属性在不在是静态的，组件只跑一次
  const textMode = 'value' in props
  const text = () => props.value ?? ''
  const copyable = () => !!props.copyValue && props.masked !== true
  // 写了 copyValue 属性才套 CopyText（它按内容收宽，不可复制的自定义内容要能撑满值列）：属性在不在是静态的，内容只建一份。
  // 能不能点交给 CopyText 的值：空、脱敏时传空串，它就不可点、不出图标——字段后来有值或变成脱敏都跟着变（2026-11-26 codex 评审）
  const wrapCopy = 'copyValue' in props
  if (wrapCopy) JoinCopyRows()()
  const copyText = () => (copyable() ? props.copyValue ?? '' : '')
  /** 读屏念「会话编号 C202611050001，复制」：同一列表里几个能复制的分得开，看得见的字也都念到 */
  const copyName = () => {
    const name = props.copyLabel ?? props.label
    // 旧属性 copyLabel 里可能已经带着值，别念两遍
    return textMode && text() && !name.includes(text()) ? `${name} ${text()}` : name
  }
  const withCopy = (content: JSX.Element, layout: { class?: string; iconSide?: 'start' } = {}) =>
    wrapCopy ? (
      <CopyText value={copyText()} accessibilityLabel={copyName()} testID={props.copyTestID} class={layout.class} iconSide={layout.iconSide}>
        {content}
      </CopyText>
    ) : (
      content
    )
  const withDetail = 'detail' in props
  const detail = () => (
    <If when={text() && props.detail}>
      <Text
        class={`shrink-0 max-w-full text-muted-foreground tabular-nums ${TOUCH && roomy() ? TEXT_SIZE.body : TEXT_SIZE.small} ${TOUCH ? '' : 'leading-4.5'}`}
        classList={{ 'py-px': !TOUCH && roomy() }}
      >
        {props.detail}
      </Text>
    </If>
  )
  const rowHeight = () => TOUCH ? (roomy() ? 'min-h-6' : 'min-h-5') : (roomy() ? 'min-h-5' : 'min-h-4.5')
  const valueText = () => (
    <Text
      testID={props.testID}
      accessibilityLabel={!text() ? props.emptyText || uiText('ui.common.no_data') : props.masked ? `${text()} ${uiText('ui.description.masked')}` : undefined}
      tooltip={props.truncate === true && text() ? textTooltip(text()) : undefined}
      class={`shrink min-w-0 ${TOUCH && roomy() ? TEXT_SIZE.body : TEXT_SIZE.small} ${TOUCH ? '' : 'leading-4.5'} tabular-nums`}
      classList={{ truncate: props.truncate === true, 'py-px': !TOUCH && roomy(), 'text-foreground': !!text(), [emptyColor()]: !text() }}
    >
      {text() || (props.emptyText ?? EMPTY_VALUE)}
    </Text>
  )
  if (list().layout === 'spread') {
    const spreadText = () => (
      <Text
        testID={props.testID}
        accessibilityLabel={!text() ? props.emptyText || uiText('ui.common.no_data') : props.masked ? `${text()} ${uiText('ui.description.masked')}` : undefined}
        tooltip={props.truncate === true && text() ? textTooltip(text()) : undefined}
        class={`shrink min-w-0 text-right ${TOUCH ? TEXT_SIZE.body : `${TEXT_SIZE.small} leading-4.5 py-px`} tabular-nums`}
        classList={{ truncate: props.truncate === true, 'text-foreground font-medium': !!text(), [`${emptyColor()} font-normal`]: !text() }}
      >
        {text() || (props.emptyText ?? EMPTY_VALUE)}
      </Text>
    )
    return (
      <View class={`flex-row items-start gap-3 ${rowHeight()} ${props.class ?? ''}`}>
        <View class={`shrink-0 flex-row items-center gap-1.5 ${TOUCH ? 'h-6' : 'h-5'}`}>
          <If when={props.icon}>{(name) => <Icon name={name()} size={14} color="text-tertiary" />}</If>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.label}</Text>
        </View>
        <If
          when={textMode}
          else={
            <View testID={props.testID} class={`flex-1 min-w-0 flex-row flex-wrap items-center justify-end gap-x-1.5 gap-y-1 ${rowHeight()}`}>
              {withCopy(props.children, { iconSide: 'start' })}
            </View>
          }
        >
          {/* 补充说明单独一段、不收缩：放不下时整段换到下一行，不在中文字之间断开 */}
          <View class="flex-1 min-w-0 flex-row flex-wrap items-start justify-end gap-x-1">
            {withCopy(spreadText(), { class: 'shrink', iconSide: 'start' })}
            {withDetail ? detail() : null}
          </View>
        </If>
      </View>
    )
  }
  if (list().layout === 'tiles') {
    const tileText = () => (
      <Text
        testID={props.testID}
        accessibilityLabel={!text() ? props.emptyText || uiText('ui.common.no_data') : props.masked ? `${text()} ${uiText('ui.description.masked')}` : undefined}
        tooltip={text() ? textTooltip(text()) : undefined}
        class={`shrink min-w-0 truncate ${TEXT_SIZE.body} tabular-nums`}
        classList={{ 'text-foreground font-medium': !!text(), [`${emptyColor()} font-normal`]: !text() }}
      >
        {text() || (props.emptyText ?? EMPTY_VALUE)}
      </Text>
    )
    return (
      <View class={`p-1 ${props.class ?? ''}`} style={{ width: props.span === 2 ? '100%' : '50%' }}>
        <View style={{ borderRadius: tileRadius() }} class={`flex-1 gap-0.5 px-3 py-2 ${TOUCH ? 'bg-muted' : 'bg-fill-subtle'}`}>
          <Text class={`truncate ${TEXT_SIZE.caption} text-muted-foreground`} tooltip={textTooltip(props.label)}>
            {props.label}
          </Text>
          <If
            when={textMode}
            else={
              <View testID={props.testID} class="min-w-0 min-h-5 flex-row flex-wrap items-center gap-x-1.5 gap-y-1">
                {withCopy(props.children)}
              </View>
            }
          >
            <View class="min-h-5 flex-row items-center">
              {withCopy(tileText(), { class: 'shrink' })}
            </View>
          </If>
        </View>
      </View>
    )
  }
  return (
    <View class={`flex-row items-start gap-2.5 ${rowHeight()} ${props.class ?? ''}`}>
      <Text
        class={`shrink-0 ${TEXT_SIZE.small} ${TOUCH ? '' : 'leading-4.5'} text-muted-foreground`}
        classList={{ truncate: truncateLabel(), 'py-px': !TOUCH && roomy(), 'pt-0.5': TOUCH && roomy() }}
        style={{ width: width() }}
        tooltip={truncateLabel() ? textTooltip(props.label) : undefined}
      >
        {props.label}
      </Text>
      <If
        when={textMode}
        else={
          // 换行容器默认把行贴顶：content-center 让一行的内容在行高里居中，矮的值（行内按钮）和标签同一中线
          <View testID={props.testID} class={`flex-1 min-w-0 flex-row flex-wrap items-center content-center gap-x-1.5 gap-y-1 ${rowHeight()}`}>
            {withCopy(props.children)}
          </View>
        }
      >
        <View class={`flex-1 min-w-0 flex-row items-start ${withDetail ? 'flex-wrap gap-x-1.5' : ''}`}>
          {withCopy(valueText(), { class: 'shrink' })}
          {withDetail ? detail() : null}
        </View>
      </If>
    </View>
  )
}
