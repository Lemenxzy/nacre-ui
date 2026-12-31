# Popover

> Use Popover for a form or calendar with a trigger and HoverPreview for a hover preview. Use FloatingLayer for selection actions or a panel docked to the window. Its caller controls dismissal.

> Phone: Use Popover for a form or calendar opened by a trigger; on phones the hover preview opens on tap.

Status: experimental, Components: Popover, ConfirmPopover, HoverPreview, FloatingLayer

## Import

```tsx
import { Popover, ConfirmPopover, HoverPreview, FloatingLayer } from 'nacre-ui'
```

## Usage

Controlled: open + onOpenChange(open, reason). Write the trigger as a function and pass open() to expanded / pressed, so screen readers say “expanded”; a plain element works too. Either way focus returns to the trigger on close, with nothing to wire up. When the trigger is a pressable Card, pass ref to its viewRef and press to its onPress (see the Card page). The default card surface floats in from the trigger’s side with a 12pt inset; focus goes to its first text field, or to the popover itself when it has none.

```tsx
import { Text, View, signal } from 'nsh'
import { IconButton, Popover, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function PopoverUsage() {
  const open = signal(false)
  const reason = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        onOpenChange={(next, why) => {
          open.set(next)
          if (!next) reason.set(why)
        }}
        testID="demo-popover"
        accessibilityLabel="Customer tier notes"
        width={280}
        trigger={({ open, ref }) => (
          <IconButton
            testID="demo-popover-trigger"
            icon="info"
            label="Customer tier notes"
            pressed={open()}
            expanded={open()}
            tooltip={open() ? null : undefined}
            viewRef={ref}
          />
        )}
      >
        <View class="gap-1">
          <Text class={`${TEXT_SIZE.body} font-semibold text-popover-foreground`}>Customer tier</Text>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>
            Rated by assets and trading volume over the last 90 days; updated on the 1st of each month.
          </Text>
        </View>
      </Popover>
      <Text testID="demo-popover-reason" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Last close reason: ${reason() || EMPTY_VALUE}`}</Text>
    </View>
  )
}
```

## Examples

### Independent anchor or window dock

Like Floating UI virtual elements (https://floating-ui.com/docs/virtual-elements), NSH can anchor to selection bounds, a point or a view, or dock by left/bottom. Presence owns the exit. Focus stays in place; Escape and outside presses are opt-in.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, FloatingLayer, Presence, TEXT_SIZE } from 'nacre-ui'

export function FloatingAnchor() {
  const visible = signal(false)
  let anchor: ViewRef | undefined
  const cancel = () => {
    visible.set(false)
    anchor?.focus()
  }
  const label = 'Show details'
  return (
    <View class="flex-row gap-2">
      <Button testID="demo-float-show" viewRef={(node) => (anchor = node)} expanded={visible()} onPress={() => visible.set(!visible())}>{label}</Button>
      <Presence when={visible() && anchor}>
        {(target, leave) => (
          <FloatingLayer testID="demo-float" position={{ anchor: target(), placement: 'top', offset: 8, margin: 8 }} leave={leave}
            class="p-3" onCancel={cancel} onPressOutside={() => visible.set(false)}>
            <Text class={`${TEXT_SIZE.small} text-popover-foreground`}>This note follows its anchor.</Text>
          </FloatingLayer>
        )}
      </Presence>
    </View>
  )
}
```

### Action panel: variant="panel"

For a small step inside the layer: opaque, with the radius and shadow of a dialog; the content lays out its own padding. Return focus to the button that opened it when it closes.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, FloatingLayer, Presence, TEXT_SIZE } from 'nacre-ui'

export function FloatingPanel() {
  const visible = signal(false)
  let anchor: ViewRef | undefined
  const close = () => {
    visible.set(false)
    anchor?.focus()
  }
  const name = 'Transfer'
  return (
    <View class="flex-row gap-2">
      <Button testID="demo-float-panel-open" variant="outline" icon="phone" viewRef={(node) => (anchor = node)} expanded={visible()} pressed={visible()} onPress={() => visible.set(!visible())}>{name}</Button>
      <Presence when={visible() && anchor}>
        {(target, leave) => (
          <FloatingLayer variant="panel" testID="demo-float-panel" accessibilityLabel={name} position={{ anchor: target(), placement: 'bottom', align: 'start', offset: 8, margin: 8 }}
            leave={leave} class="w-70 p-4 gap-3" onCancel={close} onPressOutside={() => visible.set(false)}>
            <Text class={`${TEXT_SIZE.body} font-semibold text-popover-foreground`}>Transfer to tier 2</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>3 agents are free. The wait should be under a minute.</Text>
            <View class="flex-row justify-end gap-2">
              <Button onPress={close}>Cancel</Button>
              <Button variant="primary" onPress={close}>{name}</Button>
            </View>
          </FloatingLayer>
        )}
      </Presence>
    </View>
  )
}
```

### Selection actions: variant="compact"

One or two buttons next to selected text: a small radius, and it only fades instead of sliding in.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, FloatingLayer, Presence, TEXT_SIZE } from 'nacre-ui'

export function FloatingCompact() {
  const visible = signal(false)
  const copied = signal(false)
  let anchor: ViewRef | undefined
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-float-compact-open" viewRef={(node) => (anchor = node)} expanded={visible()} onPress={() => { copied.set(false); visible.set(!visible()) }}>
        Select some text
      </Button>
      <Presence when={visible() && anchor}>
        {(target, leave) => (
          <FloatingLayer variant="compact" testID="demo-float-compact" position={{ anchor: target(), placement: 'top', offset: 6, margin: 8 }} leave={leave}
            onCancel={() => visible.set(false)} onPressOutside={() => visible.set(false)}>
            <Button variant="ghost" size="xs" icon="copy" onPress={() => { copied.set(true); visible.set(false) }}>Copy</Button>
          </FloatingLayer>
        )}
      </Presence>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{copied() ? 'Copied' : ''}</Text>
    </View>
  )
}
```

### Docked to the window edge

Give position left and bottom (the distance to the window’s left and bottom edges) for a card that follows no button, such as an incoming call. It floats in from the left.

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, FloatingLayer, Presence, TEXT_SIZE } from 'nacre-ui'

export function FloatingDocked() {
  const visible = signal(false)
  let opener: ViewRef | undefined
  return (
    <View class="flex-row gap-2">
      <Button viewRef={(node) => { opener = node }} testID="demo-float-dock-open" onPress={() => visible.set(!visible())}>
        {visible() ? 'Hide the call card' : 'Show the call card'}
      </Button>
      <Presence when={visible()}>
        {(_, leave) => (
          <FloatingLayer testID="demo-float-dock" accessibilityLabel="Incoming call" position={{ left: 16, bottom: 16 }} leave={leave} returnFocus={() => opener} class="w-70 p-4 gap-3">
            <View class="gap-1">
              <Text class={`${TEXT_SIZE.body} font-semibold text-popover-foreground`}>Call on the Hong Kong hotline</Text>
              <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>+852 6123 4567</Text>
            </View>
            <View class="flex-row justify-end gap-2">
              <Button onPress={() => visible.set(false)}>Later</Button>
              <Button variant="primary" icon="phone" onPress={() => visible.set(false)}>Answer</Button>
            </View>
          </FloatingLayer>
        )}
      </Presence>
    </View>
  )
}
```

### Read-only hover preview

Like Radix Hover Card (https://www.radix-ui.com/primitives/docs/components/hover-card), this delays opening and stays visible during pointer travel into the card. NSH positions the surface. Hover for 450ms or use the separate keyboard and touch button. Previewing does not run the row action. Use Popover for forms.

Phone: Phones have no hover: the preview opens on tap and closes when you tap outside.

```tsx
import { Text } from 'nsh'
import { Button, HoverPreview, TEXT_SIZE } from 'nacre-ui'

export function HoverPreviewUsage() {
  const label = 'Preview'
  return (
    <HoverPreview
      accessibilityLabel={label}
      testID="demo-hover-preview"
      trigger={({ open, toggle, ref }) => <Button testID="demo-preview-trigger" viewRef={ref} expanded={open()} onPress={toggle}>{label}</Button>}
    >
      <Text class={`p-3 ${TEXT_SIZE.body} text-popover-foreground`}>Attachment preview</Text>
    </HoverPreview>
  )
}
```

### Inline confirmation

To confirm deleting a row, pass an icon and localized label to trigger. The popover focuses Cancel when opened. Escape closes it and returns focus to the icon button. Pass a function to render a custom trigger. When onConfirm returns a Promise the delete button spins, nothing dismisses the popover, and it closes when the Promise settles. When the trigger sits in hover-revealed row actions, use onOpenChange to keep the row revealed while it is open (ListRow revealActions). When confirmation is only sometimes needed (overwriting a filled form, discarding another edit in progress), pass skip: when it returns true, pressing the trigger runs onConfirm directly without the popover.

Phone: ConfirmPopover: one question plus Cancel / Delete attached to the delete button; deletes from a long-press menu on phones still use the system confirmation.

```tsx
import { Text, View, signal } from 'nsh'
import { ConfirmPopover, TEXT_SIZE } from 'nacre-ui'

export function ConfirmPopoverDelete() {
  const deleted = signal(0)
  return (
    <View class="flex-row items-center gap-3">
      <Text class={`shrink min-w-0 ${TEXT_SIZE.body} text-foreground`}>Account review usually takes one business day.</Text>
      <ConfirmPopover
        testID="demo-confirm-delete"
        title="Delete this quick reply?"
        onConfirm={() => deleted.set(deleted() + 1)}
        trigger={{ icon: 'trash', testID: 'demo-confirm-delete-trigger', label: 'Delete' }}
      />
      <If when={deleted() > 0}><Text testID="demo-confirm-delete-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`Deleted ${deleted()}`}</Text></If>
    </View>
  )
}
```

### Staying open on failure

With errorText, a failed request keeps the popover open with the reason, and focus returns to the confirm button for a retry; Cancel, Escape and outside presses do nothing while it waits. Without errorText it closes on failure and the caller reports the error. confirmAt (at a right-click) and confirmNear (under a button) take the same onConfirm and always stay open on failure. alternative adds a third button and checkbox a checkbox.

```tsx
import { Text, View, signal } from 'nsh'
import { ConfirmPopover, TEXT_SIZE } from 'nacre-ui'

export function ConfirmPopoverRequest() {
  const deleted = signal(0)
  let attempts = 0
  // 演示用的接口：第一次失败，重试成功
  const remove = () => new Promise<void>((resolve, reject) => {
    attempts += 1
    const failed = attempts % 2 === 1
    setTimeout(() => {
      if (failed) return reject(new Error('Someone else is editing this reply'))
      deleted.set(deleted() + 1)
      resolve()
    }, 900)
  })
  return (
    <View class="flex-row items-center gap-3">
      <ConfirmPopover
        testID="demo-confirm-retry"
        title="Delete this quick reply?"
        onConfirm={remove}
        errorText={(error) => (error as Error).message}
        trigger={{ icon: 'trash', testID: 'demo-confirm-retry-trigger', label: 'Delete' }}
      />
      <Text testID="demo-confirm-retry-count" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`Deleted: ${deleted()}`}</Text>
    </View>
  )
}
```

### Covered by a child menu

obscured hides the surface while preserving content and position, avoiding stacked translucent surfaces.

```tsx
import { View, signal } from 'nsh'
import { Button, Popover, TextField } from 'nacre-ui'

export function PopoverObscured() {
  const open = signal(false)
  const obscured = signal(false)
  return <View class="flex-row gap-3">
    <Popover testID="obscured-panel" open={open()} onOpenChange={(next, reason) => { if (reason !== 'pressOutside') open.set(next) }} obscured={obscured()}
      trigger={(state) => <Button testID="obscured-trigger" expanded={state.open()} viewRef={state.ref}>Open panel</Button>}>
      <TextField testID="obscured-input" accessibilityLabel="Note" />
    </Popover>
    <Button testID="obscured-toggle" onPress={() => obscured.set(!obscured())}>Toggle obscured</Button>
  </View>
}
```

### Menu

surface="menu": a list of choosable rows, with the menu motion (ADR 0020: appears at once, fades out). The Combobox inside has its own inset, hence flush.

```tsx
import { signal } from 'nsh'
import { Combobox, Popover, SelectTrigger } from 'nacre-ui'

export function PopoverMenu() {
  const open = signal(false)
  const value = signal('online')
  const options = [
    { value: 'online', label: 'Online' },
    { value: 'busy', label: 'Busy' },
    { value: 'away', label: 'Away' },
  ]
  const label = () => options.find((o) => o.value === value())?.label ?? ''
  return (
    <Popover
      surface="menu"
      flush
      open={open()}
      onOpenChange={(next) => open.set(next)}
      testID="demo-popover-menu"
      trigger={({ open, ref }) => (
        <SelectTrigger
          testID="demo-popover-menu-trigger"
          accessibilityLabel="Status"
          value={label()}
          expanded={open()}
          viewRef={ref}
        />
      )}
    >
      <Combobox
        testID="demo-popover-menu-list"
        accessibilityLabel="Status"
        options={options}
        value={[value()]}
        minWidth={160}
        onChange={(values) => {
          if (values[0]) value.set(values[0])
        }}
        onDone={() => open.set(false)}
      />
    </Popover>
  )
}
```

### Content card

A panel with a header and full-width dividers: flush lets the content lay out its own padding; width fixes the width; the close button in the header sets open to false.

```tsx
import { Text, View, signal } from 'nsh'
import { IconButton, PaneHeader, Popover, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function PopoverCard() {
  const open = signal(false)
  return (
    <Popover
      flush
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="end"
      width={300}
      testID="demo-popover-card"
      accessibilityLabel="Downloads"
      trigger={({ open, ref }) => (
        <IconButton icon="download" label="Downloads" pressed={open()} expanded={open()} viewRef={ref} />
      )}
    >
      {/* 带标题栏的面板：flush 后自己排内边距，分隔线通栏 */}
      <PaneHeader size="panel" title="Downloads" close={{ label: 'Close', onPress: () => open.set(false) }} />
      <View class="p-3 gap-1">
        <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>chats_1125.xlsx</Text>
        <SeparatedText parts={['Done', '128 KB']} class={`${TEXT_SIZE.small} text-muted-foreground`} />
      </View>
    </Popover>
  )
}
```

### Long content

A popover does not scroll by itself: when the content can be taller, put a fixed-height ScrollArea in a flush popover, with fade to hint at more below. When it holds only text, pass focusable and accessibilityLabel so the keyboard can reach and scroll it.

```tsx
import { Text, signal } from 'nsh'
import { Button, Popover, ScrollArea, TEXT_SIZE } from 'nacre-ui'

export function PopoverScroll() {
  const open = signal(false)
  const rules = [
    'Chats are answered on weekdays 9:00–18:00; holidays take messages only.',
    'The first reply goes out within 60 seconds; the team lead is alerted after that.',
    'When a customer asks about fees, send the fee table first, then explain the differences.',
    'For a missing withdrawal, check the bank receipt before opening a ticket.',
    'Before ending, ask if there is anything else, then invite a rating.',
  ]
  const name = 'Service rules'
  return (
    <Popover flush open={open()} onOpenChange={(next) => open.set(next)} width={280} testID="demo-popover-scroll"
      trigger={({ open, ref }) => <Button testID="demo-popover-scroll-trigger" icon="file" expanded={open()} pressed={open()} viewRef={ref}>{name}</Button>}>
      {/* 内容比浮层高：里面放定高的滚动区，边缘淡出提示下面还有；只有文字，滚动区自己进 Tab 序列 */}
      <ScrollArea fade focusable accessibilityLabel={name} class="h-40" contentClass="p-3 gap-2">
        <Each of={rules}>{(rule) => <Text class={`${TEXT_SIZE.small} text-popover-foreground`}>{rule()}</Text>}</Each>
      </ScrollArea>
    </Popover>
  )
}
```

### Controlled close

Decide by reason: a half-written note does not close on a press outside (pressOutside is ignored); Escape, the trigger, Cancel and Save close it, and focus returns to the Note button.

Phone: Decide by reason whether to close: a half-written note stays open on an outside tap and closes only on cancel, save or the trigger.

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Popover, TextField, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function PopoverControlled() {
  const open = signal(false)
  const note = signal('')
  const saved = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        // 只认 Esc 与触发器：点外面不关，免得写了一半的备注丢掉
        onOpenChange={(next, why) => {
          if (why !== 'pressOutside') open.set(next)
        }}
        width={280}
        testID="demo-popover-note"
        trigger={({ open, ref }) => (
          <Button testID="demo-popover-note-trigger" variant="outline" icon="pencil" expanded={open()} pressed={open()} viewRef={ref}>
            Note
          </Button>
        )}
      >
        <View class="gap-3">
          <TextField
            testID="demo-popover-note-field"
            size="sm"
            accessibilityLabel="Note"
            placeholder="A note for teammates"
            value={note()}
            onChange={(v) => note.set(v)}
          />
          <View class="flex-row justify-end gap-2">
            <Button size="sm" variant="ghost" onPress={() => open.set(false)}>Cancel</Button>
            <Button
              testID="demo-popover-note-save"
              size="sm"
              variant="primary"
              onPress={() => {
                saved.set(note())
                open.set(false)
              }}
            >
              Save
            </Button>
          </View>
        </View>
      </Popover>
      <Text testID="demo-popover-note-saved" class={`${TEXT_SIZE.small} text-muted-foreground`}>{saved() || EMPTY_VALUE}</Text>
    </View>
  )
}
```

### Moving focus inside on open

When there is no text field inside and Return should press the first item, focus it in onOpen (called once the content is rendered). Picking closes it and focus returns to the trigger.

Phone: onOpen fires after the content renders; move focus to the first item there (useful with an external keyboard or a screen reader).

```tsx
import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Popover, TEXT_SIZE, EMPTY_VALUE } from 'nacre-ui'

export function PopoverFocusInside() {
  const open = signal(false)
  const picked = signal('')
  let first: ViewRef | undefined
  const pick = (value: string) => {
    picked.set(value)
    open.set(false)
  }
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        onOpenChange={(next) => open.set(next)}
        // 打开后焦点移到第一项：旁边有吃 ⏎ 的编辑器时，⏎ 落在浮层里
        onOpen={() => first?.focus()}
        testID="demo-popover-focus"
        accessibilityLabel="Insert"
        trigger={({ open, ref }) => (
          <Button testID="demo-popover-focus-trigger" variant="outline" icon="plus" expanded={open()} pressed={open()} viewRef={ref}>
            Insert
          </Button>
        )}
      >
        <View class="flex-row gap-2">
          <Button testID="demo-popover-focus-first" size="sm" viewRef={(node) => (first = node)} onPress={() => pick('Link')}>
            Link
          </Button>
          <Button size="sm" onPress={() => pick('Image')}>
            Image
          </Button>
        </View>
      </Popover>
      <Text testID="demo-popover-focus-picked" class={`${TEXT_SIZE.small} text-muted-foreground`}>{picked() || EMPTY_VALUE}</Text>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Space / Return | On the trigger: open or close |
| Esc | Close (reason cancel) and return focus to the trigger |
| Tab / ⇧Tab | Move between the controls inside the popover; leaving the last one (the first with ⇧Tab) closes it and returns focus to the trigger |

## Accessibility

- The trigger passes expanded, read as expanded / collapsed; an icon-only trigger is an IconButton whose label names the popover.
- A card reads as a dialog named by accessibilityLabel, or by the trigger’s name when it is omitted; write one when the trigger’s name does not say what is inside (“More”).
- Focus returns to the trigger on close (returnFocus, on by default). After a press outside it goes to the field that was pressed, or back to the trigger when the press landed on an empty spot. A trigger that has been scrolled out of sight does not get it back, so the page stays where it is. Telling the two apart needs <OverlayScope main> around the window root; without it, focus does not always get back to the trigger after a press on an empty spot.
- On macOS, a page that uses the nsh Input directly needs a second click on it before it takes typing, if the first click closed a popover. This ends with a later NSH release. TextField and SearchField do not have this problem.
- FloatingLayer leaves the focus alone when it opens. If Tab has moved into it by the time it closes, focus goes back to the anchor view; for a selection or a docked position, say where with returnFocus.

## Do / Don’t

**Do**

- Use surface="menu" for a list of choosable rows, card for forms, calendars and panels
- Add flush when the content has a header or its own inset
- On phones, add solid for a large calendar over dense text (desktop popovers are always opaque)
- Write the trigger as a function and pass open() to expanded
- Put a fixed-height ScrollArea inside when the content can be taller than the popover

**Don’t**

- A list of actions (use DropdownMenu)
- Picking one value (use SelectMenu / Combobox)
- Styling nsh/base’s Popover with FLOAT_CLASS and popupMotion by hand
- A popover inside a popover
- A confirmation that interrupts the task (use Dialog)
- A system dialog for a row’s delete button (use ConfirmPopover)

## API

### Popover

| Prop | Type | Default | Description |
|---|---|---|---|
| `open` * | `boolean` | — | Whether it is open (controlled): change it in `onOpenChange`. |
| `onOpenChange` * | `(open: boolean, reason: OpenChangeReason) => void` | — | Wants to open or close, with a reason (`OpenChangeReason` from nsh/base): `triggerPress` pressed the trigger, `pressOutside` pressed outside, `cancel` Esc or Tabbed out of the popover. When the content closes itself (after a selection, or Cancel is pressed), set `open` to false directly; it does not go through here. |
| `trigger` * | `JSX.Element \| ((state: PopoverTriggerState) => JSX.Element)` | — | Trigger; pressing it opens and closes. As a function it receives `{ open, ref, press }`: pass `open()` to `expanded` (announced as “expanded”) and `pressed`; `press` is only for the `onPress` of a pressable `Card`. Called only once. Focus returns to the trigger itself after closing, in either form. To return it to a part of the trigger (a pressable `Card`, one button in a row), or when the outermost thing is conditional, pass `ref` to that part’s `viewRef` (Button / IconButton / SelectTrigger / Tag / Card all have it). |
| `placement` | `PopoverPlacement` | `'bottom'` | Which side of the trigger it appears on. Defaults to bottom, and flips to the opposite side when it does not fit. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | How it aligns along that side. Defaults to start. |
| `offset` | `number` | `4` | Gap from the trigger. Defaults to 4. |
| `anchor` | `ViewRef` | — | Position against another view (position only; pressing to open and close and returning focus still use the trigger): when the trigger is only a segment of an outer frame (the “field value” of a condition chip, with × inside the same bordered box), pass the frame so the popover’s outer edge lines up with the frame’s outer edge. Without it, it sits against the trigger. |
| `surface` | `'menu' \| 'card'` | `'card'` | Kind of surface, which decides the enter and exit motion (`popupMotion`) and the inset: `menu` is a column of selectable rows (value pickers, filters, option lists): appears at once, fades out, inset 4 on desktop and 6 on phones; `card` is a content card (forms, calendars, explanations, panels): floats out from the trigger side, inset 12. |
| `flush` | `boolean` | — | The content lays out its own padding (panels with a title bar and full-width dividers; lists with their own inset): the surface adds no inset. |
| `solid` | `boolean` | — | Phones only: popovers on phones are glass. When a large block of content (a calendar) floats over dense text, pass true for an opaque surface so the text underneath does not ghost through. Desktop popovers are already opaque. |
| `obscured` | `boolean` | — | Temporarily hide the whole surface while a submenu takes over, keeping it mounted and positioned (to avoid overlapping translucent surfaces). |
| `width` | `number` | — | Width of the surface (pt). Without it, it follows the content. |
| `returnFocus` | `boolean` | `true` | Return focus to the trigger after closing. Defaults to true. After a press outside, focus goes to the field that was pressed; a press on an empty spot still returns it (the window root needs an `OverlayScope` to tell them apart), unless the trigger has been scrolled out of sight, so the page stays where it is. Focus that has already gone elsewhere by then stays there. So does focus you move elsewhere as it closes; with `ref` wired up this last case cannot be told apart and focus still goes to the trigger, so pass false when moving it elsewhere. |
| `dismissible` | `boolean` | — | Defaults to true. Set to false while a request is pending: Escape, outside presses and the trigger no longer close it, and onOpenChange is not called. |
| `onPosition` | `(position: PopoverPosition) => void` | — | Called after each positioning (open, window resize): use it when the content limits its height to `available.height` and scrolls inside beyond that. |
| `onOpen` | `() => void` | — | Called once the popover is open and its content rendered: to give focus to an item, `focus()` it here (take its `viewRef` in the content). Without it, a menu, a date range or a tree of options picks its own starting point. For other content on a `card`, focus goes to the first text input (not on phones, where that would raise the keyboard), or stays on the popover when there is none, and the next Tab reaches the first item. |
| `testID` | `string` | — | testID of the surface. |
| `accessibilityLabel` | `string` | — | Accessible name of the popover (“Transfer to…”, “Custom time”). Without it, the trigger’s name is used. |
| `children` | `JSX.Element` | — | Content, created each time it opens, also when it is reopened before it has finished closing. |

\* required

### ConfirmPopover

| Prop | Type | Default | Description |
|---|---|---|---|
| `trigger` * | `Pick<IconButtonProps, 'icon' \| 'label' \| 'size' \| 'disabled' \| 'testID'> \| ((state: PopoverTriggerState) => JSX.Element)` | — | Pass an icon and a localized accessible label for the built-in button. A custom trigger function receives open and ref for its expanded state and focus restoration. |
| `title` * | `string` | — | A one-line question (“Delete this quick reply?”). |
| `description` | `string` | — | Optional line about the consequence (“This can’t be undone”). |
| `confirmLabel` | `string` | — | Confirm button text. Defaults to Delete. |
| `cancelLabel` | `string` | — | Cancel button text. Defaults to Cancel. |
| `destructive` | `boolean` | — | The action is destructive (true by default): the confirm button uses destructive. |
| `onConfirm` * | `(checked: boolean) => unknown` | — | Runs on confirm with the checkbox state (false without one). While its promise is pending the confirm button spins and Cancel, Escape and outside presses do nothing. If it throws, the popover closes unless errorText is given. |
| `errorText` | `(error: unknown) => string` | — | Turns the error onConfirm threw into a reason for the user. With it, a failure keeps the popover open for a retry or cancel. |
| `alternative` | `ConfirmAlternative & { onPress: (checked: boolean) => void }` | — | A third button, such as Don’t save. Pressing it runs onPress and closes at once. |
| `checkbox` | `ConfirmCheckbox` | — | A checkbox under the text. Its state is passed to onConfirm. |
| `onOpenChange` | `(open: boolean) => void` | — | Open state changed. When the trigger sits in row actions that appear on hover, use this to keep them shown while open (ListRow revealActions). |
| `placement` | `PopoverPlacement` | — | Which side of the trigger it appears on. Defaults to bottom, and flips to the opposite side when it does not fit. |
| `align` | `'start' \| 'center' \| 'end'` | — | How it aligns along that side. Defaults to end (a delete button at the end of a row, with the popover opening into the row). |
| `testID` | `string` | — | testID of the surface. The two buttons are `${testID}-cancel` / `${testID}-confirm`. |
| `anchor` | `ViewRef` | — | Position against another view. Defaults to the trigger. |
| `defaultOpen` | `boolean` | — | Open as soon as it mounts (used by confirmAt: after Delete is picked in a context menu, the popover opens in place). |
| `skip` | `() => boolean` | — | No confirmation needed this time (the form is still empty, with no other unsaved edits): pressing the trigger runs onConfirm directly without a popover. |

\* required

### HoverPreview

| Prop | Type | Default | Description |
|---|---|---|---|
| `trigger` * | `(state: HoverPreviewTrigger) => JSX.Element` | — | Hover area. Pass ref / toggle to the viewRef / onPress of a separate preview button. Once the button opens it, moving the pointer away does not close it; call close when an action in the preview navigates away. |
| `placement` | `PopoverPlacement` | `'bottom'` | Which side of the trigger area it opens on. |
| `accessibilityLabel` * | `string` | — | Accessible name of the preview (“Customer profile preview”). |
| `testID` | `string` | — | Test identifier. |
| `children` | `JSX.Element` | — | Preview content, for viewing only. Don’t put anything to fill in here. |

\* required

### FloatingLayer

| Prop | Type | Default | Description |
|---|---|---|---|
| `position` * | `FloatingPosition` | — | A native selection, point or view anchor (avoids window edges automatically), or a docked position given as distances from the left and bottom of the window. |
| `variant` | `FloatingLayerVariant` | `'glass'` | Structure of the surface: glass is a notification card (solid on desktop, glass on phones); panel is an opaque action panel with the same corner radius and shadow as a dialog; compact is for actions on a single selection, with a small radius and only a fade in and out. |
| `surface` | `FloatingLayerVariant` | `'glass'` | Deprecated. Use `variant`. |
| `leave` * | `Leave` | — | Exit handle from the outer `Presence`: unmounts only after the exit has played. |
| `onCancel` | `() => void` | — | Esc was pressed. Listened for only when passed. An incoming call card does not take over Esc or outside presses. |
| `onPressOutside` | `(event: { pagePosition: Point }) => void` | — | Pressed outside the popover. Listened for only when passed. |
| `returnFocus` | `() => ViewRef \| undefined` | — | If keyboard focus is still inside when the layer closes, it goes to the view returned here. Defaults to the anchor. A selection, a point or a docked position has nothing to return to, so pass one yourself. After a press outside, focus goes to the field that was pressed; only a press on an empty spot hands it back (the window root needs an `OverlayScope` to tell them apart), and not when that view has been scrolled out of sight, so the page stays where it is. When a button inside moves focus elsewhere and then closes the layer, return that control here too, instead of only calling `focus()` in the button. |
| `accessibilityLabel` | `string` | — | What the screen reader calls the popover. |
| `class` | `string` | — | Layout classes (padding, width). |
| `testID` | `string` | — | Test identifier. |
| `children` * | `JSX.Element` | — | Content of the popover. |

\* required

## Related

- DropdownMenu (dropdown-menu)
- Select (select)
- Combobox (combobox)
- Dialog (dialog)
- Tooltip (tooltip)
