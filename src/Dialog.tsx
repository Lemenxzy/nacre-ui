import { cleanup, createMotion, effect, signal, Text, View, untracked } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { EscapeClose, WindowFocusContext, useActive, useWindowKeymap, whenActive } from './Activity'
import { EscapeFirstContext, createEscapeFirst } from './escapeFirst'
import { Dialog as ModalLayer } from 'nsh/base'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { FOCUS_RING_INSET, MOTION, Presence } from './motion'
import type { Leave } from './motion'
import { ScrollArea } from './ScrollArea'
import { useConfirmSurface } from './keyboardHolder'
import { trackPopup } from './menu'
import { OverlayWindowContext, OwnLayerContext, openPopupLayer, useOverlayWindow } from './overlayWindow'
import { PopupHosts } from './popupHosts'
import { OVERLAY_CLASS, glassControlStyle, overlayStyle } from './surface'
import { SurfaceLockContext, createSurfaceLock } from './surfaceLock'
import { TEXT_SIZE, TOUCH } from './textSize'

/** 关闭的来由：Esc、点遮罩；按钮关闭由调用方自己处理，不走这里 */
export type DialogCloseReason = 'escape' | 'backdrop'

export type DialogProps = {
  /** 开着吗（受控）。关闭时先播退场（卡片 popOut + 遮罩淡出），播完才卸载 */
  open: boolean
  /** 用户想关（Esc、点遮罩）；`dismissible` 为 false 时不会调用（提交中不可关） */
  onClose: (reason: DialogCloseReason) => void
  title: string
  /** 标题下一行说明（12 muted），也是读屏的描述 */
  description?: string
  /** 标题前的图标（确认型弹窗的警示）；颜色跟 tone */
  icon?: IconName
  /** 图标语义色：warning 黄、destructive 红；默认 foreground */
  tone?: 'default' | 'warning' | 'destructive'
  /** 宽：sm 420（确认）、md 480（默认，短表单）、lg 640（长表单、列表）；或点数 */
  width?: 'sm' | 'md' | 'lg' | number
  /** 默认 true；提交中给 false：Esc 与遮罩不关 */
  dismissible?: boolean
  /** 确认、警示类用 alertdialog（读屏会立刻读出标题与说明） */
  role?: 'dialog' | 'alertdialog'
  /**
   * 换掉默认的标题行（图标 + 标题 + 说明）：标题旁要放标签、翻页、倒计时这类东西时用；`title` 仍是读屏名。
   * 关于面板这种居中排版也用它
   */
  header?: JSX.Element
  /** 关闭后把键盘焦点还给谁；不给时还给打开前有焦点的视图（平台的模态层自己还） */
  returnFocus?: () => ViewRef | undefined
  /** 底部按钮行（右对齐）；不给就没有按钮行 */
  footer?: JSX.Element
  /** 按钮行左侧的一句话（「确认」点不了的原因）：禁用的按钮不响应悬停，提示出不来，所以写在这里 */
  footerHint?: string
  /** 正文是否由对话框滚动，默认 true。正文已经有自己的滚动容器时传 false，标题与按钮仍固定。 */
  bodyScroll?: boolean
  testID?: string
  /** 正文：放在可滚动区里（窗口矮时只滚正文，标题与按钮行不动），边缘渐隐 */
  children?: JSX.Element
}

const WIDTH = { sm: 420, md: 480, lg: 640 } as const

export type DialogPanelProps = Omit<DialogProps, 'open'> & {
  /** 外层 Presence 给的退场句柄：调用方自己用 Presence 挂载时传（值在关闭期间仍要显示的场景） */
  leave?: Leave
}

/** 左右内边距：桌面 24（ADR 0027，Panelo dialog p-6），手机 20 */
const PX = TOUCH ? 'px-5' : 'px-6'

/**
 * 对话框本体（遮罩 + 卡片），不管开合：调用方已经用 `Presence` 包着时用它，退场句柄从外面传进来。
 * 一般用 `Dialog`（自带开合与退场）
 */
export function DialogPanel(props: DialogPanelProps) {
  return <Card p={props} leave={props.leave} />
}

function Card(props: { p: Omit<DialogProps, 'open'>; leave?: Leave }) {
  const p = props.p
  const card = createMotion({ enter: MOTION.popIn })
  const scrim = createMotion({ enter: MOTION.fadeIn })
  effect(() => {
    const leave = props.leave
    if (!leave?.leaving()) return
    scrim.play(MOTION.fadeOut).catch(() => {})
    card.play(MOTION.popOut).then(() => leave.done(), () => leave.done())
  })
  let cardRef: ViewRef | undefined
  /** 内容里已有焦点（表单首个输入框 autoFocus）：不再抢 */
  let focusInside = false
  // 推到下一拍：浮层挂载当拍同步 focus 在真窗口里落空（FINDINGS 53），输入框的 autoFocus 也在这一拍之前生效
  const initialFocus = setTimeout(() => {
    if (!focusInside) cardRef?.focus()
  }, 0)
  cleanup(() => clearTimeout(initialFocus))
  /** 里面的气泡确认在等接口、表单在保存：Esc 和点遮罩都不关 */
  const lock = createSurfaceLock()
  const close = (reason: DialogCloseReason) => {
    if (p.dismissible !== false && !untracked(lock.locked)) p.onClose(reason)
  }
  const inner = createEscapeFirst()
  const cancel = () => close('escape')
  /** 按了 Esc：里面有要先收的就先收它 */
  const escape = () => {
    if (!inner.take()) cancel()
  }
  // 焦点（WCAG 2.4.3）交给 nsh/base 的模态层：Tab / Shift+Tab 只在卡片里转，关闭后焦点回到打开前的视图。
  // 它的弹层铺满窗口，遮罩、卡片与动效都是这里自己画的（原生动画关掉）
  cleanup(() => p.returnFocus?.()?.focus())
  // 模态层开着时，底下记录表的页面级方向键与回车要让给对话框。
  const onTop = trackPopup(useActive())
  // 光看有没有再开别的浮层不够：模态层挡不住底下的页面拿键盘，切到新页时那里的输入框会接走（autoFocus、`ref.focus()`）
  const keyboard = useConfirmSurface(useOverlayWindow(), onTop, () => cardRef?.focus())
  // 对话框里弹的右键菜单和气泡确认画在这一层里，不落到遮罩下面；开始退场后弹的归下面一层
  const popups = openPopupLayer(useOverlayWindow())
  whenActive(() => effect(() => {
    if (!props.leave?.leaving()) return popups.enter()
  }))
  cleanup(popups.close)
  // 焦点在输入框里时 Esc 归输入框，到不了模态层的取消：开着期间自己接 Esc（随组件卸载解绑，所在页面隐藏时也解绑）
  const keys = useWindowKeymap()
  // 别的窗口聚焦时要解绑：后绑的键会吃掉 Esc，先弹在另一个窗口的对话框就收不到
  const windowFocused = WindowFocusContext()
  whenActive(() => effect(() => {
    if (windowFocused()) return keys.bind('escape', escape, { when: 'always' })
  }))
  // 宽度是上限：窄屏（手机 390）里留出两侧 16 的边距后收窄
  // 手机：确认 / 警示类（sm 或 alertdialog）是 300 宽的居中提示框（iOS UIAlertController 270、antd-mobile / Vant 300–320），
  // 标题说明居中、按钮整宽竖排（主操作在上）；表单类仍按宽度上限铺到屏宽减两侧 16
  const alert = () => TOUCH && (p.width === 'sm' || p.role === 'alertdialog') && !p.header
  const width = () => (alert() ? 300 : typeof p.width === 'number' ? p.width : WIDTH[p.width ?? 'md'])
  const iconColor = () => (p.tone === 'warning' ? 'warning' : p.tone === 'destructive' ? 'destructive-text' : 'foreground')
  return (
    <ModalLayer
      open
      animation="none"
      role={p.role ?? 'dialog'}
      accessibilityLabel={p.title}
      accessibilityDescription={p.description}
      // 模态层也会收到别的窗口聚焦时按的 Esc
      closeOnEscape={windowFocused()}
      onOpenChange={(e) => (e.reason === 'cancel' ? escape() : close('backdrop'))}
      class="absolute inset-0 px-4 items-center justify-center"
    >
      {/* 遮罩只接指针：有 onPress 的视图默认是 Tab 停靠点，铺满窗口又在卡片后面，焦点落上去什么都看不见 */}
      <View testID={p.testID ? `${p.testID}-backdrop` : undefined} focusable={false} class={`absolute inset-0 ${TOUCH ? 'bg-scrim' : 'bg-overlay'}`} style={scrim.style} onPress={() => close('backdrop')} />
      <View
        testID={p.testID}
        ref={(node: ViewRef) => {
          cardRef = node
        }}
        // 打开时框里没人拿焦点（确认型）就聚焦卡片：鼠标打开后焦点留在底下页面，↓ 会去操作侧栏导航（WCAG 2.4.3，2026-11-27 组件交互复评）。
        // 卡片是真实的停靠点，画内描焦点环，不留看不见的停点；读屏先读标题与说明，Tab 进第一个按钮
        focusable
        onFocusIn={() => {
          focusInside = true
          keyboard?.entered()
        }}
        onFocusOut={keyboard?.left}
        role={p.role ?? 'dialog'}
        accessibilityLabel={p.title}
        accessibilityHint={p.description}
        class={`max-h-[85%] max-w-full ${TOUCH ? 'pt-5 pb-4 gap-4' : 'pt-5 pb-5 gap-4'} ${TOUCH ? OVERLAY_CLASS.replace('rounded-xl', 'rounded-4xl') : OVERLAY_CLASS} ${FOCUS_RING_INSET}`}
        // 手机上的简短确认（alert）照 iOS 26 是玻璃；表单类对话框要长时间读写，仍是不透明面
        style={{ ...(alert() ? glassControlStyle() : overlayStyle()), width: width(), ...card.style }}
      >
        {/* 标题、正文、按钮行里都可能放富文本输入框：Esc 都收这一层 */}
        <OwnLayerContext.Provider value={popups.host}><SurfaceLockContext.Provider value={lock}><EscapeClose.Provider value={() => cancel}><EscapeFirstContext.Provider value={() => inner}>
          <If
            when={p.header}
            else={
              <View class={`${PX} gap-1`} classList={{ 'items-center': alert() }}>
                <View class="gap-2" classList={{ 'flex-row items-center': !alert(), 'items-center': alert() }}>
                  {/* 手机提示框不放图标（iOS 提示框同样没有）：危险由主按钮的红色交代，居中的大图标只是装饰 */}
                  <If when={alert() ? undefined : p.icon}>{(name) => <Icon name={name()} size={16} color={iconColor()} />}</If>
                  <Text testID={p.testID ? `${p.testID}-title` : undefined}
                    class={`${TEXT_SIZE.title} font-semibold text-popover-foreground`}
                    classList={{ 'flex-1': !alert(), 'text-center': alert() }}>
                    {p.title}
                  </Text>
                </View>
                <If when={p.description}>{(text) => <Text class={`${TOUCH ? TEXT_SIZE.small : TEXT_SIZE.body} text-muted-foreground`} classList={{ 'text-center': alert() }}>{text()}</Text>}</If>
              </View>
            }
          >
            {(header) => <View class={PX}>{header()}</View>}
          </If>
          {/* 正文给空（条件内容不成立时传 null）就不画正文区，标题与按钮行之间不留空 */}
          <If when={p.children}>
            {(body) => (
              <If when={p.bodyScroll === false} else={
                // 给滚动区内贴边控件的焦点环留出 4pt，上下外边距抵消额外的留白。
                <ScrollArea fade class="min-h-0 shrink -my-1">
                  <View class={`${PX} py-1 gap-3`}>{body()}</View>
                </ScrollArea>
              }>
                <View class={`${PX} min-h-0 shrink gap-3`}>{body()}</View>
              </If>
            )}
          </If>
          <If when={p.footer && TOUCH}>
            {/* 手机按钮行：整宽竖排、主操作在上（footer 按「取消、确认」的顺序写，倒排后确认在上）；原因提示在按钮上方 */}
            <View class={`${PX} pt-1 gap-2`}>
              <If when={p.footerHint}>
                {(hint) => <Text testID={p.testID ? `${p.testID}-hint` : undefined} class={`${TEXT_SIZE.small} text-muted-foreground`} classList={{ 'text-center': alert() }}>{hint()}</Text>}
              </If>
              <View class="flex-col-reverse items-stretch gap-2">{p.footer}</View>
            </View>
          </If>
          <If when={p.footer && !TOUCH}>
            <View class={`${PX} pt-1 flex-row items-center justify-end gap-2`}>
              <If when={p.footerHint}>
                {(hint) => (
                  <Text testID={p.testID ? `${p.testID}-hint` : undefined} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>
                    {hint()}
                  </Text>
                )}
              </If>
              {p.footer}
            </View>
          </If>
        </EscapeFirstContext.Provider></EscapeClose.Provider></SurfaceLockContext.Provider></OwnLayerContext.Provider>
      </View>
      <SurfaceLockContext.Provider value={lock}><OverlayWindowContext.Provider value={popups.host}><PopupHosts inDialog /></OverlayWindowContext.Provider></SurfaceLockContext.Provider>
    </ModalLayer>
  )
}

/**
 * 对话框：居中卡片（overlay 面：不透明、最远一档投影）+ 遮罩；标题、说明、可滚动正文、底部按钮行。
 * 进 popIn 200 / 退 popOut 120，遮罩同时长（tokens.md §7）。Esc 与点遮罩经 `onClose(reason)` 报给调用方，`dismissible` 为 false 时不关。
 * 基于 `nsh/base` 的 `Dialog`（平台模态层：焦点限制在卡片里、关闭后归还），弹层铺满窗口，遮罩与卡片自己画。
 * 只要「确认 / 取消」时不用自己挂 Dialog：`confirmDialog(options)` 返回 Promise<boolean>，桌面是应用内确认框，手机退回系统确认框。
 */
export function Dialog(props: DialogProps) {
  // Presence 需要一个「开着时的值」；关闭期间保留最后一次的 props，退场动画播完才卸载
  const shown = signal(props.open)
  effect(() => shown.set(props.open))
  return <Presence when={shown() || undefined}>{(_, leave) => <Card p={props} leave={leave} />}</Presence>
}
