import { Text, View, context } from 'nsh'
import type { JSX } from 'nsh'
import { themedRadius } from './controlMetrics'
import { CopyText } from './CopyText'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { textTooltip } from './HelpTip'
import { uiText } from '../text'
import { TEXT_SIZE, TOUCH } from './textSize'
import { EMPTY_VALUE } from './format'

type ListSettings = { labelWidth: number; density: 'default' | 'compact'; truncateLabel: boolean; layout: 'rows' | 'tiles' | 'spread' }

const DEFAULT_LABEL_WIDTH = 72

const Settings = context<() => ListSettings>(() => ({ labelWidth: DEFAULT_LABEL_WIDTH, density: 'default', truncateLabel: false, layout: 'rows' }))

export type DescriptionListProps = {
  /** 标签列宽（pt），默认 72；中文四字标签 64–72，英文长标签放宽到 96 或用 truncateLabel */
  labelWidth?: number
  /**
   * default（默认）行高 20（文字行与带标签的行一样高）、行间 6，右栏与详情；compact 行高 18、行间 2，预览块、卡片里的几行纯文字（有 Tag 的行用默认）。
   * `'comfortable'` 是 default 的旧名（已弃用，改用 default），仍可用、效果相同
   * @default 'default'
   */
  density?: 'default' | 'compact' | 'comfortable'
  /** 标签单行截断、悬停看全文；默认放不下时折行（英文长标签不被截掉） */
  truncateLabel?: boolean
  /**
   * rows（默认）：标签列定宽在左、值在右，一行一项。
   * tiles：两列浅灰小块，标签（11 淡灰）在上、值（13 中等字重）在下，同一行的块等高；`span={2}` 的项占满一行。
   * 用在右栏头部这类「几个关键事实」：比一长串 label / value 行松，扫一眼就找到（如注册时间、当地时间）。
   * spread：属性行，图标 + 淡灰标签靠左、值（12 中等字重）靠右端，值长时在右侧折行（如会话的状态、来源）；
   * 用在右栏分区里的元信息，标签不用定宽，窄栏里也不会被值挤成两截
   */
  layout?: 'rows' | 'tiles' | 'spread'
  testID?: string
  class?: string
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
      <View testID={props.testID} class={props.class ?? ''} classList={{ 'gap-(--control-gap-sm)': settings().density === 'default', 'gap-0.5': settings().density === 'compact' }}>
        {props.children}
      </View>
    </Settings.Provider>
  )
}

export type DescriptionItemProps = {
  label: string
  /** 纯文字的值：12pt、数字等宽，可折行；空串 / undefined 显示 emptyText（写了这个属性就按文字值排，哪怕值是 undefined）。和 children 二选一 */
  value?: string
  /** 自定义的值（标签、链接、多段），横排可折行；给了 value 时不渲染 */
  children?: JSX.Element
  /** 值后跟一个小复制钮（悬停整行或键盘聚焦才出现，复制后打勾 1.5 秒），复制的是这个值；空串不出 */
  copyValue?: string
  /** 复制钮的读屏名，默认「复制 + 标签」（「复制客户 ID」）：同一列表里多个复制钮读屏分得开 */
  copyLabel?: string
  /** 空值占位，默认 `EMPTY_VALUE`（「--」，淡色） */
  emptyText?: string
  /** 值已脱敏（含 `*`）：不出复制钮，读屏名补「已脱敏」 */
  masked?: boolean
  /** value 单行截断、悬停看全文（编号、号码这类不该折行的值） */
  truncate?: boolean
  /** 只这一行改标签宽（一般在 DescriptionList 上统一给） */
  labelWidth?: number
  /** 标签前的图标（13，三级灰，比标签再退一档）：spread 布局里每行一个，帮着扫读；rows / tiles 不画 */
  icon?: IconName
  /** rows、spread 文字值后的次要说明（排队时长、单位等）。窄栏中优先整段换行，不参与复制。空值不显示说明。 */
  detail?: string
  /** tiles 布局里占几列：1（默认）半行，2 占满一行（长值：邮箱、标签） */
  span?: 1 | 2
  /** 值的 testID：value 时在文字上，children 时在值容器上 */
  testID?: string
  copyTestID?: string
}

/** DescriptionList 的一行：标签与值首行对齐，值折行时标签停在顶上 */
export function DescriptionItem(props: DescriptionItemProps) {
  const list = Settings()
  const width = () => props.labelWidth ?? list().labelWidth
  const truncateLabel = () => list().truncateLabel
  // default 行高 20：Tag（md 20）那一行和纯文字行一样高，文字 18 行高上下各补 1
  const roomy = () => list().density === 'default'
  /** 复制钮的读屏名默认带字段名（「复制会话编号」）：同一列表里多个复制钮读屏分得开 */
  const copyLabel = () => props.copyLabel ?? uiText('ui.common.copy_field', { label: props.label })
  // 写了 value 属性（哪怕此刻是 undefined）就是文字值：属性在不在是静态的，组件只跑一次
  const textMode = 'value' in props
  const text = () => props.value ?? ''
  const copyable = () => !!props.copyValue && props.masked !== true
  // 写了 copyValue 属性才套 CopyText（它按内容收宽，不可复制的自定义内容要能撑满值列）：属性在不在是静态的，内容只建一份。
  // 能不能点交给 CopyText 的值：空、脱敏时传空串，它就不可点、不出图标——字段后来有值或变成脱敏都跟着变（2026-11-26 codex 评审）
  const wrapCopy = 'copyValue' in props
  const copyText = () => (copyable() ? props.copyValue ?? '' : '')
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
      classList={{ truncate: props.truncate === true, 'py-px': !TOUCH && roomy(), 'text-foreground': !!text(), 'text-text-tertiary': !text() }}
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
        classList={{ truncate: props.truncate === true, 'text-foreground font-medium': !!text(), 'text-text-tertiary font-normal': !text() }}
      >
        {text() || (props.emptyText ?? EMPTY_VALUE)}
      </Text>
    )
    return (
      <View class={`flex-row items-start gap-3 ${rowHeight()}`}>
        <View class={`shrink-0 flex-row items-center gap-1.5 ${TOUCH ? 'h-6' : 'h-5'}`}>
          <If when={props.icon}>{(name) => <Icon name={name()} size={13} color="text-tertiary" />}</If>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.label}</Text>
        </View>
        <If
          when={textMode}
          else={
            <View testID={props.testID} class={`flex-1 min-w-0 flex-row flex-wrap items-center justify-end gap-x-1.5 gap-y-1 ${rowHeight()}`}>
              {wrapCopy ? (
                <CopyText value={copyText()} label={copyLabel()} testID={props.copyTestID} iconSide="start">
                  {props.children}
                </CopyText>
              ) : (
                props.children
              )}
            </View>
          }
        >
          {/* 补充说明单独一段、不收缩：放不下时整段换到下一行，不在中文字之间断开 */}
          <View class="flex-1 min-w-0 flex-row flex-wrap items-start justify-end gap-x-1">
            {wrapCopy ? (
              <CopyText value={copyText()} label={copyLabel()} testID={props.copyTestID} class="shrink" iconSide="start">
                {spreadText()}
              </CopyText>
            ) : (
              spreadText()
            )}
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
        classList={{ 'text-foreground font-medium': !!text(), 'text-text-tertiary font-normal': !text() }}
      >
        {text() || (props.emptyText ?? EMPTY_VALUE)}
      </Text>
    )
    return (
      <View class="p-1" style={{ width: props.span === 2 ? '100%' : '50%' }}>
        <View style={{ borderRadius: themedRadius(TOUCH ? 18 : 10, 'md') }} class={`flex-1 gap-0.5 px-3 py-2 ${TOUCH ? 'bg-muted' : 'bg-fill-subtle'}`}>
          <Text class={`truncate ${TEXT_SIZE.caption} text-muted-foreground`} tooltip={textTooltip(props.label)}>
            {props.label}
          </Text>
          <If
            when={textMode}
            else={
              <View testID={props.testID} class="min-w-0 min-h-5 flex-row flex-wrap items-center gap-x-1.5 gap-y-1">
                {wrapCopy ? (
                  <CopyText value={copyText()} label={copyLabel()} testID={props.copyTestID}>
                    {props.children}
                  </CopyText>
                ) : (
                  props.children
                )}
              </View>
            }
          >
            <View class="min-h-5 flex-row items-center">
              {wrapCopy ? (
                <CopyText value={copyText()} label={copyLabel()} testID={props.copyTestID} class="shrink">
                  {tileText()}
                </CopyText>
              ) : (
                tileText()
              )}
            </View>
          </If>
        </View>
      </View>
    )
  }
  return (
    <View class={`flex-row items-start gap-2.5 ${rowHeight()}`}>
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
            {wrapCopy ? (
              <CopyText value={copyText()} label={copyLabel()} testID={props.copyTestID}>
                {props.children}
              </CopyText>
            ) : (
              props.children
            )}
          </View>
        }
      >
        <View class={`flex-1 min-w-0 flex-row items-start ${withDetail ? 'flex-wrap gap-x-1.5' : ''}`}>
          {wrapCopy ? (
            <CopyText value={copyText()} label={copyLabel()} testID={props.copyTestID} class="shrink">
              {valueText()}
            </CopyText>
          ) : (
            valueText()
          )}
          {withDetail ? detail() : null}
        </View>
      </If>
    </View>
  )
}
