import { Text, View, createMotion, effect } from 'nsh'
import type { JSX } from 'nsh'
import { Dialog, FloatSurface, Icon, MOTION, OVERLAY_CLASS, Presence, TEXT_SIZE, overlayStyle } from 'nacre-ui'
import type { Leave } from 'nacre-ui'
import { MENU_HEADING, MenuRowBody, hasMenuMark } from '../../../src/menuRow'
import { present, slot } from '../../../src/slot'

/**
 * 菜单、对话框会开一层铺满窗口，还会接管方向键和焦点，铺在目录里会抢走整个画廊的键盘。
 * 菜单用组件库自己的面、行和动效画在格子里，不开浮层、不绑键。
 * 对话框在文档站录制时一格独占一个窗口，用真的；本地画廊里画同一张卡。
 */
let ownWindow = false
export function useOwnWindow(): void { ownWindow = true }

/** 进场、退场由组件库的动效配方决定，退场播完才卸下 */
function Layer(props: { leave: Leave; enter?: 'fadeIn' | 'popIn'; exit: 'fadeOut' | 'popOut'; class?: string; children?: JSX.Element }) {
  const motion = createMotion(props.enter ? { enter: MOTION[props.enter] } : undefined)
  effect(() => {
    if (props.leave.leaving()) motion.play(MOTION[props.exit]).then(props.leave.done, props.leave.done)
  })
  return <View class={props.class} style={motion.style}>{props.children}</View>
}

export type MenuLine = Parameters<typeof MenuRowBody>[0]['item'] & { type?: 'separator' | 'heading' }
type Rows = { items: readonly MenuLine[]; current?: number }

/** 下拉顶上的搜索行：放大镜和下面的选项字同一条左缘 */
export function TileSearch(props: { query: string; placeholder: string }) {
  return (
    <View class="h-9 px-3 flex-row items-center gap-2 border-b border-border">
      <Icon name="search" size={14} color="muted-foreground" />
      <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body}`} classList={{ 'text-foreground': props.query !== '', 'text-text-tertiary': props.query === '' }}>{props.query || props.placeholder}</Text>
    </View>
  )
}

function MenuRows(props: Rows) {
  const marks = () => props.items.some(hasMenuMark)
  const checks = () => props.items.some((item) => item.checked !== undefined)
  return (
    <View class="flex-1 py-1">
      {/* 按内容认行：选项跟着输入变少时，留下的行原地不动 */}
      <Each of={props.items}>
        {(row, index) => {
          const item = row()
          if (item.type === 'separator') return <View class="h-px my-1 bg-border" />
          if (item.type === 'heading') return <Text class={`${MENU_HEADING} mx-1`}>{item.label}</Text>
          return (
            <View class="mx-1 h-(--menu-item-h) px-2 rounded-(--r-menu-item) flex-row items-center gap-2" classList={{ 'bg-menu-current': props.current === index() }}>
              <MenuRowBody item={item} markSlot={marks()} checkSlot={checks()} expanded={item.submenu ? () => false : undefined} />
            </View>
          )
        }}
      </Each>
    </View>
  )
}

/** 从触发处弹出的一块面，进退场和组件库的浮层一样。内容由各格给 */
export function TilePop(props: { open: boolean; width?: number; class?: string; children?: JSX.Element }) {
  return (
    <Presence when={props.open}>
      {(_, leave) => (
        <Layer leave={leave} exit="fadeOut">
          <FloatSurface variant="solid" class={props.class} style={{ width: props.width }}>{props.children}</FloatSurface>
        </Layer>
      )}
    </Presence>
  )
}

/** 固定在菜单底下的一行，和上面的选项隔一条线，同 GrowMenu 的 footer */
function MenuFooter(props: { children?: JSX.Element }) {
  const content = slot(() => props.children)
  return (
    <If when={present(content())}>
      <View class="h-px bg-border" />
      {content() as JSX.Element}
    </If>
  )
}

export function TileMenu(props: Rows & { open: boolean; width: number; header?: JSX.Element; footer?: JSX.Element }) {
  return (
    <TilePop open={props.open} width={props.width}>
      {props.header}
      <MenuRows items={props.items} current={props.current} />
      <MenuFooter>{props.footer}</MenuFooter>
    </TilePop>
  )
}

export function TileDialog(props: { open: boolean; title: string; description: string; footer: JSX.Element }) {
  const width = 304
  if (ownWindow) return <Dialog open={props.open} onClose={() => {}} role="alertdialog" width={width} title={props.title} description={props.description} footer={props.footer} />
  return (
    <Presence when={props.open}>
      {(_, leave) => (
        <View class="absolute inset-0 items-center justify-center">
          <Layer leave={leave} enter="fadeIn" exit="fadeOut" class="absolute inset-0 bg-overlay" />
          <Layer leave={leave} enter="popIn" exit="popOut">
            <View class={`py-5 gap-4 ${OVERLAY_CLASS}`} style={{ ...overlayStyle(), width }}>
              <View class="px-6 gap-1">
                <Text class={`${TEXT_SIZE.title} font-semibold text-popover-foreground`}>{props.title}</Text>
                <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{props.description}</Text>
              </View>
              <View class="px-6 pt-1 flex-row items-center justify-end gap-2">{props.footer}</View>
            </View>
          </Layer>
        </View>
      )}
    </Presence>
  )
}
