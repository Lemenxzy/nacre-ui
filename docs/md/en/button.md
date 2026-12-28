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
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{count()}</Text>
    </View>
  )
}
```

## Examples

### Variants

primary is the only solid colored button, for key actions only; secondary is the default; outline is raised; ghost / subtle go in toolbars and rows; destructive is red text on a light red fill; link is for external links only; accent is theme-colored text with no fill or padding, for “All ›” style entries at the end of a section header (pair it with trailingIcon="chevron-right").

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
      <Button variant="destructive">Delete</Button>
      <Button variant="link">Link</Button>
      <Button variant="accent" trailingIcon="chevron-right">All</Button>
    </View>
  )
}
```

### Tones

tone changes only the color meaning, not the shape: warning is dark yellow text on a light yellow fill (actions to handle soon, like the after-call note); destructive with primary is a solid red fill (hang up), and with other variants matches variant="destructive" (the old name danger still works). Only these two; arbitrary color classes are not open.

```tsx
import { View } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonTones() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button tone="warning" icon="pencil">Write note 00:42</Button>
      <Button tone="destructive" variant="primary" size="md" icon="phone">Hang up</Button>
      <Button tone="destructive" icon="refresh">Reconnect</Button>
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

While loading, a loader replaces the leading icon and the button cannot be pressed again; its width does not change. loadingIcon puts your own icon in place of the loader (it receives size and color like an icon render function); everything else stays the same.

```tsx
import { View, signal } from 'nsh'
import { AiMark, Button } from 'nacre-ui'

export function ButtonLoading() {
  const busy = signal(false)
  const save = () => {
    busy.set(true)
    setTimeout(() => busy.set(false), 1500)
  }
  return (
    <View class="flex-row items-center gap-2">
      <Button variant="primary" loading={busy()} onPress={save}>
        Save
      </Button>
      <Button variant="outline" loading>
        Syncing
      </Button>
      <Button loading loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />}>
        Generating
      </Button>
    </View>
  )
}
```

### Disabled

A disabled button cannot be pressed and Tab skips it, but its tooltip still shows on hover and can say why. The keyboard and phones never see that tooltip, so when people need the reason to go on, write it next to the button (Dialog’s footerHint).

Phone: A disabled button drops to 40% and ignores taps; explain why next to it.

```tsx
import { View } from 'nsh'
import { Button } from 'nacre-ui'

export function ButtonDisabled() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Button variant="primary" disabled>
        Primary
      </Button>
      <Button disabled>Secondary</Button>
      <Button variant="outline" disabled>
        Outline
      </Button>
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
  return (
    <Card variant="tile" class="w-96 max-w-full">
      <SectionHeader title="Welcome message"
        action={<Tag variant="dot" tone={changed() ? 'warning' : 'success'}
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
        <View class="flex-1 min-w-0 flex-row items-center" style={{ gap: Math.max(2, gap() - 2) }}>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground truncate`}>Version</Text>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{versions().length}</Text>
        </View>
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
- loading reads as busy; a disclosure button passes expanded, read as expanded / collapsed.
- A disabled button is not in the Tab order.

## Do / Don’t

**Do**

- One or two primary buttons per view
- Use destructive for dangerous actions, and confirm them
- Name the action on the button (“Save”, “Reassign”)

**Don’t**

- Use primary for ordinary actions
- Use link for in-page actions
- Mix size steps in one row

## API

### Button

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `ButtonVariant` | `'secondary'` | Visual treatment. Use primary for the main action. The default is secondary. |
| `size` | `ButtonSize` | `'sm'` | Control size. The default is sm. Use inline to place an action in a line of text. |
| `tone` | `ButtonTone` | — | Semantic color treatment for the action. |
| `disabled` | `boolean` | — | Prevents activation and exposes the disabled state to assistive technology. |
| `loading` | `boolean` | — | Shows a spinner before the label and prevents another activation during submission. |
| `loadingIcon` | `IconRender` | — | Replaces the spinner while loading. Receives the icon size and color and keeps the same slot, so the label does not move. Without it the spinner is shown. |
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
| `tooltip` | `TooltipContent \| null` | — | Hover content, for example the reason an action is disabled. |
| `shortcut` | `string \| null` | — | Keyboard shortcut displayed in the tooltip. |
| `expanded` | `boolean` | — | Open or closed state announced for a disclosure button. |
| `viewRef` | `(node: ViewRef) => void` | — | Provides the root node for restoring focus. |
| `pressed` | `boolean` | — | Keeps the pressed appearance while the attached menu is open. |
| `children` | `JSX.Element` | — | Label or custom contents displayed in the button. |

\* required

## Related

- IconButton (icon-button)
- ToolbarButton (toolbar-button)
- Dialog (dialog)
