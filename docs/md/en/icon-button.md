# IconButton

> An icon-only button for toolbars, rows and the composer. The required label provides the accessible name and the desktop tooltip. Use Button for actions with visible text.

Status: stable, Components: IconButton

## Import

```tsx
import { IconButton } from 'nacre-ui'
```

## Usage

```tsx
import { Text, View, signal } from 'nsh'
import { IconButton, TEXT_SIZE } from 'nacre-ui'

export function IconButtonUsage() {
  const copied = signal(false)
  return (
    <View class="flex-row items-center gap-2">
      <IconButton icon="copy" label="Copy" onPress={() => copied.set(true)} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{copied() ? 'Copied to clipboard' : 'Click the icon to copy the message'}</Text>
    </View>
  )
}
```

## Examples

### Variants

ghost has no fill (the default), for toolbars and rows; primary is a solid brand fill, only for primary actions like Send; secondary is a light gray fill; round makes it circular (the composer’s + and Send). Use float for toggles over images.

```tsx
import { View } from 'nsh'
import { IconButton } from 'nacre-ui'

export function IconButtonVariants() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton icon="copy" label="Copy" />
      <IconButton icon="more" label="More" />
      <IconButton icon="send" label="Send" variant="primary" />
      <IconButton icon="plus" label="Add" variant="secondary" round />
    </View>
  )
}
```

### States

Toggles use pressed to show they’re on and swap to a filled icon with pressedIcon; also pass expanded when they open or close a panel, and let label say what a press does. Put the reason for disabled in tooltip; loading swaps the icon for a spinner (loadingIcon swaps in your own icon instead) and ignores presses; dot is an indicator in the top-right corner (new results to see), with no number.

```tsx
import { View, signal } from 'nsh'
import { AiMark, IconButton } from 'nacre-ui'

export function IconButtonStates() {
  const open = signal(false)
  const starred = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton icon="sidebar-right" label={open() ? 'Hide right panel' : 'Show right panel'} pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
      <IconButton icon="star" pressedIcon="star-filled" label={starred() ? 'Remove from favorites' : 'Add to favorites'} pressed={starred()} onPress={() => starred.update((v) => !v)} />
      <IconButton icon="download" label="Download" tooltip="The file has expired and can’t be downloaded" disabled />
      <IconButton icon="refresh" label="Refresh" loading />
      <IconButton icon="refresh" label="Regenerate" loading loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />} />
      <IconButton icon="export" label="Export records" dot />
    </View>
  )
}
```

### Sizes

xs 24 / sm 28 (default) / md 32 / lg 36, width equal to height, following the control-h-* structure tokens; clear and copy buttons inside a line of small text use 2xs 16 (with the hit area padded to 24).

```tsx
import { View } from 'nsh'
import { IconButton, joinText } from 'nacre-ui'

export function IconButtonSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Each of={['2xs', 'xs', 'sm', 'md', 'lg'] as const}>
        {(size) => <IconButton size={size()} icon="download" label={joinText(['Download', size()])} />}
      </Each>
    </View>
  )
}
```

### Surfaces

surface says which layer it sits on (ghost only): inverse goes on a solid primary fill (a reminder bubble), with the icon and focus ring in primary-foreground; media sits over any image (a thumbnail’s remove button), a round translucent dark fill that holds up on any picture, with a 10pt icon at 2xs. Use chrome on the title bar.

```tsx
import { Text, View } from 'nsh'
import { IconButton, TEXT_SIZE } from 'nacre-ui'

export function IconButtonSurfaces() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <View class="flex-row items-center gap-1 p-0.5 pl-2.5 rounded-lg bg-primary">
        <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>Remember to invite a rating</Text>
        <IconButton surface="inverse" size="xs" icon="close" label="Close" />
      </View>
      <View class="w-16 h-16 rounded-lg bg-secondary overflow-hidden">
        <View class="absolute inset-0 bg-primary/40" />
        <IconButton surface="media" size="2xs" icon="close" label="Remove image" class="absolute top-1 right-1" />
      </View>
    </View>
  )
}
```

### Custom icon

icon can also be a render function: the button hands it the size and color to use (following the size, surface and pressed state), for the app’s own icon set (keypad, backspace).

```tsx
import { Text, View, signal, token } from 'nsh'
import { IconButton, TEXT_SIZE } from 'nacre-ui'
import type { ColorToken } from 'nacre-ui'

export function IconButtonCustomIcon() {
  const open = signal(false)
  const glyph = (state: { size: number; color: ColorToken }) => (
    <View class="gap-px" style={{ width: state.size, height: state.size }}>
      <Each of={[0, 1, 2]}>
        {() => (
          <View class="flex-1 flex-row gap-px">
            <Each of={[0, 1, 2]}>{() => <View class="flex-1 rounded-full" style={{ backgroundColor: token(state.color) }} />}</Each>
          </View>
        )}
      </Each>
    </View>
  )
  return (
    <View class="flex-row items-center gap-4">
      <IconButton icon={glyph} label="Keypad" pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
      <View class="flex-row items-center gap-1 p-0.5 pl-2.5 rounded-lg bg-primary">
        <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>On a call</Text>
        <IconButton surface="inverse" size="xs" icon={glyph} label="In-call keypad" />
      </View>
    </View>
  )
}
```

### Tooltip with a shortcut

shortcut sits to the right of the tooltip text, one step lighter; don’t put the shortcut in label. While the menu it opens is showing, pass tooltip={null} to hide the tooltip.

Phone: Phones show no shortcut; label is the screen reader name.

```tsx
import { View } from 'nsh'
import { IconButton } from 'nacre-ui'

export function IconButtonShortcut() {
  return (
    <View class="flex-row items-center gap-2">
      <IconButton icon="search" label="Search chats" shortcut="⌘K" />
      <IconButton icon="sidebar-left" label="Hide sidebar" shortcut="⌃⌘S" />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus and show the focus ring (not in the Tab order with focusable={false}) |
| Space / Return | Press |

## Accessibility

- Screen readers use label. On desktop, hovering shows the action name and its shortcut. Set tooltip to explain a disabled action or pass null to hide the hint.
- pressed is exposed as the pressed state; when expanded is passed, it also reads expanded / collapsed.
- Disabled and loading buttons can’t be pressed; a loading one reads as busy and keeps keyboard focus.
- When a keyboard press turns the button itself off (Move up at the top, Save once saved), it keeps focus: it looks disabled, ignores presses and reads “Unavailable”. Tab goes on from it, and after that it is out of the Tab order. If the press removes the button, name in returnFocus what takes the focus.

## Do / Don’t

**Do**

- Name the action in label (“Hide right panel”, “Copy”)
- Use pressed for toggles to show they’re on
- Use one size for every button in a toolbar
- On a primary fill or over an image, change surface instead of colors in class

**Don’t**

- Use an icon button for primary actions (use Button)
- Put the shortcut in label
- Use dot to show a count (use Badge)

## API

### IconButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` * | `IconName \| IconRender` | — | Library icon name, or a render function for your own icon (the app’s own icon set, which receives the size and color). |
| `label` * | `string` | — | Accessible name, also the default hover tooltip on desktop. |
| `tooltip` | `TooltipContent \| null` | — | Custom hover tooltip (reason for being disabled, extra explanation). Pass null to turn it off, for example while the menu opened by the button is showing. |
| `shortcut` | `string \| null` | — | Keyboard shortcut (`⌃⌘S`), shown in the hover tooltip to the right of the text, one shade fainter. Do not append it to label / tooltip. |
| `pressed` | `boolean` | — | Pressed / open state: the fill stays on and the icon turns to foreground. On the switch the icon scales from 0.5 to 1 over 200ms without bounce (MOTION.toggle, confirming it took effect). |
| `pressedIcon` | `IconName` | — | Icon swapped in for the on state (favorite `star` → `star-filled`, pin): a toggle icon button uses a filled icon when on, not just a color change. |
| `expanded` | `boolean` | — | Expanded state announced by the screen reader, for buttons that control expanding (opening and closing the sidebar or right panel). |
| `disabled` | `boolean` | — | Not pressable: fades to 40%, does not respond to press and leaves the Tab order. Write the reason in `tooltip`. |
| `loading` | `boolean` | — | In progress: the icon turns into a spinner and it cannot be pressed again (refresh). |
| `loadingIcon` | `IconRender` | — | Replaces the spinner while loading. Receives the size and color. Without it the spinner is shown. |
| `iconColor` | `ColorToken` | — | Color of the icon. When given, it always stays that color; without it the color follows `variant` and the pressed state. |
| `onPress` | `(event: PressEvent) => void` | — | Comes with the press event (to read modifier keys: ⌥ click). |
| `testID` | `string` | — | Test identifier. |
| `dot` | `boolean` | — | A 6 pt notification dot at the top right (new results to view, such as a finished export), separated from the icon by a ring of the button’s own fill; 4 pt on `2xs`. It carries no number; use Badge for numbers. |
| `size` | `'2xs' \| 'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | 2xs / xs / sm (default) / md / lg: 16 / 24 / 28 / 32 / 36 on desktop and 20 / 28 / 36 / 44 / 50 on phones. Small icon buttons on phones extend outward to a 44 pt press area. |
| `focusable` | `boolean` | — | Set to false to leave the Tab order: for toolbar items reached with the arrow keys and buttons that appear only on hover. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the node of this button, used to return focus to it. |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | For a button that goes away once pressed (a deleted row, a cleared field, a change of level): if it still has keyboard focus at that moment, focus goes to this, such as the delete button of the row that takes its place. Without it the next Tab starts at the top of the window. A mouse press does not move focus. |
| `onFocus` | `() => void` | — | Called when focus is gained. |
| `onBlur` | `() => void` | — | Called when focus is lost. |
| `variant` | `'ghost' \| 'primary' \| 'secondary' \| 'float'` | `'ghost'` | ghost has no fill (default); primary is a solid primary fill (send); secondary is a solid light gray fill; float sits over content (switching on either side of an image), with an opaque fill and the popover shadow. |
| `round` | `boolean` | — | Circular (the + in the input area, Copilot send). The default is a rounded square. |
| `class` | `string` | — | Layout classes for the root (margin, self). They do not change colors. |
| `surface` | `'card' \| 'chrome' \| 'inverse' \| 'media'` | — | Which layer it sits on (applies to ghost only): card for white cards and popovers (hover-tint / selected-tint, default); chrome on window material (title bar, chrome-*); inverse on a solid primary fill (reminder bubble), where the icon and focus ring take primary-foreground; media over any image (the remove button of a thumbnail), with a circular translucent dark fill that stands out on all kinds of images, inverted in dark mode. |

\* required

## Related

- Button (button)
- ToolbarButton (toolbar-button)
- Icon (icon)
- Tooltip (tooltip)
- Badge (badge)
