import { Text, View } from 'nsh'
import { POINTER } from './motion'
import type { JSX } from 'nsh'
import { textTooltip } from './HelpTip'
import { Icon } from './Icon'
import { IconButton } from './IconButton'
import { CopyText } from './CopyText'
import { TEXT_SIZE } from './textSize'
import { present, slot } from './slot'
import { SeparatedText, isTextParts } from './SeparatorDot'
import type { PartedText } from '../text'
import { TitleSelect } from './TitleSelect'
import type { TitleSelectProps } from './TitleSelect'
import { usePressBlock } from './pressArea'

/**
 * 栏头的两档（layout.md「栏头」：高 48，左右 13，底部 1pt `border`）：
 * - `pane`：布局里的一栏（右栏、通话信息栏、工具箱），标题 13 medium，与正文同号，不抢内容
 * - `panel`：浮层与抽屉的面板头（通知、下载中心、详情抽屉），标题 16 medium，同标题条的页面标题
 */
export type PaneHeaderSize = 'pane' | 'panel'

export type PaneHeaderBack = {
  /** 读屏名与悬停提示；`variant: 'icon'` 时只显示箭头，否则显示「‹ 标签」（多级抽屉的「返回 上一层」） */
  label: string
  onPress: () => void
  /** 暂时不能返回（正在保存） */
  disabled?: boolean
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

export type PaneHeaderCopy = { value: string; label?: string; copiedLabel?: string }

export type PaneHeaderProps = {
  /** 标题区左侧的独立控件，例如栏的展开或收起按钮。返回上一层使用 back。 */
  leading?: JSX.Element
  /** 标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。不给时由 children 占标题区（会话头的身份、列表栏的搜索框） */
  title?: PartedText
  size?: PaneHeaderSize
  /** 标题后的次要信息：文字、数字或分段数组 muted、等宽，空间不够先截断它；也可以放计数等小元素（同样可收缩） */
  detail?: PartedText | number | JSX.Element
  /** 标题可复制：悬停在标题后露出复制图标，点标题复制 value（如编号），label 说明复制的是什么 */
  copy?: PaneHeaderCopy
  back?: PaneHeaderBack
  /** 右侧动作，按 sm 档放 Button / IconButton；关闭钮用 close，不放这里 */
  actions?: JSX.Element
  /** 最右的关闭钮，右内边收到 8。shortcut 在悬停提示里显示，按键由所属面板绑定。 */
  close?: { label: string; shortcut?: string; disabled?: boolean; onPress: () => void }
  /** 底部 1pt 分隔线，默认有；浮层里紧接着页签或内容自带上边线时关掉 */
  divider?: boolean
  /** 读屏标题层级：页面 1、栏 2、区块 3 */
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
  const block = usePressBlock(() => props.back.disabled === true)
  return (
    <If
      // variant 优先，没给时兼容已弃用的 compact
      when={(props.back.variant ?? (props.back.compact ? 'icon' : 'labeled')) === 'labeled'}
      else={<IconButton icon="arrow-left" label={props.back.label} testID={props.testID} class="-ml-2 shrink-0" disabled={props.back.disabled} onPress={() => props.back.onPress()} />}
    >
      {/* 上一层标题可能很长（通话详情），返回先收缩截断（收缩权重远大于标题），标题和右侧按钮不被挤出；完整文字在悬停提示与读屏名里。
          返回标签用次级色：它是去处，不和当前标题抢层级 */}
      <View
        ref={block}
        testID={props.testID}
        role="button"
        accessibilityLabel={props.back.label}
        tooltip={textTooltip(props.back.label)}
        disabled={props.back.disabled}
        style={{ flexShrink: 1000 }}
        class={`flex-row items-center gap-1 h-(--control-h-sm) pl-1 pr-2 -ml-2 min-w-0 max-w-[45%] rounded-(--r-control-sm) hover:bg-muted active:bg-secondary-hover focus-visible:ring-[1.5px] focus-visible:ring-ring ${POINTER} disabled:opacity-40`}
        onPress={() => props.back.onPress()}
      >
        <Icon name="chevron-left" size={14} color="muted-foreground" />
        <Text class={`min-w-0 shrink truncate ${TEXT_SIZE.small} font-medium text-muted-foreground`}>{props.back.label}</Text>
      </View>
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
      class={`shrink min-w-0 truncate ${props.titleClass} font-medium text-foreground tabular-nums`}
      parts={props.title ?? ''}
    />
  )
  return (
    // 按内容宽起算（不是 flex-1 的 0 基准）：和返回钮抢宽时返回钮先收缩，标题后截断；有余宽时照样撑满
    // 纯文字标题按基线对齐计数；标题切换是按钮（有内边距），整行按中线对齐，计数与按钮里的文字同高
    // 按钮右侧内边距收到 6、计数再隔 2：箭头到计数 8，与纯文字标题到计数的 8 相同
    <View class="grow shrink basis-auto min-w-0 flex-row" classList={{ 'items-baseline gap-2': !props.select, 'items-center gap-0.5': !!props.select }}>
      <If
        when={props.select}
        else={
          <If when={props.copy} else={title()}>
            {(copy) => (
              <CopyText value={copy().value} label={copy().label} copiedLabel={copy().copiedLabel} testID={props.id('copy')} class="shrink min-w-0">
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
          <SeparatedText testID={props.id('detail')} class={`shrink-[2] min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={detailText() ?? ''} />
        </If>
      </If>
    </View>
  )
}

export function PaneHeader(props: PaneHeaderProps) {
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
            {(close) => <IconButton icon="close" label={close().label} shortcut={close().shortcut} disabled={close().disabled} testID={id('close')} onPress={() => close().onPress()} />}
          </If>
        </View>
      </If>
    </View>
  )
}
