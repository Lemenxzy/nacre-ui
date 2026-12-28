# Drawer

> A detail surface floating at the right of the page: no dimming, and the page keeps its width; the left edge drags to resize. For more levels the caller stacks the next one on the same surface, and DrawerHeader shows “Back to” the previous one.

Status: experimental, Components: Drawer, DrawerHeader

## Import

```tsx
import { Drawer, DrawerHeader } from 'nacre-ui'
```

## Usage

Put Drawer inside the area it covers; it is absolutely positioned on the right and takes only its own part, so the uncovered page stays clickable. Pass that area’s width as room.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, TEXT_SIZE, SeparatedText } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

function FakeTable(props: { onPress?: () => void }) {
  return (
    <View class="p-3 gap-2">
      {[['陈志远', '港股开户'], ['林嘉怡', '出金未到账'], ['Michael Wong', '二线支持'], ['周可欣', '资料补充']].map((row) => (
        <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />
      ))}
      <If when={props.onPress}>
        {(press) => (
          <Button testID="demo-under" size="sm" variant="secondary" class="self-start" onPress={() => press()()}>
            页面上的按钮
          </Button>
        )}
      </If>
    </View>
  )
}

export function DrawerUsage() {
  const open = signal(true)
  const n = signal(1)
  const hit = signal(false)
  return (
    <Frame>
      {(room) => (
        <>
          <FakeTable onPress={() => hit.set(true)} />
          <If when={hit()}>
            <Text class={`px-3 ${TEXT_SIZE.small} text-muted-foreground`}>点到了页面</Text>
          </If>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer width={360} minWidth={280} room={room()} leave={leave}>
                <DrawerHeader
                  testID="demo-drawer"
                  title={`第 ${n()} 条`}
                  stepper={{ prevLabel: '上一条', nextLabel: '下一条', onPrev: n() > 1 ? () => n.set(n() - 1) : undefined, onNext: () => n.set(n() + 1) }}
                  closeLabel="关闭"
                  onClose={() => open.set(false)}
                />
                <Text class={`p-3 ${TEXT_SIZE.body} text-muted-foreground`}>详情内容</Text>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

## Examples

### Dismiss with Escape or a press outside

onDismiss(reason, at): Escape reports cancel; a press outside the drawer reports pressOutside with where it landed (the caller can filter further, e.g. keep it open for a press on a table row). Presses on the drawer, or while a popover is open, are not reported; without onDismiss nothing listens.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, Dialog, Drawer, DrawerHeader, Presence, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

export function DrawerDismiss() {
  const open = signal(true)
  const reason = signal('')
  const confirming = signal(false)
  return (
    <Frame>
      {(room) => (
        <>
          <View class="p-3 gap-2 items-start">
            <Button testID="demo-dismiss-open" size="sm" variant="secondary" onPress={() => open.set(true)}>
              Open details
            </Button>
            <Text testID="demo-dismiss-reason" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last dismissed by: ${reason() || EMPTY_VALUE}`}</Text>
          </View>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer
                width={360}
                minWidth={280}
                room={room()}
                leave={leave}
                onDismiss={(why) => {
                  reason.set(why)
                  open.set(false)
                }}
              >
                <DrawerHeader testID="demo-dismiss" title="Chat details" closeLabel="Close" onClose={() => open.set(false)} />
                <View class="p-3 gap-2 items-start">
                  <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>Escape or a press outside dismisses it</Text>
                  <Button testID="demo-dismiss-confirm" size="sm" variant="secondary" onPress={() => confirming.set(true)}>
                    End chat
                  </Button>
                </View>
                <Dialog
                  testID="demo-dismiss-dialog"
                  open={confirming()}
                  onClose={() => confirming.set(false)}
                  width="sm"
                  title="End this chat?"
                  description="Escape now closes only the dialog; the drawer stays"
                />
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

### Levels

Level 2 covers level 1 at the same width; Back returns to the previous level, Close closes the whole stack.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, Drawer, DrawerHeader, TEXT_SIZE, SeparatedText } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

function FakeTable(props: { onPress?: () => void }) {
  return (
    <View class="p-3 gap-2">
      {[['陈志远', '港股开户'], ['林嘉怡', '出金未到账'], ['Michael Wong', '二线支持'], ['周可欣', '资料补充']].map((row) => (
        <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />
      ))}
      <If when={props.onPress}>
        {(press) => (
          <Button testID="demo-under" size="sm" variant="secondary" class="self-start" onPress={() => press()()}>
            页面上的按钮
          </Button>
        )}
      </If>
    </View>
  )
}

export function DrawerStack() {
  const sub = signal(false)
  return (
    <Frame>
      {(room) => (
        <>
          <FakeTable />
          <Drawer width={360} minWidth={280} room={room()}>
            <If
              when={sub()}
              else={
                <View class="flex-1">
                  <DrawerHeader testID="demo-stack" title="Call details" closeLabel="Close" onClose={() => {}} />
                  <Button testID="demo-push" size="sm" variant="secondary" class="m-3 self-start" onPress={() => sub.set(true)}>
                    Open complaint ticket
                  </Button>
                </View>
              }
            >
              <View class="flex-1">
                <DrawerHeader testID="demo-stack" title="Complaint ticket" back={{ label: 'Back to Call details', onPress: () => sub.set(false) }} closeLabel="Close" onClose={() => sub.set(false)} />
                <Text class={`p-3 ${TEXT_SIZE.body} text-muted-foreground`}>The second level covers the first at the same width</Text>
              </View>
            </If>
          </Drawer>
        </>
      )}
    </Frame>
  )
}
```

### Narrow area

When it doesn’t fit, the drawer narrows first, down to 480; narrower still, it covers more of the page.

```tsx
import { View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, Drawer, DrawerHeader, TEXT_SIZE, SeparatedText } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

function FakeTable(props: { onPress?: () => void }) {
  return (
    <View class="p-3 gap-2">
      {[['陈志远', '港股开户'], ['林嘉怡', '出金未到账'], ['Michael Wong', '二线支持'], ['周可欣', '资料补充']].map((row) => (
        <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />
      ))}
      <If when={props.onPress}>
        {(press) => (
          <Button testID="demo-under" size="sm" variant="secondary" class="self-start" onPress={() => press()()}>
            页面上的按钮
          </Button>
        )}
      </If>
    </View>
  )
}

export function DrawerNarrow() {
  return (
    <Frame testID="demo-narrow-frame">
      {(room) => (
        <>
          <FakeTable />
          <Drawer width={855} room={room()}>
            <View testID="demo-narrow-surface" class="flex-1">
              <DrawerHeader title="容器放不下时最小 480" closeLabel="关闭" onClose={() => {}} />
            </View>
          </Drawer>
        </>
      )}
    </Frame>
  )
}
```

### Resizing

Dragging the left edge shows a guide line under the pointer; on release the width is set and handed to onWidthChange for the caller to remember.

```tsx
import { View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, Drawer, DrawerHeader, TEXT_SIZE, SeparatedText } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

function FakeTable(props: { onPress?: () => void }) {
  return (
    <View class="p-3 gap-2">
      {[['陈志远', '港股开户'], ['林嘉怡', '出金未到账'], ['Michael Wong', '二线支持'], ['周可欣', '资料补充']].map((row) => (
        <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />
      ))}
      <If when={props.onPress}>
        {(press) => (
          <Button testID="demo-under" size="sm" variant="secondary" class="self-start" onPress={() => press()()}>
            页面上的按钮
          </Button>
        )}
      </If>
    </View>
  )
}

export function DrawerWidth() {
  const width = signal(480)
  return (
    <Frame>
      {(room) => (
        <>
          <FakeTable />
          <Drawer testID="demo-width" width={width()} minWidth={280} pageMin={160} room={room()} handleAccessibilityLabel="调整宽度" onWidthChange={(w) => width.set(w)}>
            <DrawerHeader title={`宽 ${width()}`} closeLabel="关闭" onClose={() => {}} />
          </Drawer>
        </>
      )}
    </Frame>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Esc | onDismiss hears cancel: the caller goes back one level, or closes the last one |
| ⌥↑ / ⌥↓ | Previous / next item when there is a stepper; the caller binds them |

## Accessibility

- Back, Previous, Next and Close are buttons with screen reader names and tooltips.
- The resize handle’s screen reader name comes from handleAccessibilityLabel.

## Do / Don’t

**Do**

- Use it for details and inspectors read alongside a list
- Keep every level of a stack the same width
- Put Close at the far right of the header
- Leave Escape and presses outside to onDismiss; with several in one window, give it only to the current one
- For a form in a drawer use FormPane: the body scrolls, the actions stay put, and busy keeps the drawer open while saving; with a layout of your own, call useDrawerLock(() => saving())

**Don’t**

- Use it for tasks the user must finish first (use Dialog)
- Dim the page behind it
- Give each level a different width
- Mount your own zero-size Overlay for Escape and presses outside

## API

### Drawer

| Prop | Type | Default | Description |
|---|---|---|---|
| `width` * | `number` | — | 想要的宽度；放不下时先压到 `room - pageMin`，最小 `minWidth`，任何时候不超过 `room` |
| `room` | `number` | `0` | 所在区域的宽度（调用方量好传进来）；0 表示还没量到 |
| `onWidthChange` | `(width: number) => void` | — |  |
| `minWidth` | `number` | — |  |
| `pageMin` | `number` | — | 左侧至少给页面留的宽度 |
| `handleAccessibilityLabel` | `string` | — |  |
| `leave` | `Leave` | — |  |
| `surfaceRef` | `(node: ViewRef) => void` | — |  |
| `onDismiss` | `(reason: 'cancel' \| 'pressOutside', at?: Point) => void` | — | 要收起：Esc（`cancel`）或在抽屉外按下（`pressOutside`，带落点的窗口坐标，调用方可再按区域筛）。 落在抽屉上的按下不报；库里有对话框、浮层开着时 Esc 与按下都不报（这一下只关它）。 里面的表单正在保存（FormPane busy、useDrawerLock）时也不报。 不给就不监听：同一窗口叠着几块时只给当前那块 |
| `testID` | `string` | — |  |
| `children` | `JSX.Element` | — |  |

\* required

### DrawerHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `PartedText` | — | 标题；几段时传数组（「会话详情」「#9002」「昵称」），段间画分隔圆点。返回上一层的标签、窗口标题这类纯文字处用 joinText 连 |
| `detail` | `PartedText` | — | 标题后一段次要信息（客户抽屉身份区滚出视野后的账户号），muted、等宽数字，空间不够先截断它；几段时传数组 |
| `copy` | `PaneHeaderCopy` | — | 标题可复制（同 PaneHeader copy）：悬停露出复制图标，点标题复制编号 |
| `back` | `{ label: string; onPress: () => void }` | — | 第 2 层及以上是「返回 上一层」，第 1 层可以是跨页的「返回 来源页」 |
| `actions` | `JSX.Element` | — |  |
| `stepper` | `DrawerStepper` | — |  |
| `closeLabel` * | `string` | — |  |
| `onClose` * | `() => void` | — |  |
| `testID` | `string` | — | 前缀：生成 `-return`、`-title`、`-prev`、`-next`、`-close` |

\* required

## Related

- FormPane (form-pane)
- Dialog (dialog)
- Card (card)
