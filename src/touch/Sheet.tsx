import { Scroll, Text, View, safeArea, signal, token, windowSize } from 'nsh'
import { Sheet } from 'nsh/base'
import type { SheetDetent } from 'nsh/base'
import type { JSX, ViewRef } from 'nsh'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import type { TouchNavigationAction } from './Navigation'
import { useScrollbar } from '../scrollbar'
import { FOCUS_OUTLINE } from '../motion'
import { ToastLayer } from './Toast'
import { present, slot } from '../slot'
import { TouchSheetSurface } from './sheetSurface'
import { SurfaceToneContext } from '../cardSurface'
import { EdgeSlotContext } from '../edgeSlot'
import { touchSlopForHeight } from '../style'
import { PressAreaContext, usePressBlock } from '../pressArea'
import { FieldDetails } from '../Field'

export type TouchSheetAction = TouchNavigationAction

export type TouchSheetProps = {
  /** 面板开着没有，由调用方保管 */
  open: boolean
  /** 点关闭、点遮罩、往下滑或按返回键时调用，在这里把 `open` 改成 false */
  onClose: () => void
  /** 面板标题，居中显示，也是面板和拖拽条的读屏名。选值的写字段名 */
  title: string
  /** 测试用的标识，挂在面板内容上；滚动区是 `${testID}-body` */
  testID?: string
  /** 左上角的操作：取消，或者进了下一级时的返回（`back`）。不给或者是返回时，顶上有拖拽条 */
  left?: TouchSheetAction
  /** 右上角的操作（「清空」）。标了 `primary` 的改到面板底部，当确认按钮 */
  right?: TouchSheetAction
  /** 底部确认按钮左边的次要操作（多选的「清空」）；只在 right 是 primary 时出现 */
  footer?: TouchSheetAction
  /** 列表上方固定不滚的一行（搜索框） */
  top?: JSX.Element
  /** 首次显示时的列表高度估算。布局完成后使用实际内容高度，整张面板最高为屏高的 85%。 */
  contentHeight: number
  /** 可以滚动的那一段，一般是 `TouchGroup` 加 `TouchRow`；左右内边距由里面的行自己带 */
  children?: JSX.Element
}

export type TouchSheetFrameProps = {
  /** 面板开着没有，由调用方保管 */
  open: boolean
  /** 用户往下滑、点遮罩或按返回键时调用，收到新的开合状态 */
  onOpenChange: (open: boolean) => void
  /** 面板与拖拽条的读屏名称 */
  title: string
  /** 省略时按内容定高。多档时内容按最大档位布局，调用方安排各档位的滚动视口。 */
  detents?: SheetDetent[]
  /** 现在停在哪一档，由调用方保管。只有一档或按内容定高时不用给 */
  detent?: SheetDetent
  /** 用户拖到另一档，或者读屏在拖拽条上换档时调用 */
  onDetentChange?: (detent: SheetDetent) => void
  /** 顶上画拖拽条。面板里有关闭或取消时可以不画，往下滑照样能关 */
  grabber?: boolean
  /** 面板内容，连顶栏、滚动区和底部安全区一起由调用方排 */
  children?: JSX.Element
}

/** 带停靠档位的选择面板。共用 TouchSheet 的面、遮罩和选项材质，顶栏、滚动与底部安全区由内容布局。 */
export function TouchSheetFrame(props: TouchSheetFrameProps) {
  return (
    // 面板挂在调用处的树里（常和触发按钮并排写在行尾操作里）：宿主节点绝对定位、不占位，不在那一行里多出一格间距，
    // 行尾按钮仍是贴边的那一个（edgeSlot.ts）
    <View class="absolute">
    <TouchSheetSurface.Provider value={true}>
      <Sheet
        open={props.open}
        // 收起的途中又点遮罩、又往下滑：一次收起只叫一次
        onOpenChange={(e) => { if (props.open) props.onOpenChange(e.open) }}
        detents={props.detents}
        detent={props.detent}
        onDetentChange={(e) => props.onDetentChange?.(e.detent)}
        grabber={props.grabber}
        grabberClass={`self-center w-9 h-1 mt-2 mb-1 rounded-full bg-control-border ${FOCUS_OUTLINE}`}
        grabberAccessibilityLabel={props.title}
        closeOnSwipe
        accessibilityLabel={props.title}
        // 面是实底 card，不用玻璃（2026-12-04 用户定：手机底部弹层保持原来的实底）；列表平铺在上面，与标题栏、搜索框同底
        popupClass="rounded-t-4xl bg-card"
        // 开始收起以后里面不再接点按，遮罩继续挡着（组件标准 3.18）
        popupStyle={{ borderCurve: 'continuous', pointerEvents: props.open ? undefined : 'none' }}
        backdropClass="bg-scrim"
      >
        {/* 面板浮在页面之上：所在行的行尾槽位（edgeSlot.ts）、外面那个字段的标签和报错（Field.tsx）到这里为止，面板里的控件按面板自己的来 */}
        <EdgeSlotContext.Provider value={undefined}>
          <PressAreaContext.Provider value={undefined}>
            <FieldDetails.Provider value={undefined}><SurfaceToneContext.Provider value="card">{props.children}</SurfaceToneContext.Provider></FieldDetails.Provider>
          </PressAreaContext.Provider>
        </EdgeSlotContext.Provider>
      </Sheet>
    </TouchSheetSurface.Provider>
    </View>
  )
}

const HEADER_H = 52
const GRABBER_H = 20

/**
 * 触控端的选择面板外壳（iOS 表单弹层惯例）：底部弹出、按内容定高，标题栏保留取消或返回，多选的确认操作固定在底部；
 * 列表上方可放一行搜索。标题、选项与底部安全区共用面板材质。
 * 不用多档 detents：多档时面板按最大档排版、小档下沉，滚动视口够不到底（FINDINGS 98）。
 */
export function TouchSheet(props: TouchSheetProps) {
  // 左上是返回时保留拖拽条，有关闭钮时由关闭钮和下滑接管。
  return (
    <TouchSheetFrame title={props.title} open={props.open}
      onOpenChange={(open) => { if (!open) props.onClose() }}
      grabber={!props.left || !!props.left.back}>
      <TouchSheetBody sheet={props} />
    </TouchSheetFrame>
  )
}

// 进入选择面上下文之后再读取 top 插槽，固定搜索框与列表行取到同一种材质。
function TouchSheetBody(input: { sheet: TouchSheetProps }) {
  const props = input.sheet
  const top = slot(() => props.top)
  const measured = signal(0)
  const secondary = () => !!props.right && !props.right.primary
  const grabber = () => !props.left || !!props.left.back
  const maxBody = () => windowSize().height * 0.85 - HEADER_H - (grabber() ? GRABBER_H : 0)
    - (present(top()) ? 56 : 0) - (props.right?.primary ? Number(token('control-h-md')) + 25 : 0) - safeArea().bottom
  const scrollbar = useScrollbar()
  const bodyHeight = () => Math.min(measured() || props.contentHeight, Math.max(48, maxBody()))
  return (
    <View testID={props.testID}>
      {/* 标题居中（iOS 表单弹层惯例）：标题铺满整行、两侧让出操作区，按钮叠在它上面，左右按钮多少都不挪标题 */}
      <View class="relative h-13 px-4 flex-row items-center gap-2">
        <View class="absolute inset-y-0 items-center justify-center" style={{ pointerEvents: 'none' }}
          classList={{ 'inset-x-14': !secondary(), 'inset-x-28': secondary() }}>
          <Text role="header" class="max-w-full truncate text-m-title font-semibold text-foreground">{props.title}</Text>
        </View>
        <If when={props.left}>
          <IconButton testID={props.left?.testID} icon={props.left?.back ? 'chevron-left' : 'close'} size="md" class="min-w-11 min-h-11"
            surface="chrome" iconColor="foreground" label={props.left?.label ?? ''}
            disabled={props.left?.disabled} onPress={() => props.left?.onPress()} />
        </If>
        <View class="flex-1" />
        <If when={props.right && !props.right.primary}>
          <Button testID={props.right?.testID} variant="subtle" size="md" disabled={props.right?.disabled}
            onPress={() => props.right?.onPress()}>{props.right?.label}</Button>
        </If>
      </View>
      <If when={present(top())}>
        <View class="h-14 px-4 justify-center">{top() as JSX.Element}</View>
      </If>
      <Scroll testID={props.testID ? `${props.testID}-body` : undefined} keyboardShouldPersistTaps="handled"
        scrollbar={scrollbar} style={{ height: bodyHeight() }}>
        <View class="shrink-0" onLayout={(e) => { if (e.bounds.size.height > 0) measured.set(e.bounds.size.height) }}>
          {props.children}
        </View>
      </Scroll>
      <If when={props.right?.primary}>
        <View class="px-4 py-3 border-t border-border flex-row gap-3">
          <If when={props.footer}>
            <Button testID={props.footer?.testID} class="flex-1" size="md" variant="secondary" disabled={props.footer?.disabled}
              onPress={() => props.footer?.onPress()}>{props.footer?.label}</Button>
          </If>
          <Button testID={props.right?.testID} class="flex-[2]" size="md" variant="primary" disabled={props.right?.disabled}
            onPress={() => props.right?.onPress()}>{props.right?.label}</Button>
        </View>
      </If>
      <If when={!props.right?.primary}><View class="h-2" /></If>
      <View style={{ height: safeArea().bottom }} />
      <ToastLayer open={props.open} />
    </View>
  )
}

export type TouchTriggerProps = {
  /** 点一下时调用，在这里打开面板 */
  onPress: () => void
  /** 读屏名，写「字段：当前值」。给了以后外层就是读屏上的那一颗按钮，里面的触发器不再单独念 */
  accessibilityLabel?: string
  /** 旧名，改用 `accessibilityLabel`；两个都给时以 `accessibilityLabel` 为准。 @deprecated 用 `accessibilityLabel` */
  label?: string
  /** 面板开着没有，读屏念「已展开」「已收起」 */
  expanded?: boolean
  /** 点不开，读屏报禁用。里面的 `SelectTrigger` 跟着变淡；自己画的触发器要自己变淡。在旁边写明原因 */
  disabled?: boolean
  /** 撑满所在的一行（表单字段）。不给时按内容定宽，要放在横排里，放在竖排里会撑满 */
  block?: boolean
  /** 测试用的标识，挂在外层 */
  testID?: string
  /** 只放布局：宽度、外边距、flex、self */
  class?: string
  /** 拿到外层节点，面板关掉以后把焦点还给它 */
  viewRef?: (node: ViewRef) => void
  /** 触发器：`SelectTrigger`、筛选芯片，或者自己画的一行 */
  children?: JSX.Element
}

/**
 * 触控端触发器外壳：把桌面触发器（SelectTrigger、筛选芯片）原样包一层，按下打开面板。
 * 给了 accessibilityLabel 时外层就是读屏上的那一个按钮（角色、名字「字段：值」、展开态、禁用态），里面的触发器合进它、不单独暴露：
 * 里面那个在手机上不响应激活，读屏停在它上面双击没有反应（WCAG 4.1.2）。
 *
 * 点按落在外层，里面收不到按下和禁用：外层挂 `group/trigger`，里面用 `group-active/trigger:`、`group-disabled/trigger:` 跟着变（SelectTrigger 已经接好）。
 */
export function TouchTrigger(props: TouchTriggerProps) {
  const block = usePressBlock(() => props.disabled === true)
  const name = () => props.accessibilityLabel ?? props.label
  // 点击区补到 44 高（组件标准 2.2）：触发器有四档高，这里不知道是哪一档，按量到的高补
  const height = signal(0)
  return (
    <View
      ref={(node: ViewRef) => {
        block(node)
        props.viewRef?.(node)
      }}
      testID={props.testID}
      disabled={props.disabled}
      role={name() ? 'button' : undefined}
      accessible={name() ? true : undefined}
      accessibilityLabel={name()}
      accessibilityState={name() ? { disabled: props.disabled === true, ...(props.expanded === undefined ? {} : { expanded: props.expanded }) } : undefined}
      onPress={() => {
        if (!props.disabled) props.onPress()
      }}
      onLayout={(e) => height.set(e.bounds.size.height)}
      hitSlop={height() > 0 ? touchSlopForHeight(height()) : undefined}
      // 整行模式：和桌面 Popover 宿主一样撑开，触发器的 flex-1 才有效
      class={`group/trigger ${props.block ? 'flex-1 min-w-0 self-stretch flex-row' : 'flex-row items-center'} ${props.class ?? ''}`}
    >
      <If when={!!name()} else={() => props.children}>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
          class={props.block ? 'flex-1 min-w-0 flex-row' : 'flex-row items-center'} style={{ pointerEvents: 'none' }}>
          {props.children}
        </View>
      </If>
    </View>
  )
}
