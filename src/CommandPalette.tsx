import { Overlay, Text, View, cleanup, computed, createMotion, effect, keymap, reduceMotion, signal, untracked, windowSize, safeArea } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { fullText } from './fullText'
import { Command } from 'nsh/base'
import type { CommandEntry, CommandGroup, CommandRef } from 'nsh/base'
import { menuItemHeight, themedRadius } from './controlMetrics'
import { Icon } from './Icon'
import { Kbd } from './Kbd'
import { MENU_CURRENT_ROW, MENU_CURRENT_TEXT } from './menuRow'
import { TRANSITION } from './motionTokens'
import { FLOAT_CLASS, OVERLAY_CLASS, floatStyle, overlayStyle } from './surface'
import { SurfaceToneContext } from './cardSurface'
import { FOCUS_OUTLINE, MOTION, POINTER, playOn } from './motion'
import { uiText } from '../text'
import { holdPopup } from './menu'
import { useOverlayWindow } from './overlayWindow'
import { focusedField } from './focusMemory'
import { holdPresses, scrimPress } from './leaveGuard'
import type { Focusable } from './focusMemory'
import { TEXT_SIZE, TOUCH } from './textSize'
import { usePressBlock } from './pressArea'

/** 命令面板的一行 */
export type CommandPaletteItem = {
  /** 唯一，只用来识别，不显示 */
  id: string
  /** 行里的字，搜索词命中的一段加粗 */
  label: string
  /** 组标题。相邻、同名的几项归在一个标题下 */
  group?: string
  /** 标签以外也能搜到它的词：英文名、同义词 */
  keywords?: readonly string[]
  /** 行尾显示的快捷键，按 keymap 的写法（`"mod+shift+p"`），显示成 `⇧⌘P`；只显示，绑定由应用自己做 */
  shortcut?: string
  /** 暂时不能执行：整行变淡，方向键跳过，点了没反应 */
  disabled?: boolean
}

export type CommandPaletteProps<T extends CommandPaletteItem> = {
  /** 开着吗（受控）：面板随组件挂上后常驻、平时隐藏，开关只切换可见性 */
  open: boolean
  /** 搜索词（受控）；不给时面板自己管，每次打开都是空的 */
  query?: string
  /** 输入或 Esc 清空搜索词时回调；受控时在这里改 `query` */
  onQueryChange?: (query: string) => void
  /** 全部可选项，按显示顺序；面板按标签与 keywords 过滤（不分大小写），没有命中的组整组不显示 */
  items: readonly T[]
  /** false：按调用方给的顺序展示全部结果，不再按搜索词过滤 */
  shouldFilter?: boolean
  /** 正在等结果：搜索框末尾转圈，上一次的结果留着；还没有结果时，列表的位置写「加载中…」 */
  loading?: boolean
  /** 自定义行内容；返回 null 时仍用默认的标签、快捷键 */
  renderItem?: (item: T) => JSX.Element | null
  /** 高亮项的预览。调用 select 与选中该行执行相同的动作，返回 null 时不占用预览面。 */
  renderPreview?: (item: T, select: () => void) => JSX.Element | null
  /** 执行前决定最终选项；返回 null 保持打开。换词、另选或关闭会作废先前的等待 */
  resolveSelection?: (item: T) => T | null | Promise<T | null>
  /**
   * 选了一项（回车、点按）：回传 `items` 里的那一项本身（应用可以在项上带执行函数）。
   * 面板在当拍取出这一项，再收起（`onClose`）、焦点归位，最后回调：命令自己挪焦点不会被抢回去，应用也不必在面板卸载后再查条目
   */
  onSelect: (item: T) => void
  /** 要关：Esc（搜索词为空时；有词时 Esc 先清空）、点面板外、选完 */
  onClose: () => void
  /** 收起后把键盘焦点交给谁，一般是打开它的按钮。不给时只有一种接得回来：打开前正在库的输入框里打字，就还给那个输入框 */
  returnFocus?: () => ViewRef | undefined
  /** 搜索框的占位 */
  placeholder?: string
  /** 读屏对面板（也是对搜索框）的称呼 */
  accessibilityLabel?: string
  /** 没有命中时的一句话，默认「没有匹配的结果」 */
  emptyText?: string
  /** 宽度（pt），默认 620 */
  width?: number
  /** 面板的 testID（`app.type` 打字落到面板里的搜索框） */
  testID?: string
}

/** 列表最高多少，与估高用的尺寸：行 40、组标题桌面 30（pt-2 + caption 行高 16 + pb-1.5）、列表上下留白 8 */
const LIST_MAX_H = 420
const rowHeight = () => TOUCH ? Math.max(40, menuItemHeight() - 4) : menuItemHeight() + 8
const GROUP_H = TOUCH ? 28 : 30
const LIST_PAD = 16
const DEFAULT_WIDTH = 620
/** 行区内缩：列表左右各 8（p-2），行内边距左右各 10（px-2.5）。行里的字离面板边 18，搜索行和底栏的左右内边距（px-4.5）与它对齐 */
const ROW_INSET = 8
/** 覆盖式滚动条的让位（同 Combobox） */
const SCROLLBAR_GUTTER = 10
const PREVIEW_WIDTH = 360
const PREVIEW_GAP = 12

/**
 * 最后一行下面的留白。方向键走到最后一行时，NSH 只滚到行的下沿贴着列表的下沿，留白还藏在下面，行就压着底栏；
 * 这一小块从行的下沿往下占满留白，走到时再把它滚出来。指针指过来的不滚，免得行在指针底下跳
 */
function TailSpace(props: { lit: () => boolean; pointed: () => boolean }) {
  let space: ViewRef | undefined
  effect(() => {
    if (!props.lit()) return
    // 等 NSH 自己那一下滚动先落定
    const frame = requestAnimationFrame(() => {
      if (!props.pointed()) space?.reveal({ vertical: 'nearest', animated: false })
    })
    return () => cancelAnimationFrame(frame)
  })
  return <View ref={space} class="absolute left-0 w-px" style={{ bottom: -LIST_PAD / 2, height: LIST_PAD / 2, pointerEvents: 'none' }} />
}

/** 行标签：搜索词第一次出现的那一段加粗、用正文色，其余不变 */
function MatchedLabel(props: { label: string; query: string }) {
  const at = () => (props.query ? props.label.toLocaleLowerCase().indexOf(props.query) : -1)
  const full = fullText(() => props.label)
  return (
    <Text tooltip={full.tip()} onTextLayout={full.onTextLayout} class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} text-popover-foreground ${MENU_CURRENT_TEXT}`}>
      <If when={at() >= 0} else={props.label}>
        {props.label.slice(0, at())}
        <Text class="font-semibold text-foreground">{props.label.slice(at(), at() + props.query.length)}</Text>
        {props.label.slice(at() + props.query.length)}
      </If>
    </Text>
  )
}

/**
 * 命令面板常驻一层（120fps 门槛，FINDINGS 128）：第一次打开后不再卸载，平时隐藏但保持排版（visibility，同 Activity 的保活），
 * 打开只改可见性、播动效，不再新建原生视图。不用 NSH 的 Dialog：它关闭时卸掉内容、每次打开都在主线程重建全部原生视图，
 * 照官方「A palette in a dialog」原样写的最小面板每次打开 22–34ms（2026-12-02 对比），用户看到「出现的时候就很卡」。
 * 外层是 NSH 的 Overlay（窗口根视图上的原生视图，不受父容器尺寸与裁切影响，留在树里原生视图就一直在），铺满窗口。
 * 模态行为自己补：遮罩接住指针、点它关闭；Esc 由 Command 先清空、为空时关；开着时 Tab 留在搜索框；
 * 关闭把焦点交给 returnFocus（NSH 取不到「打开前焦点在哪」，不给就留在窗口上）
 */
function Panel<T extends CommandPaletteItem>(outer: { p: CommandPaletteProps<T> }) {
  const props = outer.p
  const window = useOverlayWindow()
  let selection = 0
  let release: (() => void) | null = null
  let unbindTab: (() => void) | null = null
  /** 打开那一刻有焦点的输入框：调用方没给 returnFocus（如 ⌘K 打开）时，关闭后把焦点还给它 */
  let returnTo: Focusable | null = null
  let focusFrame = 0
  let command: CommandRef | undefined
  // 开着时被卸载（调用方按开关挂载、关时整块拿掉）：同样撤销浮层登记、把焦点交回去，不让焦点留在已拆掉的面板里
  cleanup(() => {
    selection++
    const wasOpen = release !== null
    release?.()
    release = null
    unbindTab?.()
    unbindTab = null
    cancelAnimationFrame(focusFrame)
    if (wasOpen) (props.returnFocus?.() ?? returnTo)?.focus()
  })
  const close = () => {
    // 收起的途中又按 Esc、又点遮罩：一次收起只叫一次 onClose
    if (untracked(leaving)) return
    selection++
    props.onClose()
  }
  /** 点遮罩。面板常驻，每次打开换一个新的 */
  let pressScrim = scrimPress(close)
  // 不受控时自己记搜索词（估算列表高要用）：面板常驻，每次打开清空
  const typed = signal('')
  // 受控搜索词也可能由调用方改动（包括先改走又改回）。
  effect(() => {
    void props.query
    selection++
  })
  const query = () => (props.query ?? typed()).trim().toLocaleLowerCase()
  const byId = computed(() => new Map(props.items.map((item) => [item.id, item])))
  const highlighted = signal<string | null>(null)
  /** 当前行是不是指针指过去的：指针刚在面板里动过 */
  let movedAt = -Infinity
  const pointed = () => performance.now() - movedAt < 100
  const preview = computed(() => {
    const id = highlighted()
    const item = id == null ? undefined : byId().get(id)
    return item && props.renderPreview ? props.renderPreview(item, () => {
      if (highlighted() === item.id) void select(item.id)
    }) : null
  })
  const width = () => TOUCH ? Math.min(props.width ?? DEFAULT_WIDTH, Math.max(0, windowSize().width - 32)) : Math.min(props.width ?? DEFAULT_WIDTH, Math.max(0, windowSize().width - 24))
  // 详情在右边时给它留出窗口内的空间；窄到排不下两栏时改排在面板下方。
  const sideBySide = () => windowSize().width >= width() + PREVIEW_GAP + PREVIEW_WIDTH + 2 * PREVIEW_GAP
  // 右边真出现过详情才左移让位，之前面板在窗口正中（2026-12-15 用户：只有跳页、命令时面板偏左）。
  // 出现过一次就保持到关闭：上下切换有、没有详情的行时面板不左右跳；下次打开重新居中
  const previewed = signal(false)
  effect(() => {
    if (preview() && !untracked(previewed)) previewed.set(true)
  })
  const shift = () => props.renderPreview && previewed() && sideBySide() ? Math.max(0, PREVIEW_WIDTH + 2 * PREVIEW_GAP - (windowSize().width - width()) / 2) : 0
  const matches = (item: T) => {
    const q = query()
    return !q || item.label.toLocaleLowerCase().includes(q) || (item.keywords ?? []).some((word) => word.toLocaleLowerCase().includes(q))
  }
  // 当前显示的项（按 Command 的过滤规则：标签或关键词含搜索词、不分大小写）：底栏的结果数与估高都用它
  const shown = computed(() => (props.shouldFilter === false ? props.items : props.items.filter(matches)))
  // 列表会出滚动条吗：估算内容高，超过列表限高就是会滚
  /** 列表内容的估高（全部显示项都挂上时） */
  const contentHeight = () => {
    const list = shown()
    const groups = list.filter((item, i) => i === 0 || item.group !== list[i - 1].group).filter((item) => item.group).length
    return LIST_PAD + list.length * rowHeight() + groups * GROUP_H
  }
  /** 面板离窗口顶多远：12%，至少 16 */
  const top = () => TOUCH ? safeArea().top + 16 : Math.max(16, Math.round(windowSize().height * 0.12))
  /** 列表最高多少。窗口矮时跟着收：搜索行、底栏和最后一行都留在窗口里，离底 16 */
  const listMax = () => Math.min(LIST_MAX_H, Math.max(2 * rowHeight(), windowSize().height - top() - (TOUCH ? 48 + 4 + safeArea().bottom : 52 + 40) - 2 - 16))
  const overflow = () => contentHeight() > listMax()
  /** 会滚时底边停在一行的正中，露出半行字，看得出下面还有；停在两行之间或切着组标题都不像还能滚（组件标准 6.11） */
  const listHeight = () => {
    const max = listMax()
    if (!overflow()) return max
    const list = shown()
    let y = LIST_PAD / 2
    let cut = max
    for (let i = 0; i < list.length; i++) {
      if (list[i].group && (i === 0 || list[i].group !== list[i - 1].group)) y += GROUP_H
      const middle = y + rowHeight() / 2
      if (middle > max) break
      cut = middle
      y += rowHeight()
    }
    return cut
  }
  // 行内容定宽（FINDINGS 79）：面板宽 − 两侧描边 1×2 − 行区内缩 8×2 − 行内边距 10×2，右端和搜索行、底栏对齐；
  // 会滚时再给覆盖式滚动条让 10（同 Combobox），快捷键不被压住
  const rowWidth = () => width() - 2 - ROW_INSET * 2 - 20 - (props.renderItem || overflow() ? SCROLLBAR_GUTTER : 0)
  // 焦点在搜索框里时 Esc 先归输入框（清空搜索词），搜索词为空时 Command 报 onCancel；模态层的取消兜住其余情况
  const select = async (id: string) => {
    const seq = ++selection
    const item = byId().get(id)
    if (!item || item.disabled) return
    const result = props.resolveSelection ? props.resolveSelection(item) : item
    const resolved = result instanceof Promise ? await result : result
    if (!resolved || seq !== selection || !props.open) return
    const chosen = byId().get(resolved.id)
    if (!chosen || chosen.disabled) return
    close()
    props.onSelect(chosen)
  }
  // 出现与收起：0.98 → 1、上移 6 淡入 200ms 软落定；退场 150ms 缩到 0.98 淡出，播完再隐藏（visible）
  const visible = signal(false)
  const leaving = signal(false)
  // 交给 Command 的项只在面板真正显示时更新，隐藏期间冻结在上次显示时那一份：Command 的列表是虚拟化的（只建可视区的行），
  // 隐藏期间项变了（关闭时各来源复位、打开时重算），它不重排可视区的行，再显示时行的字与底色错位、只画出头两行（2026-12-02 用户本地 30 项时出现四次）
  const live = signal(false)
  const toEntries = (items: readonly T[]) => items.map(({ id, label, group, keywords, shortcut, disabled }) => ({ id, label, group, keywords: [...(keywords ?? [])], shortcut, disabled }))
  const listItems = signal(toEntries(untracked(() => props.items)))
  effect(() => {
    if (!live()) return
    const next = toEntries(props.items)
    untracked(() => listItems.set(next))
  })
  const card = createMotion({ initial: { opacity: 0, scale: 0.98, translateY: -6 } })
  const veil = createMotion({ initial: { opacity: 0 } })
  // 焦点一关就还回去了：连按两下回车，第二下不能落进原来的输入框，把草稿发出去
  effect(() => {
    if (leaving()) return untracked(holdPresses)
  })
  // 每次打开：登记浮层、清空搜索词、焦点交给搜索框、当前行回到第一项、开着时 Tab 留在搜索框，播进场；
  // 关：撤销登记与 Tab、把焦点交给 returnFocus，播完退场再隐藏
  effect(() => {
    const open = props.open
    untracked(() => {
      selection++
      if (open) {
        pressScrim = scrimPress(close)
        returnTo = focusedField(window)
        release?.()
        release = holdPopup(window)
        unbindTab?.()
        const keep = () => command?.focus()
        // 焦点一直在搜索框里，默认的绑法正在打字时不接：不写 always 的话 Tab 会走到背后的页面，再按回车就按到那里的按钮（组件标准 3.23）
        unbindTab = keymap.bind({ tab: keep, 'shift+tab': keep }, { when: 'always' })
        typed.set('')
        previewed.set(false)
        // 退到一半又打开，从退到的样子接着进，不回到起点
        const resuming = leaving()
        leaving.set(false)
        visible.set(true)
        // 焦点与最新的项都等面板真的可见再给：同一拍里还是 visibility hidden，原生端不把焦点交给看不见的输入框（2026-12-02 真窗口：⌘K 后按键都进不来），
        // 隐藏时改项也不重排虚拟列表；显示后的下一帧交项、聚焦，再下一帧把当前行放回第一项
        cancelAnimationFrame(focusFrame)
        focusFrame = requestAnimationFrame(() => {
          if (!props.open) return
          live.set(true)
          command?.focus()
          focusFrame = requestAnimationFrame(() => {
            const first = shown().find((item) => !item.disabled)
            if (props.open && first) command?.highlight(first.id)
          })
        })
        if (!resuming) {
          // 减少动态效果时配方只淡，缩放和位移先放到终点
          card.opacity.set(0)
          card.scale.set(reduceMotion() ? 1 : 0.98)
          card.translateY.set(reduceMotion() ? 0 : -6)
          veil.opacity.set(0)
        }
        playOn(veil, MOTION.fadeIn).catch(() => {})
        playOn(card, MOTION.paletteIn).catch(() => {})
        return
      }
      release?.()
      release = null
      unbindTab?.()
      unbindTab = null
      cancelAnimationFrame(focusFrame)
      live.set(false)
      if (!visible()) return
      ;(props.returnFocus?.() ?? returnTo)?.focus()
      returnTo = null
      leaving.set(true)
      const done = () => {
        if (props.open) return
        visible.set(false)
        leaving.set(false)
      }
      playOn(veil, MOTION.fadeOut).catch(() => {})
      playOn(card, MOTION.popOut).then(done, done)
    })
  })
  return (
    // 铺满窗口的一层（Overlay 不带 anchor 时是窗口的 fixed 盒子）：面板在里面水平居中、离顶 12%（至少 16），不垂直居中。
    // 隐藏时保持排版、不接指针、读屏跳过。Esc 交给 Command（有词先清空、为空时关）：Overlay 的 onCancel 会抢在它前面，所以不接
    <Overlay
      role="dialog"
      accessibilityLabel={props.accessibilityLabel}
      accessibilityElementsHidden={!visible()}
      class="inset-0 px-4 items-center"
      style={{
        paddingTop: top(),
        visibility: visible() ? 'visible' : 'hidden',
        pointerEvents: visible() ? undefined : 'none',
      }}
    >
      {/* 一层很淡的遮罩把面板从页面上托出来（只压暗，不做模糊），点它关闭；不当 Tab 停靠点 */}
      <View class="absolute inset-0 bg-overlay" focusable={false} onPress={(e) => pressScrim(e)} style={veil.style} />
      {/* 收起的途中面板里不接点击，遮罩继续挡着 */}
      <View style={{ width: width(), marginRight: 2 * shift(), pointerEvents: leaving() ? 'none' : undefined }}>
        <View testID={props.testID} class={TOUCH ? `pb-1 ${FLOAT_CLASS}` : `${OVERLAY_CLASS} overflow-hidden`} style={{ ...floatStyle(), ...overlayStyle(), ...card.style }}
          onMouseMove={TOUCH ? undefined : () => { movedAt = performance.now() }}>
          <Command
            // 不用 autoFocus：面板随调用方挂上、平时隐藏，挂上就抢焦点会让页面的键盘失灵；每次打开时（可见后的下一帧）再把焦点给它
            ref={(node: CommandRef) => (command = node)}
            filterable={props.shouldFilter !== false}
            // 第一次搜还没有结果时由空态那一块写「加载中」：NSH 的 loading 会连空态一起收掉，面板先缩成一条再撑开
            loading={props.loading === true && shown().length > 0}
            placeholder={props.placeholder}
            items={listItems()}
            query={props.query ?? typed()}
            onQueryChange={(e) => {
              selection++
              typed.set(e.query)
              props.onQueryChange?.(e.query)
            }}
            onSelect={(e) => select(e.id)}
            onCancel={close}
            onHighlightChange={(e) => highlighted.set(e.highlighted)}
            accessibilityLabel={props.accessibilityLabel}
            searchPrefix={<Icon name="search" size={TOUCH ? 16 : 18} color="muted-foreground" />}
            searchSuffix={<If when={props.loading} else={TOUCH ? undefined : <Kbd>Esc</Kbd>}><Icon name="loader" size={14} color="text-tertiary" /></If>}
            searchBarClass={`flex-row items-center px-4.5 border-b border-border ${TOUCH ? 'gap-2.5 h-12' : 'gap-3 h-13'}`}
            searchClass={`flex-1 ${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.bodyLg} text-popover-foreground placeholder:text-text-tertiary`}
            listClass="py-2"
            listStyle={{ maxHeight: listHeight() }}
            itemStyle={{ minHeight: rowHeight() }}
            itemClass={`flex-row items-center px-2.5 mx-2 rounded-(--r-menu-item) ${MENU_CURRENT_ROW}`}
            groupClass="mx-2 px-2.5 pt-2 pb-1.5"
            separator={false}
            renderGroup={(group: CommandGroup) => <Text class={`${TEXT_SIZE.caption} font-medium text-muted-foreground`}>{group.heading}</Text>}
            renderItem={(entry: CommandEntry) => {
              const item = byId().get(entry.id)
              const last = () => shown().at(-1)?.id === entry.id
              return (
                // 和行一样高：最后一行的留白从它的下沿量起
                <View class="flex-row items-center gap-2" style={{ width: rowWidth(), minHeight: rowHeight() }}>
                  <If when={last() && overflow()}>
                    <TailSpace lit={() => highlighted() === entry.id} pointed={pointed} />
                  </If>
                  {(item && props.renderItem?.(item)) ?? (
                    <>
                      <MatchedLabel label={entry.label} query={query()} />
                      {entry.shortcutLabel ? <Text class={`shrink-0 pl-4 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{entry.shortcutLabel}</Text> : null}
                    </>
                  )}
                </View>
              )
            }}
            empty={
              <View testID={props.testID ? `${props.testID}-empty` : undefined} class="h-16 items-center justify-center">
                <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{props.loading ? uiText('ui.panel_loading.label') : props.emptyText ?? uiText('ui.command.no_results')}</Text>
              </View>
            }
          />
          {/* 底栏：按键提示与结果数；手机上没有键盘提示 */}
          <If when={!TOUCH}>
            <View class="h-10 px-4.5 flex-row items-center gap-4 border-t border-border">
              <View class="flex-row items-center gap-1.5">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd>
                <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.command.move')}</Text>
              </View>
              <View class="flex-row items-center gap-1.5">
                <Kbd>↵</Kbd>
                <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.command.open')}</Text>
              </View>
              <View class="flex-1" />
              <Text testID={props.testID ? `${props.testID}-count` : undefined} accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
                {props.loading && shown().length === 0 ? '' : uiText('ui.command.results', [shown().filter((item) => !item.disabled).length])}
              </Text>
            </View>
          </If>
        </View>
        <If when={preview()}>
          {(el) => (
            <View
              testID={props.testID ? `${props.testID}-detail` : undefined}
              class={FLOAT_CLASS}
              style={{ ...floatStyle(), ...(sideBySide() ? { width: PREVIEW_WIDTH, position: 'absolute' as const, left: width() + PREVIEW_GAP, top: 0 } : { width: width(), marginTop: PREVIEW_GAP }) }}
            >
              {el()}
            </View>
          )}
        </If>
      </View>
    </Overlay>
  )
}

/**
 * 命令面板（⌘K）：模态的搜索框 + 分组命令列表。搜索按标签与 keywords 过滤，行尾显示快捷键，没有命中时说一句话。
 * ↑↓ 移动当前行、回车执行、Esc 先清空再关闭、点外面关闭；开着时 Tab 只在面板里转，关闭后焦点交给 returnFocus；不给时，打开前正在打字的输入框接回来。
 * 命令从哪来、执行什么由应用决定：`items` 只是显示与搜索用的数据，`onSelect` 拿 id 去执行
 */
export function CommandPalette<T extends CommandPaletteItem>(props: CommandPaletteProps<T>) {
  // 随调用方一起挂上、先隐藏，之后只切换可见性（见 Panel）：第一次打开也不用现建几百个视图。
  // 原来第一次打开时才挂，那一帧约 14ms（打包运行时），每次重启、热重载后的第一次都卡一下（2026-12-02 用户：出现的时候还是卡）
  return <SurfaceToneContext.Provider value="popover"><Panel p={props} /></SurfaceToneContext.Provider>
}

export type CommandTriggerProps = {
  /** 框里的字（「全局搜索」），放不下时省略，悬停看全文 */
  label: string
  /** 右侧键帽显示的快捷键，按 keymap 的写法（`"mod+k"`） */
  shortcut?: string
  /** 按下（点按、空格、回车）：打开命令面板 */
  onPress: () => void
  /**
   * 命令面板开着吗：开着时底和按下时一样深，读屏报展开。传 CommandPalette 的 `open`
   * @default false
   */
  expanded?: boolean
  /**
   * 暂时不能搜（还没登录、没有权限）
   * @default false
   */
  disabled?: boolean
  /**
   * 宽度（pt）。窗口窄时自己收窄，最窄 128
   * @default 264
   */
  width?: number
  /**
   * 读屏名，要包含看得见的字，例如「全局搜索，打开命令面板」
   * @default label
   */
  accessibilityLabel?: string
  /** 按钮的标识 */
  testID?: string
  /** 关闭命令面板后焦点要回到这里时，把 ref 交给 CommandPalette 的 returnFocus */
  viewRef?: (node: ViewRef) => void
  /** 只放布局：外边距、伸缩 */
  class?: string
}

/**
 * 长得像搜索框的按钮：顶栏中间的全局搜索入口，按下打开命令面板。
 * 桌面高 28（sm）、两端圆，铺一层半透明的淡底，没有描边。窗口底、页面底上都看得出，
 * 悬停和按下在这层底上再叠一层窗口材质的底色；左边放大镜 14，右端是快捷键键帽。
 * 外圈有 1pt 透明边占位，桌面上字和搜索框里的字从同一处开始
 */
export function CommandTrigger(props: CommandTriggerProps) {
  const block = usePressBlock(() => props.disabled === true)
  const full = fullText(() => props.label)
  const shape = TOUCH ? '' : 'rounded-(--r-pill)'
  const radius = () => (TOUCH ? { borderRadius: themedRadius(14, 'md') } : undefined)
  return (
    <View
      role="button"
      testID={props.testID}
      ref={(node: ViewRef) => {
        block(node)
        props.viewRef?.(node)
      }}
      accessibilityLabel={props.accessibilityLabel ?? props.label}
      accessibilityState={{ expanded: props.expanded === true }}
      disabled={props.disabled}
      tooltip={full.tip()}
      onPress={() => props.onPress()}
      class={`group ${TOUCH ? 'h-(--control-h-md) px-(--field-px-md)' : 'h-(--control-h-sm) pl-(--control-px-sm) pr-2'} ${shape} max-w-full shrink min-w-32 flex-row items-center gap-2 bg-fill-subtle border border-transparent disabled:opacity-40 ${FOCUS_OUTLINE} ${POINTER} ${props.class ?? ''}`}
      style={{ width: props.width ?? 264, ...radius() }}
    >
      <View
        class={`absolute -inset-px ${shape} ${TRANSITION.color}`}
        classList={{
          'group-hover:bg-chrome-hover group-active:bg-chrome-press': !props.expanded && !props.disabled,
          'bg-chrome-press': props.expanded === true,
        }}
        style={{ pointerEvents: 'none', ...radius() }}
      />
      <Icon name="search" size={TOUCH ? 16 : 14} color="text-secondary" />
      {/* 落在窗口材质上：muted-foreground 只有 4.14:1，用 text-secondary */}
      <Text class={`flex-1 min-w-0 truncate ${TOUCH ? TEXT_SIZE.body : TEXT_SIZE.small} text-text-secondary`} onTextLayout={full.onTextLayout}>{props.label}</Text>
      <If when={TOUCH ? undefined : props.shortcut}>{(keys) => <Kbd surface="chrome">{keymap.label(keys())}</Kbd>}</If>
    </View>
  )
}
