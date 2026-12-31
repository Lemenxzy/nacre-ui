# Drawer

> A detail surface floating at the right of the page: no dimming, and the page keeps its width; with onWidthChange the left edge resizes it. For more levels the caller stacks the next one on the same surface, and DrawerHeader shows “Back to” the previous one.

Status: experimental, Components: Drawer, DrawerHeader

## Import

```tsx
import { Drawer, DrawerHeader } from 'nacre-ui'
```

## Usage

Put Drawer inside the area it covers; it is absolutely positioned on the right and takes only its own part, so the uncovered page stays clickable. Pass that area’s width as room. This one is open when the page loads, so autoFocus is false and it leaves focus alone.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => 'Close'

const calls = () => [
  ['Alex Chen', 'Account opening'],
  ['Casey Lin', 'Withdrawal not received'],
  ['Michael Wong', 'Tier 2 support'],
  ['Jamie Zhou', 'Missing documents'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerUsage() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  /** 抽屉里是第几条 */
  const at = signal(0)
  const refreshed = signal(false)
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <View class="flex-row items-center gap-2">
              <Button testID="demo-usage-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>Open details</Button>
              <Button testID="demo-under" onPress={() => refreshed.set(true)}>Refresh list</Button>
            </View>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>
              {refreshed() ? 'Updated just now' : 'Updated 10:32'}
            </Text>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              // 页面一进来就开着，不抢焦点
              <Drawer width={360} minWidth={280} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger}>
                <DrawerHeader
                  testID="demo-drawer"
                  title={calls()[at()]?.[0]}
                  stepper={{
                    prevLabel: 'Previous',
                    nextLabel: 'Next',
                    onPrev: at() > 0 ? () => at.set(at() - 1) : undefined,
                    onNext: at() < calls().length - 1 ? () => at.set(at() + 1) : undefined,
                  }}
                  closeLabel={close()}
                  onClose={() => open.set(false)}
                />
                <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>The customer called about a withdrawal; tier 2 is following up.</Text>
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

onDismiss(reason, at): Escape reports cancel; a press outside the drawer reports pressOutside with where it landed (the caller can filter further, e.g. keep it open for a press on a table row). Presses on the drawer, or while a popover is open, are not reported; without onDismiss nothing listens. Focus moves into the drawer when it opens and returns to the returnFocus button when it closes.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Dialog, Drawer, DrawerHeader, EMPTY_VALUE, Presence, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => 'Close'

const calls = () => [
  ['Alex Chen', 'Account opening'],
  ['Casey Lin', 'Withdrawal not received'],
  ['Michael Wong', 'Tier 2 support'],
  ['Jamie Zhou', 'Missing documents'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerDismiss() {
  const open = signal(false)
  const reason = signal('')
  const confirming = signal(false)
  let trigger: ViewRef | undefined
  let endButton: ViewRef | undefined
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-dismiss-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
              Open details
            </Button>
            <Text testID="demo-dismiss-reason" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last dismissed by: ${reason() || EMPTY_VALUE}`}</Text>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer
                testID="demo-dismiss-drawer"
                width={360}
                minWidth={280}
                room={room()}
                leave={leave}
                returnFocus={() => trigger}
                onDismiss={(why) => {
                  reason.set(why)
                  open.set(false)
                }}
              >
                <DrawerHeader testID="demo-dismiss" title="Chat details" closeLabel={close()} onClose={() => open.set(false)} />
                <View class="px-(--space-panel) py-3 gap-3 items-start">
                  <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>Press Escape or click outside to dismiss</Text>
                  <Button testID="demo-dismiss-confirm" viewRef={(node) => (endButton = node)} onPress={() => confirming.set(true)}>
                    End chat
                  </Button>
                </View>
                <Dialog
                  testID="demo-dismiss-dialog"
                  open={confirming()}
                  returnFocus={() => endButton}
                  onClose={() => confirming.set(false)}
                  width="sm"
                  title="End this chat?"
                  description="Escape now closes only the dialog; the drawer stays."
                  footer={
                    <>
                      <Button testID="demo-dismiss-cancel" onPress={() => confirming.set(false)}>Cancel</Button>
                      <Button
                        testID="demo-dismiss-end"
                        variant="primary"
                        tone="destructive"
                        onPress={() => {
                          confirming.set(false)
                          open.set(false)
                        }}
                      >
                        End chat
                      </Button>
                    </>
                  }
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

Level 2 covers level 1 at the same width; Back returns to the previous level, Close closes the whole stack. Pass the current depth as level so focus moves to the new one.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, SeparatedText, Swap, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => 'Close'

const callDetails = () => 'Call details'

const complaint = () => 'Complaint ticket'

const calls = () => [
  ['Alex Chen', 'Account opening'],
  ['Casey Lin', 'Withdrawal not received'],
  ['Michael Wong', 'Tier 2 support'],
  ['Jamie Zhou', 'Missing documents'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerStack() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  const sub = signal(false)
  const closeAll = () => {
    open.set(false)
    sub.set(false)
  }
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-stack-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>Open call details</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer testID="demo-stack-drawer" width={360} minWidth={280} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger} level={sub() ? 2 : 1}>
                <Swap value={sub()} motion={() => (sub() ? 'forward' : 'back')} class="flex-1">
                  <If
                    when={sub()}
                    else={
                      <>
                        <DrawerHeader testID="demo-stack" title={callDetails()} closeLabel={close()} onClose={closeAll} />
                        <View class="px-(--space-panel) py-3 items-start">
                          <Button testID="demo-push" onPress={() => sub.set(true)}>Open the complaint ticket</Button>
                        </View>
                      </>
                    }
                  >
                    <DrawerHeader testID="demo-stack" title={complaint()} back={{ label: 'Back to Call details', onPress: () => sub.set(false) }} closeLabel={close()} onClose={closeAll} />
                    <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>A withdrawal is more than 3 business days late and the customer asked for a call from a supervisor.</Text>
                  </If>
                </Swap>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

### Long content

The header stays put and the body scrolls inside a ScrollArea, fading at whichever end has more.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, DescriptionItem, DescriptionList, Drawer, DrawerHeader, Presence, ScrollArea, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => 'Close'

const complaint = () => 'Complaint ticket'

const calls = () => [
  ['Alex Chen', 'Account opening'],
  ['Casey Lin', 'Withdrawal not received'],
  ['Michael Wong', 'Tier 2 support'],
  ['Jamie Zhou', 'Missing documents'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerLong() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  const item = (label: string, value: string) => <DescriptionItem label={label} value={value} />
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-long-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>Open ticket</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer width={360} minWidth={280} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger}>
                <DrawerHeader testID="demo-long" title={complaint()} detail="T20261101002" closeLabel={close()} onClose={() => open.set(false)} />
                <ScrollArea fade focusable accessibilityLabel={complaint()} testID="demo-long-body" class="flex-1 min-h-0" contentClass="px-(--space-panel) py-4 gap-4">
                  <DescriptionList>
                    {item('Customer', 'Casey Lin')}
                    {item('Channel', 'Phone')}
                    {item('Created', '2026-11-01 10:02')}
                    {item('Assignee', 'Alex Chen')}
                    {item('Priority', 'High')}
                    {item('Amount', 'HKD 128,000.00')}
                  </DescriptionList>
                  <Text class={`${TEXT_SIZE.body} text-foreground`}>
                    The customer requested a withdrawal on October 28. The bank still shows it as processing and the money has not arrived. They have called twice; the first reply promised next-day arrival, which did not happen. The receiving account matches the customer’s name, the funds left the custodian on October 29, and we are asking the receiving bank.
                  </Text>
                  <Text class={`${TEXT_SIZE.body} text-foreground`}>
                    The customer wants a supervisor to call before 18:00 today and explain the delay. Before calling, confirm what the receiving bank says, write the arrival time into the ticket, then text the customer.
                  </Text>
                </ScrollArea>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

### Narrow area

When it doesn’t fit, the drawer narrows first, down to 480; narrower still, it covers more of the page.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => 'Close'

const callDetails = () => 'Call details'

const calls = () => [
  ['Alex Chen', 'Account opening'],
  ['Casey Lin', 'Withdrawal not received'],
  ['Michael Wong', 'Tier 2 support'],
  ['Jamie Zhou', 'Missing documents'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerNarrow() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  return (
    <Frame testID="demo-narrow-frame">
      {(room) => (
        <>
          <Page>
            <Button testID="demo-narrow-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>Open details</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer width={855} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger}>
                <View testID="demo-narrow-surface" class="flex-1">
                  <DrawerHeader testID="demo-narrow" title={callDetails()} closeLabel={close()} onClose={() => open.set(false)} />
                  <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>It asks for 855, narrows when that doesn’t fit, and stops at 480.</Text>
                </View>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
```

### Resizing

The left edge has a handle only when onWidthChange is given. Dragging shows a guide line under the pointer and sets the width on release; Tab to the edge and ← → change it by 16. The caller remembers the new width.

```tsx
import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Drawer, DrawerHeader, Presence, SeparatedText, TEXT_SIZE } from 'nacre-ui'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => 'Close'

const callDetails = () => 'Call details'

const calls = () => [
  ['Alex Chen', 'Account opening'],
  ['Casey Lin', 'Withdrawal not received'],
  ['Michael Wong', 'Tier 2 support'],
  ['Jamie Zhou', 'Missing documents'],
]

function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerWidth() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  const width = signal(480)
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-width-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>Open details</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer testID="demo-width" width={width()} minWidth={280} pageMin={160} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger} onWidthChange={(w) => width.set(w)}>
                <DrawerHeader title={callDetails()} closeLabel={close()} onClose={() => open.set(false)} />
                <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>Drag the left edge, or Tab to it and press ← →.</Text>
                <Text testID="demo-width-now" class={`px-(--space-panel) ${TEXT_SIZE.body} tabular-nums text-foreground`}>Width {width()}</Text>
              </Drawer>
            )}
          </Presence>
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
| Tab | Moves from the drawer to its first control; the drawer is not modal, so Tab leaves it at the end |
| ← / → | With focus on the left edge, 16 wider / narrower |
| ⌥↑ / ⌥↓ | Previous / next item when there is a stepper; the caller binds them |

## Accessibility

- The drawer is read as a region named after the DrawerHeader title; without a title, name it with accessibilityLabel.
- Focus lands on the drawer when it opens, unless a field inside takes it; when the drawer closes with focus inside, focus goes to returnFocus.
- Back, Previous, Next and Close are buttons with screen reader names and tooltips.
- The handle on the left edge is an adjustable control called “Resize” with the current width as its value; rename it with handleAccessibilityLabel.

## Do / Don’t

**Do**

- Use it for details and inspectors read alongside a list
- Keep every level of a stack the same width
- Put Close at the far right of the header
- Leave Escape and presses outside to onDismiss; with several in one window, give it only to the current one
- Give returnFocus when a button or row opens it, so the keyboard returns to the same place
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
| `width` * | `number` | — | Desired width. When it does not fit, it is first reduced to `room - pageMin`, no smaller than `minWidth`, and never exceeds `room`. |
| `room` | `number` | `0` | Width of the containing area, measured and passed in by the caller. 0 means not measured yet. |
| `onWidthChange` | `(width: number) => void` | — | The user changed the width: released a drag on the left edge, or pressed the left or right arrow keys with focus on the left edge (16 per press). Save the new width and pass it back through `width`. Without it the width cannot be changed and the left edge has no handle. |
| `minWidth` | `number` | `480` | Narrowest width. |
| `pageMin` | `number` | `360` | Minimum width left for the page on the left. |
| `handleAccessibilityLabel` | `string` | `'调整宽度'` | Accessible name of the resize handle. |
| `accessibilityLabel` | `string` | — | Accessible name of this surface. Without it, the title of the DrawerHeader inside is used. |
| `autoFocus` | `boolean` | `true` | Move keyboard focus into the drawer on open: to the first text input if there is one, otherwise to the drawer surface. Pass false for a drawer that is already open when the page appears. |
| `returnFocus` | `() => ViewRef \| undefined` | — | Who receives focus when the drawer closes with focus still inside, or after a press on an empty spot that left nobody holding it (the window root needs an `OverlayScope` to tell): the button or row that opened it. After a press on an empty spot, one that has been scrolled out of sight gets nothing, so the page stays where it is. NSH cannot tell where focus was before opening, so without this it stays on the window. When a button inside moves focus elsewhere (into a field, say) and then closes the drawer, return that control here; a `focus()` call in the button alone is overridden. |
| `level` | `number` | — | Current level, counted from 1. Going into the next level or back to the previous one gives focus to the drawer again, and the screen reader reads the new level’s title. Not needed with a single level. |
| `leave` | `Leave` | — | Exit handle from an outer `Presence`: when given, closing slides the drawer out before unmounting it. |
| `surfaceRef` | `(node: ViewRef) => void` | — | Node of the drawer panel, for measuring it or scrolling within it. |
| `onDismiss` | `(reason: 'cancel' \| 'pressOutside', at?: Point) => void` | — | Should close: Esc (`cancel`) or a press outside the drawer (`pressOutside`, with the window coordinates of the press so the caller can filter by area). Presses on the drawer are not reported; while a library dialog or popover is open, neither Esc nor presses are reported (they only close it). Without it nothing is listened for: when several are stacked in one window, give it only to the current one. |
| `testID` | `string` | — | Identifier for the root. The resize handle is `<testID>-grip`. |
| `children` | `JSX.Element` | — | Drawer content: a DrawerHeader plus a body that scrolls on its own. |

\* required

### DrawerHeader

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` * | `PartedText` | — | Title. Pass an array for several parts (“Conversation details”, “#9002”, “Nickname”); separator dots are drawn between parts. Where plain text is needed, such as the label for going back a level or a window title, join them with joinText. |
| `detail` | `PartedText` | — | Secondary information after the title (the account number once the identity area of a customer drawer scrolls out of view), muted with tabular numbers, truncated first when space runs short. Pass an array for several parts. |
| `copy` | `PaneHeaderCopy` | — | Make the title copyable (same as PaneHeader copy): hovering reveals a copy icon, and pressing the title copies the number. |
| `back` | `{ label: string; onPress: () => void }` | — | From level 2 on it is “Back to the previous level”; level 1 can be a cross-page “Back to the source page”. |
| `actions` | `JSX.Element` | — | Actions before paging and close. Place Button or IconButton at size sm. |
| `stepper` | `DrawerStepper` | — | Previous and next arrows. The hover tooltips show ⌥↑ and ⌥↓; the caller binds the keys. |
| `closeLabel` * | `string` | — | Accessible name and hover tooltip of the close button. |
| `onClose` * | `() => void` | — | Close was pressed: collapse the whole drawer. With several levels, the whole stack closes together. |
| `testID` | `string` | — | Prefix: produces `-return`, `-title`, `-prev`, `-next` and `-close`. |

\* required

## Related

- FormPane (form-pane)
- Dialog (dialog)
- Card (card)
