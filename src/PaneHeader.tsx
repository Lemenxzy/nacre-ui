import { View, cleanup } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { OnBaseline } from './baseline'
import { Button } from './Button'
import { IconButton } from './IconButton'
import { CopyText } from './CopyText'
import { PaneTitleContext } from './PaneStack'
import { TEXT_SIZE } from './textSize'
import { present, slot } from './slot'
import { SeparatedText, isTextParts } from './SeparatorDot'
import { joinText } from '../text'
import type { PartedText } from '../text'
import { TitleSelect } from './TitleSelect'
import type { TitleSelectProps } from './TitleSelect'

/**
 * 栏头的两档（高 48，左右 --space-panel（16），底部 1pt `border`）：
 * - `pane`：布局里的一栏（右栏、通话信息栏、工具箱），标题 13 semibold，与正文同号，不抢内容
 * - `panel`：浮层与抽屉的面板头（通知、下载中心、详情抽屉），标题 16 semibold，和标题条的页面标题同号
 */
export type PaneHeaderSize = 'pane' | 'panel'

export type PaneHeaderBack = {
  /** 读屏名；`variant: 'icon'` 时只显示箭头、悬停显示它，否则显示「‹ 标签」（多级抽屉的「返回 上一层」），放不下时截断、悬停看全文 */
  label: string
  /** 按下返回时调用 */
  onPress: () => void
  /** 暂时不能返回（正在保存） */
  disabled?: boolean
  /** 拿到返回钮的节点，用来把焦点交给它 */
  viewRef?: (node: ViewRef) => void
  /** 按完返回钮就收走了：那一刻键盘焦点还在上面，交给它（通常是当初按进来的那颗）。放在 PaneStack 里的不用给，它自己接 */
  returnFocus?: () => { focus(): void } | undefined
  /**
   * labeled「‹ 标签」的文字返回钮（多级抽屉写明回到哪一层）；icon 只有箭头的图标钮（同一面板里的二级页）
   * @default 'labeled'
   */
  variant?: 'labeled' | 'icon'
  /**
   * 已弃用，改用 `variant: 'icon'`（component-standard §1：显示形态不用布尔值，改用 variant 或专门的枚举名）；两者都给时以 variant 为准。
   * @deprecated 用 `variant: 'icon'`
   */
  compact?: boolean
}

export type PaneHeaderCopy = {
  /** 复制到剪贴板的内容（编号） */
  value: string
  /** 复制的是什么，写进悬停提示和读屏名（「复制工单号」） */
  label?: string
  /** 复制成功后的提示 */
  copiedLabel?: string
}

export type PaneHeaderProps = {
  /** 标题区左侧的独立控件，例如栏的展开或收起按钮。返回上一层使用 back。 */
  leading?: JSX.Element
  /** 标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。不给时由 children 占标题区（会话头的身份、列表栏的搜索框） */
  title?: PartedText
  /**
   * 标题字号：pane 13（布局里的一栏）、panel 16（浮层与抽屉）
   * @default 'pane'
   */
  size?: PaneHeaderSize
  /** 标题后的次要信息：文字、数字或分段数组 muted、等宽，空间不够先截断它；也可以放计数等小元素（同样可收缩） */
  detail?: PartedText | number | JSX.Element
  /** 标题可复制：悬停在标题后露出复制图标，点标题复制 value（如编号），label 说明复制的是什么 */
  copy?: PaneHeaderCopy
  /** 返回上一层；不给就没有返回钮 */
  back?: PaneHeaderBack
  /** 右侧动作，按 sm 档放 Button / IconButton；关闭钮用 close，不放这里 */
  actions?: JSX.Element
  /** 最右的关闭钮，右内边收到 8。shortcut 在悬停提示里显示，按键由所属面板绑定。按完面板就收走的，用 returnFocus 把键盘焦点交给当初打开它的控件 */
  close?: { label: string; shortcut?: string; disabled?: boolean; onPress: () => void; viewRef?: (node: ViewRef) => void; returnFocus?: () => { focus(): void } | undefined }
  /**
   * 底部 1pt 分隔线；浮层里紧接着页签或内容自带上边线时关掉
   * @default true
   */
  divider?: boolean
  /**
   * 读屏标题层级：页面 1、栏 2、区块 3
   * @default 2
   */
  level?: number
  /**
   * 标题即切换：给了就用 TitleSelect 代替 title（「在线留言 ⌄」），换的是整份数据；detail 照常跟在后面。
   * 只有一项可选时别给，用 title
   */
  titleSelect?: TitleSelectProps<string>
  /** 自定义标题区，替换 title 与 detail */
  children?: JSX.Element
  /** 前缀：生成 `-bar`（整行）、`-return`、`-title`、`-detail`、`-close`；给了 titleSelect 时读屏标题是 `-heading` */
  testID?: string
}

function BackButton(props: { back: PaneHeaderBack; testID?: string }) {
  return (
    <If
      // variant 优先，没给时兼容已弃用的 compact
      when={(props.back.variant ?? (props.back.compact ? 'icon' : 'labeled')) === 'labeled'}
      else={<IconButton icon="chevron-left" label={props.back.label} testID={props.testID} class="-ml-2 shrink-0" viewRef={(node) => props.back.viewRef?.(node)} returnFocus={() => props.back.returnFocus?.()} disabled={props.back.disabled} onPress={() => props.back.onPress()} />}
    >
      {/* 上一层标题可能很长（通话详情），返回先收缩截断（收缩权重远大于标题），标题和右侧按钮不被挤出；截断后悬停看全文。
          返回标签用次级色：它是去处，不和当前标题抢层级。最窄收到只剩箭头（左 4、图标 14、间隔 4、右 8），箭头不往外滑 */}
      <Button
        testID={props.testID}
        variant="ghost"
        size="sm"
        icon="chevron-left"
        accessibilityLabel={props.back.label}
        labelClass={`${TEXT_SIZE.small} text-muted-foreground`}
        class="shrink-[1000] min-w-7.5 max-w-[45%] gap-1 pl-1 pr-2 -ml-2"
        viewRef={(node) => props.back.viewRef?.(node)}
        returnFocus={() => props.back.returnFocus?.()}
        disabled={props.back.disabled}
        onPress={() => props.back.onPress()}
      >
        {props.back.label}
      </Button>
    </If>
  )
}

/** 标题区：title + detail。detail 只在这里建，children 替换掉标题区时它不存在，不会在看不见的地方订阅数据 */
function TitleArea(props: { title?: PartedText; select?: TitleSelectProps<string>; size?: PaneHeaderSize; detail?: PaneHeaderProps['detail']; copy?: PaneHeaderCopy; titleClass: string; level: number; id: (part: string) => string | undefined }) {
  const detail = slot(() => props.detail)
  const detailText = (): PartedText | undefined => {
    const v = detail()
    return typeof v === 'string' || isTextParts(v) ? v : typeof v === 'number' ? String(v) : undefined
  }
  const title = () => (
    <SeparatedText
      testID={props.id('title')}
      role="header"
      accessibilityLevel={props.level}
      class={`shrink min-w-0 truncate ${props.titleClass} font-semibold text-foreground tabular-nums`}
      parts={props.title ?? ''}
    />
  )
  /** 只有一个数的次要信息（条数）不收缩：截成「…」就没有意义了，宁可截标题 */
  const count = () => /^[\d.,]+$/.test(joinText(detailText() ?? ''))
  const detailLine = (width: string) => (
    <SeparatedText testID={props.id('detail')} class={`${width} min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={detailText() ?? ''} />
  )
  return (
    // 按内容宽起算（不是 flex-1 的 0 基准）：和返回钮抢宽时返回钮先收缩，标题后截断；有余宽时照样撑满
    // 纯文字标题和次要信息按基线对齐；标题切换是按钮，整行按中线对齐。按钮到次要信息隔 6：焦点环画在按钮外 2.5，环和字之间还留得出缝
    <View class="grow shrink basis-auto min-w-0 flex-row" classList={{ 'items-baseline gap-2': !props.select, 'items-center gap-1.5': !!props.select }}>
      <If
        when={props.select}
        else={
          <If when={props.copy} else={title()}>
            {(copy) => (
              <CopyText value={copy().value} accessibilityLabel={copy().label} copiedLabel={copy().copiedLabel} testID={props.id('copy')} class="shrink min-w-0">
                {title()}
              </CopyText>
            )}
          </If>
        }
      >
        {/* 换成按钮后仍是这一栏的读屏标题：读屏按标题导航照样落在这里 */}
        {(select) => (
          <View testID={props.id('heading')} role="header" accessibilityLevel={props.level} class="shrink min-w-0">
            <TitleSelect {...select()} size={props.size === 'panel' ? 'panel' : 'pane'} testID={select().testID ?? props.id('title')} class={`pr-1.5 ${select().class ?? ''}`} />
          </View>
        )}
      </If>
      <If when={present(detail())}>
        {/* 文字与数字进 Text；元素进 View：只占标题之后剩下的宽、内容靠左不拉伸，长内容自己截断，不挤掉标题和右侧按钮 */}
        <If
          when={detailText() !== undefined}
          else={<View testID={props.id('detail')} class="flex-1 basis-0 min-w-0 overflow-hidden self-center items-start">{detail() as JSX.Element}</View>}
        >
          <If when={props.select} else={detailLine(count() ? 'shrink-0' : 'shrink-[2]')}>
            {/* 整行按中线对齐，次要信息仍落在按钮里标题的基线上 */}
            <OnBaseline of={props.titleClass} class={count() ? 'shrink-0' : 'shrink-[2] min-w-0'}>{detailLine('shrink')}</OnBaseline>
          </If>
        </If>
      </If>
    </View>
  )
}

export function PaneHeader(props: PaneHeaderProps) {
  const report = PaneTitleContext()
  if (report) cleanup(report(() => joinText(props.title ?? '')))
  const id = (part: string) => (props.testID ? `${props.testID}-${part}` : undefined)
  const titleClass = () => (props.size === 'panel' ? TEXT_SIZE.title : TEXT_SIZE.body)
  const children = slot(() => props.children)
  const actions = slot(() => props.actions)
  return (
    <View
      testID={id('bar')}
      class="flex-row items-center h-12 shrink-0 pl-(--space-panel) gap-2"
      classList={{ 'pr-2': !!props.close, 'pr-(--space-panel)': !props.close, 'border-b border-border': props.divider !== false }}
    >
      <If when={props.back}>{(back) => <BackButton back={back()} testID={id('return')} />}</If>
      {props.leading}
      <If
        when={!present(children())}
        else={<View class="flex-1 min-w-0 flex-row items-center gap-2">{children() as JSX.Element}</View>}
      >
        <TitleArea title={props.title} select={props.titleSelect} size={props.size} detail={props.detail} copy={props.copy} titleClass={titleClass()} level={props.level ?? 2} id={id} />
      </If>
      {/* 条件动作都没渲染、又没有关闭钮时不留空的动作区，免得多出一个 gap 让标题提前截断 */}
      <If when={present(actions()) || props.close}>
        <View class="flex-row items-center gap-1 shrink-0">
          {actions() as JSX.Element}
          <If when={props.close}>
            {(close) => <IconButton icon="close" label={close().label} shortcut={close().shortcut} disabled={close().disabled} testID={id('close')} viewRef={(node) => close().viewRef?.(node)} returnFocus={() => close().returnFocus?.()} onPress={() => close().onPress()} />}
          </If>
        </View>
      </If>
    </View>
  )
}
