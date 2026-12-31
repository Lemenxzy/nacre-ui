# Button

> Triggers an action. One or two primary buttons per screen, for the view’s main submission; everything else is secondary, outline or ghost.

Status: stable, Components: Button

## Import

```tsx
import { Button } from 'nacre-ui'
```

## Usage

```tsx
import { Text, View, signal } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre-ui'

export function ButtonUsage() {
  const count = signal(0)
  return (
    <View class="flex-row items-center gap-2">
      <Button variant="primary" onPress={() => count.update((n) => n + 1)}>
        Save
      </Button>
      <Text testID="demo-button-count" class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>
        {count() ? `Times saved ${count()}` : 'Not saved yet'}
      </Text>
    </View>
  )
}
```

## Examples

### Variants

primary is the only solid colored button, for key actions only; secondary is the default; outline is raised; ghost / subtle go in toolbars and rows; link is for external links only; accent is theme-colored text with no fill or padding, for “All ›” style entries at the end of a section header (pair it with trailingIcon="chevron-right"). A dangerous action is not a variant: write tone="destructive", which is red text on a light red fill by default.

```tsx
import { View } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonVariants() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="subtle">Subtle</Button>
      <Button tone="destructive">Delete</Button>
      <Button variant="link">Link</Button>
      <Button variant="accent" trailingIcon="chevron-right">All</Button>
    </View>
  )
}
```

### Tones

tone changes only the color meaning, not the shape: warning is dark yellow text on a light yellow fill (actions to handle soon, like the after-call note); destructive is red text on a light red fill by default (delete in a form), and a solid red fill with variant="primary" (hang up, delete in a confirm dialog). In table rows and batch actions use variant="ghost": at rest it is only red text. On desktop, hover adds a 10% red fill and a 25% red border, and the border deepens to 45% while pressed or open; on phones, pressing shows only the red border. Ordinary actions beside it (view, edit) use variant="ghost" with ink="brand": brand-colored text with the same reactions. Only these; arbitrary color classes are not open.

```tsx
import { View } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonTones() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button tone="warning" icon="pencil">Write note 00:42</Button>
      <Button tone="destructive" variant="primary" icon="phone-off">Hang up</Button>
      <Button tone="destructive" icon="trash">Delete</Button>
      <Button ink="brand" variant="ghost">Edit</Button>
      <Button tone="destructive" variant="ghost">Remove</Button>
    </View>
  )
}
```

### Sizes

xs / sm (default) / md / lg. Each label shows its height for the active style and platform. Use one size per row.

```tsx
import { View, token } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Button size={size}>{`${size} ${Number(token(`control-h-${size}`))}`}</Button>
      ))}
    </View>
  )
}
```

### With an icon

icon goes before the text, trailingIcon after it (the chevron of a disclosure). The icon size follows the button size.

```tsx
import { View } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonWithIcon() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary" icon="plus">
        New category
      </Button>
      <Button variant="outline" icon="export" trailingIcon="chevron-down">
        Export
      </Button>
      <Button variant="secondary" icon="sparkles">
        Fill with AI
      </Button>
    </View>
  )
}
```

### Custom icon

icon can also be a render function: the button hands it the size and color to use (following the size, variant and tone), for the app’s own icon set. children can nest another Text (a dimmer timer). The label always uses tabular numbers: timers and countdowns change every second, and proportional digits would make the button width and text position jump; when class narrows the button (flex-1 min-w-0) the label truncates instead of overflowing the row and pushing its neighbors out. align="start" puts the content of a stretched button on the left, so the text start stays put as its length changes.

```tsx
import { Text, View } from 'nsh'
import { Button, Icon, TEXT_SIZE, joinText } from 'nacre-ui'

export function ButtonCustomIcon() {
  return (
    <View class="w-70 max-w-full gap-2">
      <Button
        variant="primary"
        size="md"
        icon={(state) => (
          <View class="items-center justify-center">
            <Icon name="phone" size={state.size} color={state.color} />
            <View class="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-primary-foreground" />
          </View>
        )}
      >
        Answer <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>00:12</Text>
      </Button>
      <Button tone="warning" align="start" testID="button-align-start" icon={(state) => <Icon name="pencil" size={state.size} color={state.color} />}>
        After-call work 01:29
      </Button>
      <Button tone="warning" align="start" class="min-w-0" icon={(state) => <Icon name="pencil" size={state.size} color={state.color} />}>
        {joinText(['After-call work 01:29', 'back to this call to write the note'])}
      </Button>
    </View>
  )
}
```

### Submitting

While loading, a spinner covers the label, or replaces the leading icon if there is one. Further presses do nothing and focus stays on the button. Its width does not change, and no room is reserved for the spinner beforehand. A Cancel next to it still works. loadingIcon puts your own icon in place of the loader (it receives size and color like an icon render function); everything else stays the same.

```tsx
import { View, cleanup, signal } from 'nsh'
import { AiMark, Button } from 'nacre-ui'

function mockSave() {
  const state = signal<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const save = (fail = false) => {
    // 每次保存先清掉上次的成功和错误，只有这次成功才让 done 变成 true
    state.set('saving')
    timer = setTimeout(() => state.set(fail ? 'failed' : 'saved'), 1500)
  }
  return { state, save }
}

export function ButtonLoading() {
  const { state, save } = mockSave()
  return (
    <View class="flex-row items-center gap-2">
      <Button variant="primary" loading={state() === 'saving'} onPress={() => save()}>
        Save
      </Button>
      <Button testID="demo-button-sync" variant="outline" loading>
        Sync
      </Button>
      <Button testID="demo-button-generate" loading loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />}>
        Generate
      </Button>
    </View>
  )
}
```

### Show a check only on success

Use done only when the user stays on the same screen and there is no other success message. Reset done to false before each attempt. Set it to true only if that attempt succeeds. While loading is true, the spinner stays visible. Once loading ends, if done is still true, a check appears for 1.5 seconds and screen readers announce “Done”. If one press finishes at once and there is no loading, pass done the number of successes so far: each increase shows the check once. Select “Simulate a failed save” and try again. On failure, keep done false and show the error beside the button.

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { Button, CheckRow, TEXT_SIZE } from 'nacre-ui'

function mockSave() {
  const state = signal<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const save = (fail = false) => {
    // 每次保存先清掉上次的成功和错误，只有这次成功才让 done 变成 true
    state.set('saving')
    timer = setTimeout(() => state.set(fail ? 'failed' : 'saved'), 1500)
  }
  return { state, save }
}

export function ButtonDone() {
  const { state, save } = mockSave()
  const fail = signal(false)
  return (
    <View class="gap-2 items-start">
      <CheckRow testID="demo-button-fail" label="Simulate a failed save" checked={fail()} disabled={state() === 'saving'} onChange={(v) => fail.set(v)} />
      <View class="flex-row flex-wrap items-center gap-2">
        <Button testID="demo-button-done" variant="primary" loading={state() === 'saving'} done={state() === 'saved'} onPress={() => save(fail())}>
          Save
        </Button>
        <If when={state() === 'failed'}>
          <Text accessibilityLiveRegion="polite" class={`${TEXT_SIZE.small} text-destructive-text`}>Couldn’t save. Try again.</Text>
        </If>
      </View>
    </View>
  )
}
```

### Disabled

A disabled button is out of the Tab order. Its tooltip still shows on hover and can say why; the keyboard and phones never see that tooltip, so when people need the reason to go on, write it next to the button (footerHint in a dialog).

Phone: A disabled button drops to 40% and ignores taps; explain why next to it.

```tsx
import { Text, View } from 'nsh'
import { Button, TEXT_SIZE } from 'nacre-ui'

export function ButtonDisabled() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Button variant="primary" disabled>Publish</Button>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Add a title first</Text>
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Button variant="outline" icon="export" disabled>Export</Button>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Nothing to export</Text>
      </View>
    </View>
  )
}
```

### Edit a welcome message

Preview the message as the customer sees it. Save a local version, then undo edits or go back one version.

```tsx
import { Text, View, signal, token } from 'nsh'
import { Avatar, Button, Card, Field, SectionHeader, Tag, TEXT_SIZE, TextField } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'

export function ReplyEditor() {
  const gap = () => Number(token('control-gap-sm'))
  const initial = {
    name: 'Maya',
    message: 'Welcome! How can I help you?',
  }
  const name = signal(initial.name)
  const message = signal(initial.message)
  const versions = signal<(typeof initial)[]>([])
  const saved = () => versions().at(-1)
  const changed = () => name() !== saved()?.name || message() !== saved()?.message
  const valid = () => !!name().trim() && !!message().trim()
  const canUndo = () => !!saved() || name() !== initial.name || message() !== initial.message
  const undo = () => {
    if (!changed()) versions.update(list => list.slice(0, -1))
    const previous = saved() ?? initial
    name.set(previous.name)
    message.set(previous.message)
  }
  const save = () => versions.update(list => [...list, { name: name(), message: message() }])
  const hint = () => !name().trim() ? 'Add an agent name'
    : !message().trim() ? 'Add a message'
    : !changed() ? 'No new changes'
    : `Saved versions ${versions().length}`
  return (
    <Card variant="tile" class="w-96 max-w-full">
      <SectionHeader title="Welcome message"
        action={<Tag variant="status" tone={changed() ? 'warning' : 'success'}
          label={changed() ? 'Draft' : 'Saved'} />} />
      <Field size="sm" label="Agent name">
        <TextField value={name()} maxLength={20} onChange={name.set} />
      </Field>
      <Field size="sm" label="Message">
        <TextField multiline rows={2} maxLength={80} counter value={message()} onChange={message.set} />
      </Field>
      <View class="flex-row items-end py-2" style={{ gap: gap() + 2 }}>
        <Avatar size={32} name={name().trim() || '?'} />
        <View class="shrink min-w-0">
          <ChatBubble side="incoming" first last author={name().trim()}>
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')} line-clamp-3`}>{message().trim() || '…'}</Text>
          </ChatBubble>
        </View>
      </View>
      <View class="flex-row items-center" style={{ gap: gap() + 2 }}>
        {/* 按钮点不了时，原因写在同一行左边 */}
        <Text testID="demo-reply-hint" class={`flex-1 min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{hint()}</Text>
        <Button variant="secondary" disabled={!canUndo()} onPress={undo}>
          Undo
        </Button>
        <Button variant="primary" disabled={!changed() || !valid()} onPress={save}>
          Save
        </Button>
      </View>
    </Card>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus the button and show the focus ring |
| Space / Return | Press |

## Accessibility

- Screen readers read the button text; an icon-only button is an IconButton (label required).
- loading reads as busy, not disabled, and keyboard focus stays on the button; a disclosure button passes expanded, read as expanded / collapsed.
- The label and accessible name stay “Save” throughout. The button can be pressed again while the check is visible.
- A disabled button is not in the Tab order.
- When a keyboard press turns the button itself off (Move up at the top, Save once saved), it keeps focus: it looks disabled, ignores presses and reads “Unavailable”. Tab goes on from it, and after that it is out of the Tab order. If the press removes the button, name in returnFocus what takes the focus.

## Do / Don’t

**Do**

- One or two primary buttons per view
- Write tone="destructive" for dangerous actions, and confirm them
- Name the action on the button (“Save”, “Reassign”)
- Clear the old error and reset done on retry

**Don’t**

- Use primary for ordinary actions
- Use link for in-page actions
- Mix size steps in one row
- Use done when a toast already reports success for the same action

## API

### Button

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `ButtonVariant` | `'secondary'` | Visual treatment. Use primary for the main action. The default is secondary. |
| `size` | `ButtonSize` | `'sm'` | Control size. The default is sm. Use inline to place an action in a line of text. |
| `tone` | `ButtonTone` | — | Semantic color treatment for the action. |
| `ink` | `'brand'` | — | Brand-colored text, for ghost only: text actions at the end of a table or list row (view, edit). Only the text at rest; hover adds a faint fill and a brand border, press strengthens the border, like the destructive ghost. `tone` wins when both are given. |
| `disabled` | `boolean` | — | Prevents activation and exposes the disabled state to assistive technology. |
| `loading` | `boolean` | — | Covers the label with a spinner (or swaps the leading icon for it) and prevents another activation during submission. The width does not change. |
| `done` | `boolean \| number` | `0` | When this turns true, the spinner becomes a check for 1.5 seconds and screen readers announce “Done”. The width stays fixed. Use for in-place success without a toast. On failure, leave it false and show the error nearby. For actions that finish at once without loading, pass how many times they succeeded: each increase shows the check again. |
| `loadingIcon` | `IconRender` | — | Replaces the spinner while loading. Receives the icon size and color. Without it the spinner is shown. |
| `onPress` | `(event: PressEvent) => void` | — | Receives the press event, including modifier keys. |
| `round` | `boolean` | — | Uses a pill shape. |
| `testID` | `string` | — | Test identifier for the root button. |
| `labelTestID` | `string` | — | Test identifier for the label when its text changes. |
| `labelClass` | `string` | — | Size and color classes for the label itself, with the line height that comes with the size. Used by title-style buttons such as TitleSelect: a larger nested Text would be squeezed into the label line height and lose its descenders. |
| `accessibilityLabel` | `string` | — | Name of the action announced by assistive technology. |
| `class` | `string` | — | Additional layout classes, such as width or flex sizing. |
| `align` | `'center' \| 'start'` | — | Center the contents by default. Use start to keep changing text aligned in a wide button. |
| `icon` | `IconName \| IconRender` | — | Leading icon name or render function. The spinner replaces it while loading. |
| `trailingIcon` | `IconName` | — | Icon after the label, such as a disclosure chevron. |
| `iconColor` | `ColorToken` | — | Icon color token. Defaults to the foreground color of the variant. |
| `tooltip` | `TooltipContent \| null` | — | Hover content, for example the reason an action is disabled. Without it, a label that had to be cut shows its full text on hover. Pass null to show nothing. |
| `shortcut` | `string \| null` | — | Keyboard shortcut displayed in the tooltip. |
| `expanded` | `boolean` | — | Open or closed state announced for a disclosure button. |
| `autoFocus` | `boolean` | — | Starts with the focus when the dialog it is in opens. Set it on Cancel in a dangerous confirmation, so Enter does not run the action. A text field in the dialog still goes first. |
| `viewRef` | `(node: ViewRef) => void` | — | Provides the root node for restoring focus. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | For a button that goes away once pressed (a deleted row, a cleared field, a change of level): if it still has keyboard focus at that moment, focus goes to this, such as the delete button of the row that takes its place. Without it the next Tab starts at the top of the window. A mouse press does not move focus. |
| `pressed` | `boolean` | — | Keeps the pressed fill while the menu it opens is open. subtle has no fill and uses the foreground text color instead. |
| `children` | `JSX.Element` | — | Label or custom contents displayed in the button. |

\* required

## Related

- IconButton (icon-button)
- ToolbarButton (toolbar-button)
- Dialog (dialog)
