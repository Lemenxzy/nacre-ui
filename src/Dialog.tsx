import { cleanup, effect, signal, Text, untracked, View } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { fullText } from './fullText'
import { EscapeClose, WindowFocusContext, useActive, useWindowKeymap, whenActive } from './Activity'
import { EscapeFirstContext, createEscapeFirst } from './escapeFirst'
import { Dialog as ModalLayer } from 'nsh/base'
import { FieldDetails } from './Field'
import { Icon } from './Icon'
import type { IconName } from './Icon'
import { FOCUS_OUTLINE_INSET, MOTION, Presence, presenceMotion } from './motion'
import type { Leave } from './motion'
import { ScrollArea } from './ScrollArea'
import { present, slot } from './slot'
import { SurfaceToneContext } from './cardSurface'
import { createEntryFocus } from './entryFocus'
import { FirstField, SafeButton } from './firstField'
import { useConfirmSurface } from './keyboardHolder'
import { holdPressesOnLeave, leavingPointer, scrimPress } from './leaveGuard'
import type { KeyboardSurface } from './keyboardHolder'
import { PopupOnTop, trackPopup } from './menu'
import { OverlayWindowContext, OwnLayerContext, openPopupLayer, useOverlayWindow } from './overlayWindow'
import type { OverlayWindow } from './overlayWindow'
import { PopupHosts } from './popupHosts'
import { OVERLAY_CLASS, glassControlStyle, overlayStyle } from './surface'
import { SurfaceLockContext, createSurfaceLock } from './surfaceLock'
import { TEXT_SIZE, TOUCH } from './textSize'
import { ToastLayer } from './Toast'

/** 关闭的来由：Esc、点遮罩；按钮关闭由调用方自己处理，不走这里 */
export type DialogCloseReason = 'escape' | 'backdrop'

export type DialogProps = {
  /** 开着吗（受控）。关闭时先播退场，播完才卸载 */
  open: boolean
  /** 用户想关：按了 Esc（`escape`）或点了遮罩（`backdrop`）。提交中也会来，中断这次提交再关 */
  onClose: (reason: DialogCloseReason) => void
  /** 标题，也是读屏名；给了 `header` 也要写 */
  title: string
  /** 标题下一行说明，也是读屏的描述 */
  description?: string
  /**
   * 标题前的图标。对话框标题前不放图标（ADR 0121）：危险由红色的确认按钮交代，出错和提醒用正文里的 `Alert`，它自带状态图标；
   * 标题旁真要放东西（对方头像、标签）时用 `header`
   * @deprecated 直接去掉
   */
  icon?: IconName
  /**
   * 只给 `icon` 上色，跟着弃用
   * @default 'neutral'
   * @deprecated 直接去掉；危险的确认按钮自己写 `variant="primary" tone="destructive"`
   */
  tone?: 'neutral' | 'warning' | 'destructive' | 'default'
  /**
   * 宽：sm 420（确认）、md 480（短表单）、lg 640（长表单、列表），或点数。窗口窄时留出两侧 16 再收窄
   * @default 'md'
   */
  width?: 'sm' | 'md' | 'lg' | number
  /**
   * Esc 与点遮罩能不能关。只有发出去就停不下来的提交才给 false，这时取消按钮也一起禁掉
   * @default true
   */
  dismissible?: boolean
  /**
   * 确认、警示类用 alertdialog，读屏会立刻读出标题与说明
   * @default 'dialog'
   */
  role?: 'dialog' | 'alertdialog'
  /** 换掉默认的标题行（图标、标题、说明）：标题旁要放标签、翻页、倒计时，或关于面板这种居中排版时用 */
  header?: JSX.Element
  /** 关闭后把键盘焦点还给谁；不给时还给打开前有焦点的控件 */
  returnFocus?: () => ViewRef | undefined
  /** 底部按钮行，靠右排；先写取消，再写确认。不给就没有按钮行 */
  footer?: JSX.Element
  /** 按钮行左侧的一句话，写「确认」为什么点不了：禁用的按钮不响应悬停，提示出不来，所以写在这里 */
  footerHint?: string
  /**
   * 正文是否由对话框滚动。正文已经有自己的滚动容器时给 false，标题与按钮仍固定
   * @default true
   */
  bodyScroll?: boolean
  /** 卡片的标识；报给读屏的那一层（对话框的角色在它上面）是 `<testID>-layer`，遮罩是 `<testID>-backdrop`，标题是 `<testID>-title`，按钮行左侧那句是 `<testID>-hint` */
  testID?: string
  /** 正文。窗口矮时只有它滚，标题与按钮行不动，还有内容的一边淡出 */
  children?: JSX.Element
}

const WIDTH = { sm: 420, md: 480, lg: 640 } as const

export type DialogPanelProps = Omit<DialogProps, 'open'> & {
  /** 外层 `Presence` 给的退场句柄，关闭时播完退场再卸载 */
  leave?: Leave
}

/** 左右内边距：桌面 24（ADR 0027），手机 20 */
const PX = TOUCH ? 'px-5' : 'px-6'

/**
 * 对话框本体（遮罩 + 卡片），不管开合：调用方已经用 `Presence` 包着时用它，退场句柄从外面传进来。
 * 一般用 `Dialog`（自带开合与退场）
 */
export function DialogPanel(props: DialogPanelProps) {
  return <Card p={props} leave={props.leave} />
}

type CardProps = { p: Omit<DialogProps, 'open'>; leave?: Leave }

/** 卡片里的内容要用的上下文：放在最外层，里面几块插槽才能在各自的位置只建一次 */
function Card(props: CardProps) {
  const p = props.p
  let cardRef: ViewRef | undefined
  const entry = createEntryFocus(() => cardRef)
  entry.enter()
  /** 里面的气泡确认在等接口、表单在保存：Esc 和点遮罩都不关 */
  const lock = createSurfaceLock()
  const close = (reason: DialogCloseReason) => {
    if (p.dismissible !== false && !untracked(lock.locked) && !untracked(() => props.leave?.leaving())) p.onClose(reason)
  }
  const inner = createEscapeFirst()
  const cancel = () => close('escape')
  /** 按了 Esc：里面有要先收的就先收它 */
  const escape = () => {
    if (!inner.take()) cancel()
  }
  // 模态层开着时，底下记录表的页面级方向键与回车要让给对话框。
  const onTop = trackPopup(useActive())
  // 光看有没有再开别的浮层不够：模态层挡不住底下的页面拿键盘，切到新页时那里的输入框会接走（autoFocus、`ref.focus()`）
  const keyboard = useConfirmSurface(useOverlayWindow(), onTop, (scoped) => { if (!scoped) cardRef?.focus() })
  // 对话框里弹的右键菜单和气泡确认画在这一层里，不落到遮罩下面；开始退场后弹的归下面一层
  const popups = openPopupLayer(useOverlayWindow())
  whenActive(() => effect(() => {
    if (!props.leave?.leaving()) return popups.enter()
  }))
  cleanup(popups.close)
  holdPressesOnLeave(props.leave)
  return (
    // 标题、正文、按钮行里都可能放富文本输入框：Esc 都收这一层
    <EscapeClose.Provider value={() => cancel}>
      <EscapeFirstContext.Provider value={() => inner}>
        <SurfaceLockContext.Provider value={lock}>
          <OwnLayerContext.Provider value={popups.host}>
            <FirstField.Provider value={entry.register}>
              <SafeButton.Provider value={entry.registerSafe}>
                <SurfaceToneContext.Provider value="popover">
                  <PopupOnTop.Provider value={onTop}>
                    {/* 从表单字段里打开的对话框：里面的输入框不接外面那个字段的标签和报错 */}
                    <FieldDetails.Provider value={undefined}>
                      <CardLayer p={p} leave={props.leave} entry={entry} keyboard={keyboard} layer={popups.host} close={close} escape={escape} cardRef={(node) => (cardRef = node)} />
                    </FieldDetails.Provider>
                  </PopupOnTop.Provider>
                </SurfaceToneContext.Provider>
              </SafeButton.Provider>
            </FirstField.Provider>
          </OwnLayerContext.Provider>
        </SurfaceLockContext.Provider>
      </EscapeFirstContext.Provider>
    </EscapeClose.Provider>
  )
}

type CardLayerProps = CardProps & {
  entry: ReturnType<typeof createEntryFocus>
  keyboard: KeyboardSurface | undefined
  /** 里面弹的菜单和气泡确认画在哪一层 */
  layer: OverlayWindow
  close: (reason: DialogCloseReason) => void
  /** 按了 Esc */
  escape: () => void
  cardRef: (node: ViewRef) => void
}

function CardLayer(props: CardLayerProps) {
  const p = props.p
  const { entry, keyboard, close, escape } = untracked(() => ({ entry: props.entry, keyboard: props.keyboard, close: props.close, escape: props.escape }))
  const fullHint = fullText(() => p.footerHint)
  let surface: ViewRef | undefined
  const header = slot(() => p.header)
  const body = slot(() => p.children)
  const footer = slot(() => p.footer)
  const card = presenceMotion(props.leave, { enter: MOTION.popIn, exit: () => MOTION.popOut })
  const scrim = presenceMotion(props.leave, { enter: MOTION.fadeIn, exit: () => MOTION.fadeOut, holds: false })
  // 焦点（WCAG 2.4.3）交给 nsh/base 的模态层：Tab / Shift+Tab 只在卡片里转，关闭后焦点回到打开前的视图。
  // 它的弹层铺满窗口，遮罩、卡片与动效都是这里自己画的（原生动画关掉）
  cleanup(() => p.returnFocus?.()?.focus())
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
  const alert = () => TOUCH && (p.width === 'sm' || p.role === 'alertdialog') && !present(header())
  const width = () => (alert() ? 300 : typeof p.width === 'number' ? p.width : WIDTH[p.width ?? 'md'])
  const iconColor = () => (p.tone === 'warning' ? 'warning' : p.tone === 'destructive' ? 'destructive-text' : 'foreground')
  return (
    <ModalLayer
      open
      animation="none"
      testID={p.testID ? `${p.testID}-layer` : undefined}
      // 「对话框」只由这一层报：NSH 的模态层总带着这个角色，去不掉。卡片再报一次，读屏会念两遍
      role={p.role ?? 'dialog'}
      accessibilityLabel={p.title}
      accessibilityDescription={p.description}
      // 模态层也会收到别的窗口聚焦时按的 Esc
      closeOnEscape={windowFocused()}
      onOpenChange={(e) => (e.reason === 'cancel' ? escape() : close('backdrop'))}
      class="absolute inset-0 px-4 items-center justify-center"
    >
      {/* 遮罩只接指针：有 onPress 的视图默认是 Tab 停靠点，铺满窗口又在卡片后面，焦点落上去什么都看不见 */}
      <View testID={p.testID ? `${p.testID}-backdrop` : undefined} focusable={false} class={`absolute inset-0 ${TOUCH ? 'bg-scrim' : 'bg-overlay'}`} style={scrim.style} onPress={scrimPress(() => close('backdrop'))} />
      <View
        testID={p.testID}
        ref={(node: ViewRef) => {
          surface = node
          props.cardRef(node)
        }}
        // 框里没有输入框（确认型）就聚焦卡片：鼠标打开后焦点留在底下页面，↓ 会去操作侧栏导航（WCAG 2.4.3，2026-11-27 组件交互复评）。
        // 卡片是真实的停靠点，画内描焦点环，不留看不见的停点；读屏先读标题与说明，Tab 进第一个按钮
        focusable
        onFocus={() => entry.surfaceFocused(true)}
        onBlur={() => entry.surfaceFocused(false)}
        onFocusIn={() => {
          entry.arrived()
          keyboard?.entered()
        }}
        onFocusOut={keyboard?.left}
        // 确认型的焦点落在卡片上，要有名字可念
        role="group"
        accessibilityLabel={p.title}
        accessibilityHint={p.description}
        class={`max-h-[85%] max-w-full ${TOUCH ? 'pt-5 pb-4 gap-4' : 'pt-5 pb-5 gap-4'} ${TOUCH ? OVERLAY_CLASS.replace('rounded-xl', 'rounded-4xl') : OVERLAY_CLASS}`}
        classList={{ [FOCUS_OUTLINE_INSET]: entry.surfaceRing() }}
        // 手机上的简短确认（alert）照 iOS 26 是玻璃；表单类对话框要长时间读写，仍是不透明面
        style={{ ...(alert() ? glassControlStyle() : overlayStyle()), width: width(), ...card.style, ...leavingPointer(props.leave) }}
      >
        <If
          when={present(header())}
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
          <View class={PX}>{header() as JSX.Element}</View>
        </If>
        {/* 正文给空（条件内容不成立时传 null）就不画正文区，标题与按钮行之间不留空 */}
        <If when={present(body())}>
          <If when={p.bodyScroll === false} else={
            // 给滚动区内贴边控件的焦点环留出 4pt，上下外边距抵消额外的留白。
            <ScrollArea fade class="min-h-0 shrink -my-1">
              <View class={`${PX} py-1 gap-3`}>{body() as JSX.Element}</View>
            </ScrollArea>
          }>
            <View class={`${PX} min-h-0 shrink gap-3`}>{body() as JSX.Element}</View>
          </If>
        </If>
        <If when={TOUCH && present(footer())}>
          {/* 手机按钮行：整宽竖排、主操作在上（footer 按「取消、确认」的顺序写，倒排后确认在上）；原因提示在按钮上方 */}
          <View class={`${PX} pt-1 gap-2`}>
            <If when={p.footerHint}>
              {(hint) => <Text testID={p.testID ? `${p.testID}-hint` : undefined} class={`${TEXT_SIZE.small} text-muted-foreground`} classList={{ 'text-center': alert() }}>{hint()}</Text>}
            </If>
            <View class="flex-col-reverse items-stretch gap-2">{footer() as JSX.Element}</View>
          </View>
        </If>
        <If when={!TOUCH && present(footer())}>
          <View class={`${PX} pt-1 flex-row items-center justify-end gap-2`}>
            <If when={p.footerHint}>
              {(hint) => (
                <Text testID={p.testID ? `${p.testID}-hint` : undefined} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}
                  tooltip={fullHint.tip()} onTextLayout={fullHint.onTextLayout}>
                  {hint()}
                </Text>
              )}
            </If>
            {footer() as JSX.Element}
          </View>
        </If>
      </View>
      <OverlayWindowContext.Provider value={props.layer}><PopupHosts inDialog /></OverlayWindowContext.Provider>
      <ToastLayer open={!props.leave?.leaving()} returnFocus={() => surface} />
    </ModalLayer>
  )
}

/**
 * 对话框：居中卡片（overlay 面：不透明、最远一档投影）+ 遮罩；标题、说明、可滚动正文、底部按钮行。
 * 打开时焦点进第一个输入框，没有输入框就停在卡片上（confirmDialog 的危险确认停在「取消」上）；Tab 只在里面转，关闭后还给触发它的控件。
 * 进 popIn 200 / 退 popOut 150，遮罩同时长（tokens.md §7）。Esc 与点遮罩经 `onClose(reason)` 报给调用方，`dismissible` 为 false 时不关。
 * 基于 `nsh/base` 的 `Dialog`（平台模态层：焦点限制在卡片里、关闭后归还），弹层铺满窗口，遮罩与卡片自己画。
 * 只要「确认 / 取消」时不用自己挂 Dialog：`confirmDialog(options)` 返回 Promise<boolean>，桌面是应用内确认框，手机退回系统确认框。
 */
export function Dialog(props: DialogProps) {
  // Presence 需要一个「开着时的值」；关闭期间保留最后一次的 props，退场动画播完才卸载
  const shown = signal(props.open)
  effect(() => shown.set(props.open))
  return <Presence when={shown() || undefined}>{(_, leave) => <Card p={props} leave={leave} />}</Presence>
}
