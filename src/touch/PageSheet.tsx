import { Text, View, effect, platform, safeArea, signal, untracked, windowSize } from 'nsh'
import type { Accessor, JSX } from 'nsh'
import { Dialog, NavPage, NavStack, Sheet, createNavStack } from 'nsh/base'
import type { NavPageProps, SheetDetent } from 'nsh/base'
import { TouchAction, TouchNavigationBar } from './Navigation'
import type { TouchNavigationAction } from './Navigation'
import { EdgeSlotContext } from '../edgeSlot'
import { FOCUS_OUTLINE } from '../motion'
import { PaneStack } from '../PaneStack'
import { uiText } from '../../text'
import { hairline } from './list'
import { TouchSheetSurface } from './sheetSurface'
import { SurfaceToneContext, surfaceOfClass } from '../cardSurface'
import { PressAreaContext } from '../pressArea'
import { FieldDetails } from '../Field'

type HeaderItem = NonNullable<NonNullable<NavPageProps['ios']>['headerRightItems']>[number]

/** iOS 用系统弹层（UISheetPresentationController）和系统导航栏；其他触控端用自绘面板 */
const NATIVE = platform.os === 'ios'

/** 弹层里推入的一页：左上是返回，标题居中，右上可放一个操作 */
export type TouchSheetPage = {
  /** 页的身份：同一 key 的页保留状态，推入两次要用两个 key */
  key: string
  /** 顶栏中间的标题，读屏进这一页时念它 */
  title: string
  /** 画这一页的内容；滚动和内边距由它自己排 */
  render: () => JSX.Element
  /** 顶栏右上的操作（「完成」「编辑」），写法同根页的 right */
  right?: TouchNavigationAction
  /** 这一页内容区的底色，默认同弹层的 surfaceClass。iOS 的系统顶栏跟内容同底；自绘面板的顶栏留在弹层底色上，和抓手一截连成一片 */
  surfaceClass?: string
  /** 测试用的标识，挂在这一页上 */
  testID?: string
}

export type TouchPageSheetProps = {
  /** 弹层开着没有，由调用方保管 */
  open: boolean
  /** 用户往下滑、点遮罩或按返回键时调用，收到新的开合状态。顶栏的取消、完成要在各自的 `onPress` 里关 */
  onOpenChange: (open: boolean) => void
  /** 根页顶栏标题，也是弹层的读屏名称 */
  title: string
  /** 根页左上操作。iOS 画成系统的关闭钮（玻璃圆钮 ✕），读屏名称是 label */
  left?: TouchNavigationAction
  /** 根页右上操作。primary 在 iOS 画成系统的完成钮（主题色 ✓），否则是文字钮 */
  right?: TouchNavigationAction
  /** 根页不要顶栏（根页自己画标题区，如客户资料的身份区与分段）；推入页照常有顶栏 */
  rootHeader?: boolean
  /** 压在根页上的推入页，从下到上，要配合 detents（按内容定高的弹层不推页）。用户返回（左上返回、右滑）时调 onPop，由调用方去掉最上面一页 */
  pages?: readonly TouchSheetPage[]
  /** 用户从推入页返回时调用，退几层调几次，每次去掉 `pages` 里最上面一页。不给就回不去：左上不出返回钮，右滑和返回键也不退页、不关弹层 */
  onPop?: () => void
  /** 推入页左上返回钮的读屏名称与 testID（iOS 是系统返回钮，用系统的名称）。不给或留空时读「返回」 */
  back?: { label: string; testID?: string }
  /** 停靠档位；省略时按内容定高 */
  detents?: SheetDetent[]
  /** 现在停在哪一档，由调用方保管；按内容定高时不用给 */
  detent?: SheetDetent
  /** 用户拖到另一档时调用 */
  onDetentChange?: (detent: SheetDetent) => void
  /**
   * 内容是页面式的圆角分组（iOS inset grouped，如客户资料）：组件库的列表、搜索框、输入框按页面画，不平铺在弹层材质上。
   * 默认 false：选择面板、表单弹层里的列表与输入框平铺在弹层材质上（同 TouchSheet）
   */
  insetGroups?: boolean
  /** 内容区与顶栏的底色（两端一致），默认 bg-card */
  surfaceClass?: string
  /** false 时下滑、点遮罩、返回键都不关弹层（如提交进行中），默认 true */
  dismissible?: boolean
  /** 盖在所有页之上的层（提示条、图片查看器） */
  overlay?: JSX.Element
  /** 测试用的标识，挂在弹层内容上 */
  testID?: string
  /** 根页内容。没给 `detents` 时弹层跟着它的高走 */
  children?: JSX.Element
}

/**
 * 带顶栏的底部弹层（iOS 表单弹层惯例：左取消、中标题、右确认），可在弹层里推入下一页。
 * iOS 是系统弹层：抓手、圆角、下滑关闭、停靠档位与键盘避让由系统处理，顶栏是系统导航栏，推入页有系统转场、返回钮与右滑返回；
 * 其他触控端是组件库自绘的面板、TouchNavigationBar 与 PaneStack。
 */
export function TouchPageSheet(props: TouchPageSheetProps) {
  if (NATIVE) return NativePageSheet(props)
  return DrawnPageSheet(props)
}

function headerItem(action: TouchNavigationAction, side: 'left' | 'right'): HeaderItem {
  const key = action.testID ?? side
  const onPress = () => action.onPress()
  if (side === 'left') return { key, label: action.label, disabled: action.disabled, onPress, systemItem: 'close' }
  if (action.primary) return { key, label: action.label, disabled: action.disabled, onPress, systemItem: 'done' }
  return { key, label: action.label, disabled: action.disabled, onPress }
}

/**
 * 顶栏按钮在其他平台与测试里的替身：iOS 画系统按钮（headerLeftItems / headerRightItems），
 * headless 测试与没有系统按钮的平台经 testID 找到这里的视图
 */
function HeaderStandIn(props: { action: TouchNavigationAction }) {
  return (
    <TouchAction testID={props.action.testID} accessibilityLabel={props.action.label} disabled={props.action.disabled} onPress={() => props.action.onPress()}>
      <Text class="text-m-body text-foreground">{props.action.label}</Text>
    </TouchAction>
  )
}

/**
 * 按内容定高时，系统弹层的档位 = 内容高 + 系统顶栏（含抓手）。档位只跟内容走、不按实测回推：
 * 系统在键盘弹出等时机会临时改内容区高，回推会和档位来回拉扯
 */
const NATIVE_HEADER_H = 56
/** 没有顶栏的根页，系统弹层只留抓手那一截 */
const NATIVE_GRABBER_H = 20

const ROOT = '\u0000root'

function NativePageSheet(props: TouchPageSheetProps) {
  const stack = createNavStack<string>([ROOT])
  const contentHeight = signal(0)
  const fit = () => !props.detents
  const rootHeader = () => props.rootHeader !== false
  const fitDetent = (): SheetDetent => ({ height: Math.max(120, contentHeight() + (rootHeader() ? NATIVE_HEADER_H : NATIVE_GRABBER_H)) })
  const pages = () => props.pages ?? []
  // 调用方的页 → 系统导航栈；同 key 的页保留，不重建
  effect(() => {
    const routes = [ROOT, ...pages().map((page) => page.key)]
    const current = untracked(stack.routes)
    if (routes.length === current.length && routes.every((key, i) => key === current[i])) return
    stack.setRoutes(routes)
  })
  const pageOf = (key: string) => untracked(pages).find((page) => page.key === key)
  return (
    <Dialog
      testID={props.testID}
      open={props.open}
      class="flex-1"
      presentation="pageSheet"
      grabber
      // 系统返回只有在根页才关整层，和下面的 Android 一样（组件标准 3.21）
      closeOnEscape={pages().length === 0 && props.dismissible !== false}
      closeOnSwipe={props.dismissible !== false}
      closeOnBackdropPress={props.dismissible !== false}
      detents={fit() ? [fitDetent()] : props.detents}
      detent={fit() ? fitDetent() : props.detent}
      onDetentChange={(e) => props.onDetentChange?.(e.detent)}
      accessibilityLabel={props.title}
      onOpenChange={(e) => props.onOpenChange(e.open)}
    >
      <EdgeSlotContext.Provider value={undefined}><PressAreaContext.Provider value={undefined}><FieldDetails.Provider value={undefined}>
        <TouchSheetSurface.Provider value={props.insetGroups !== true}>
          <View class="flex-1">
            <NavStack
              state={stack}
              class="flex-1"
              onChange={(e) => {
                // 用户返回（系统返回钮、右滑）：栈比调用方的页少几层就报几次
                for (let n = pages().length + 1 - e.routes.length; n > 0; n--) props.onPop?.()
              }}
            >
              {(key) => (key === ROOT ? <NativeRoot sheet={props} fit={fit()} onContentHeight={(h) => contentHeight.set(h)} /> : <NativePage sheet={props} page={pageOf(key)} />)}
            </NavStack>
            {props.overlay}
          </View>
        </TouchSheetSurface.Provider>
      </FieldDetails.Provider></PressAreaContext.Provider></EdgeSlotContext.Provider>
    </Dialog>
  )
}

function NativeRoot(props: { sheet: TouchPageSheetProps; fit: boolean; onContentHeight: (height: number) => void }) {
  const sheet = props.sheet
  const surface = () => sheet.surfaceClass ?? 'bg-card'
  return (
    <NavPage
      title={sheet.title}
      headerVisible={sheet.rootHeader !== false}
      // iOS 26 的弹层顶栏与内容同底、不画分隔线
      headerShadowVisible={false}
      headerClass={`tint-primary ${surface()}`}
      ios={{
        headerLeftItems: sheet.left ? [headerItem(sheet.left, 'left')] : [],
        headerRightItems: sheet.right ? [headerItem(sheet.right, 'right')] : [],
      }}
      headerLeft={sheet.left ? <HeaderStandIn action={sheet.left} /> : undefined}
      headerRight={sheet.right ? <HeaderStandIn action={sheet.right} /> : undefined}
    >
      {/* 没有顶栏时内容从弹层上沿开始，让出系统抓手那一截 */}
      <View class={`flex-1 ${surface()}`} style={sheet.rootHeader === false ? { paddingTop: NATIVE_GRABBER_H } : undefined}>
        {/* 按内容定高时底部让出 Home 指示条与屏幕圆角，再留 8 */}
        <View
          class={props.fit ? 'shrink-0' : 'flex-1'}
          style={props.fit ? { paddingBottom: safeArea().bottom + 8 } : undefined}
          onLayout={(e) => {
            if (props.fit && e.bounds.size.height > 0) props.onContentHeight(e.bounds.size.height)
          }}
        >
          <SurfaceToneContext.Provider value={surfaceOfClass(surface())}>{sheet.children}</SurfaceToneContext.Provider>
        </View>
      </View>
    </NavPage>
  )
}

function NativePage(props: { sheet: TouchPageSheetProps; page: TouchSheetPage | undefined }) {
  const page = props.page
  if (!page) return <View />
  const surface = page.surfaceClass ?? props.sheet.surfaceClass ?? 'bg-card'
  return (
    <NavPage
      testID={page.testID}
      title={page.title}
      headerShadowVisible={false}
      headerClass={`tint-primary ${surface}`}
      // 没给 onPop：退了页调用方也不知道，返回钮、右滑和返回键都关掉
      headerBackVisible={props.sheet.onPop !== undefined}
      popOnBack={props.sheet.onPop !== undefined}
      ios={{ headerRightItems: page.right ? [headerItem(page.right, 'right')] : [] }}
      headerRight={page.right ? <HeaderStandIn action={page.right} /> : undefined}
    >
      <View class={`flex-1 ${surface}`}>
        <SurfaceToneContext.Provider value={surfaceOfClass(surface)}>{page.render()}</SurfaceToneContext.Provider>
      </View>
    </NavPage>
  )
}

/** 自绘抓手区的高（抓手 4 + 上 8 下 4 + 余量） */
const DRAWN_GRABBER_H = 20

/** 档位的可见高：NSH Sheet 的算法，屏高减顶部安全区为满档 */
function detentHeight(detent: SheetDetent): number {
  const full = windowSize().height - safeArea().top
  if (detent === 'large') return full
  if (detent === 'medium') return full * 0.5
  if ('fraction' in detent) return full * detent.fraction
  return detent.height
}

function DrawnPageSheet(props: TouchPageSheetProps) {
  const contentHeight = signal(0)
  const pages = () => props.pages ?? []
  // FINDINGS 98：多档时面板按最大档排版、小档只是下沉，停在小档时内容让出被遮住的那段，滚动视口底边才对齐屏幕底边
  const hiddenBelow = () => {
    if (!props.detents || !props.detent || contentHeight() === 0) return 0
    return Math.max(0, contentHeight() + DRAWN_GRABBER_H - detentHeight(props.detent))
  }
  return (
    // 宿主节点绝对定位、不占位（同 TouchSheetFrame，edgeSlot.ts）
    <View class="absolute">
      <Sheet
        open={props.open}
        // 收起的途中又点遮罩、又往下滑：一次收起只叫一次
        onOpenChange={(e) => { if (props.open) props.onOpenChange(e.open) }}
        detents={props.detents}
        detent={props.detent}
        onDetentChange={(e) => props.onDetentChange?.(e.detent)}
        grabber
        grabberClass={`self-center w-9 h-1 mt-2 mb-1 rounded-full bg-control-border ${FOCUS_OUTLINE}`}
        grabberAccessibilityLabel={props.title}
        closeOnSwipe={props.dismissible !== false}
        closeOnBackdropPress={props.dismissible !== false}
        // Android 返回键：有推入页时只退一页，没给 onPop 就留在这一页；只有在根页才关弹层（组件标准 3.21）
        closeOnEscape={pages().length === 0 && props.dismissible !== false}
        onCancel={() => {
          if (pages().length > 0) props.onPop?.()
        }}
        accessibilityLabel={props.title}
        // 抓手一截比圆角矮，内容从圆角中段开始：不裁切时内容的直角会顶出圆角
        popupClass={`rounded-t-4xl overflow-hidden ${props.surfaceClass ?? 'bg-card'}`}
        // 开始收起以后里面不再接点按，遮罩继续挡着（组件标准 3.18）
        popupStyle={{ borderCurve: 'continuous', pointerEvents: props.open ? undefined : 'none' }}
        backdropClass="bg-scrim"
      >
        <EdgeSlotContext.Provider value={undefined}><PressAreaContext.Provider value={undefined}><FieldDetails.Provider value={undefined}>
          <TouchSheetSurface.Provider value={props.insetGroups !== true}>
            <View
              testID={props.testID}
              class={props.detents ? 'flex-1' : undefined}
              style={props.detents ? undefined : { paddingBottom: safeArea().bottom + 16 }}
              onLayout={(e) => contentHeight.set(e.bounds.size.height)}
            >
              <View class={props.detents ? 'flex-1' : undefined} style={{ marginBottom: hiddenBelow() }}>
                <DrawnLevel sheet={props} index={0} base={
                  <View class={props.detents ? `flex-1 ${props.surfaceClass ?? 'bg-card'}` : undefined}>
                    <If when={props.rootHeader !== false}>
                      <TouchNavigationBar title={props.title} left={props.left} right={props.right} />
                    </If>
                    <SurfaceToneContext.Provider value={surfaceOfClass(props.surfaceClass ?? 'bg-card')}>{props.children}</SurfaceToneContext.Provider>
                  </View>
                } pages={pages} />
              </View>
              {props.overlay}
            </View>
          </TouchSheetSurface.Provider>
        </FieldDetails.Provider></PressAreaContext.Provider></EdgeSlotContext.Provider>
      </Sheet>
    </View>
  )
}

/**
 * 第 index 层推入页压在 base 上：PaneStack 管推入 / 返回的滑动，每多一层再套一层。
 * PaneStack 的层是绝对定位、不撑高，按内容定高（没有 detents）的弹层不能推入页，直接画 base
 */
function DrawnLevel(props: { sheet: TouchPageSheetProps; index: number; base: JSX.Element; pages: Accessor<readonly TouchSheetPage[]> }) {
  if (!props.sheet.detents) return props.base
  return (
    <PaneStack value={props.pages()[props.index]} base={props.base} surfaceClass={props.sheet.surfaceClass ?? 'bg-card'} class="flex-1">
      {(page: Accessor<TouchSheetPage>) => (
        <DrawnLevel sheet={props.sheet} index={props.index + 1} pages={props.pages} base={<DrawnPage sheet={props.sheet} page={page()} />} />
      )}
    </PaneStack>
  )
}

function DrawnPage(props: { sheet: TouchPageSheetProps; page: TouchSheetPage }) {
  const sheetSurface = () => props.sheet.surfaceClass ?? 'bg-card'
  return (
    <View testID={props.page.testID} class={`flex-1 ${sheetSurface()}`}>
      <View>
        <TouchNavigationBar title={props.page.title} right={props.page.right}
          left={props.sheet.onPop ? { testID: props.sheet.back?.testID, label: props.sheet.back?.label.trim() || uiText('ui.common.back'), back: true, onPress: () => props.sheet.onPop?.() } : undefined} />
        {/* 底线单独画：外层用 border-b 时 iOS 在上沿也多描一道通栏细线（FINDINGS 111） */}
        <View class="absolute bottom-0 left-0 right-0 bg-separator" style={{ height: hairline(), pointerEvents: 'none' }} />
      </View>
      <View class={`flex-1 ${props.page.surfaceClass ?? sheetSurface()}`}>
        <SurfaceToneContext.Provider value={surfaceOfClass(props.page.surfaceClass ?? sheetSurface())}>{props.page.render()}</SurfaceToneContext.Provider>
      </View>
    </View>
  )
}
