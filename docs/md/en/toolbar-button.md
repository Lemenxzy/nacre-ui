# ToolbarButton

> An icon + text button for toolbars (the composer toolbar, call controls): it can collapse to an icon, has a toggle state, and shows a shortcut hint after the text. Icon-only buttons outside a toolbar are IconButtons; standalone submit actions are Buttons.

> Phone: Icon-and-text buttons in a toolbar (composer toolbar, call controls): can be icon-only and toggle; phones show no shortcut.

Status: experimental, Components: ToolbarButton

## Import

```tsx
import { ToolbarButton } from 'nacre-ui'
```

## Usage

```tsx
import { View, signal } from 'nsh'
import { ToolbarButton } from 'nacre-ui'

export function ToolbarButtonUsage() {
  const translating = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-0.5">
      <ToolbarButton icon="zap" label="Quick replies" shortcut="⌘/" />
      <ToolbarButton icon="translate" label="Auto-translate" pressed={translating()} onPress={() => translating.update((v) => !v)} />
      <ToolbarButton icon="sparkles" label="Writing assistant" />
    </View>
  )
}
```

## Examples

### Icon only

Switch the row to display="icon" when the toolbar gets narrow. Hover an icon to see its label and shortcut.

Phone: display="icon" shows only the icon and label becomes the screen reader name; the whole toolbar switches to icon when it narrows.

```tsx
import { View, signal } from 'nsh'
import { ToolbarButton } from 'nacre-ui'

export function ToolbarButtonCompact() {
  const quoted = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-0.5">
      <ToolbarButton display="icon" icon="quote" label="Quote" pressed={quoted()} onPress={() => quoted.update((v) => !v)} />
      <ToolbarButton display="icon" icon="pencil" label="Edit" />
      <ToolbarButton display="icon" icon="zap" label="Quick replies" shortcut="⌘/" />
      <ToolbarButton display="icon" icon="eraser" label="Clear formatting" />
    </View>
  )
}
```

### States

Toggles (auto-translate, bold) use pressed, read as pressed; triggers that open a popover also pass expanded (read as expanded, and they don’t scale when pressed). tooltip can differ from label (to explain why it’s unavailable); pass null for no tooltip.

```tsx
import { Text, View, signal } from 'nsh'
import { ToolbarButton, TEXT_SIZE } from 'nacre-ui'

export function ToolbarButtonStates() {
  const open = signal(false)
  return (
    <View class="gap-2">
      <View class="flex-row flex-wrap items-center gap-0.5">
        <ToolbarButton display="icon" icon="more" label="More formatting" pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
        <ToolbarButton icon="sparkles" label="Writing assistant" tooltip="Type something first" disabled />
        <ToolbarButton
          icon="star"
          label="Invite rating"
          tooltip="The customer has rated"
          disabled
        />
      </View>
      <If when={open()}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>The panel it opens is showing</Text>
      </If>
    </View>
  )
}
```

### Custom icon

Besides a library icon name, icon can be a render function: the button hands it the size and color to use, for the app’s own icons or an overlay on the icon (a reminder dot in the corner). state is made of getters; read them in JSX attributes so they follow the toggle state.

```tsx
import { View } from 'nsh'
import { Icon, ToolbarButton } from 'nacre-ui'

export function ToolbarButtonCustomIcon() {
  return (
    <View class="flex-row flex-wrap items-center gap-0.5">
      <ToolbarButton
        label="Invite rating"
        icon={(state) => (
          <View class="items-center justify-center">
            <Icon name="star" size={state.size} color={state.color} />
            <View class="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-primary" />
          </View>
        )}
      />
    </View>
  )
}
```

### Text glyphs

children holds a text glyph such as an emoji, centered in place of the icon; use it with display="icon", with label as the screen reader name.

```tsx
import { Text, View, signal } from 'nsh'
import { ToolbarButton, TEXT_SIZE } from 'nacre-ui'

export function ToolbarButtonEmoji() {
  const picked = signal('')
  return (
    <View class="gap-2">
      <View class="flex-row">
        {['😊', '🙏', '👍', '❤️', '🎉', '👋'].map((emoji) => (
          <ToolbarButton display="icon" label={emoji} onPress={() => picked.set(emoji)}>
            {emoji}
          </ToolbarButton>
        ))}
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{picked() ? `Inserted ${picked()}` : 'Pick an emoji'}</Text>
    </View>
  )
}
```

### Inverse surface

surface="inverse" goes on a solid primary fill: at rest it has a thin edge, and when on it flips to a white fill with primary text; hover and press match the primary button, and the focus ring uses primary-foreground. Give toggles such as mute a pressedIcon so the icon changes as well. class is for layout only (flex-1).

```tsx
import { View, signal } from 'nsh'
import { ToolbarButton } from 'nacre-ui'

export function ToolbarButtonInverse() {
  const muted = signal(false)
  const held = signal(true)
  return (
    <View class="w-70 max-w-full p-1 rounded-xl bg-primary flex-row gap-1">
      <ToolbarButton surface="inverse" class="flex-1 min-w-0" icon="volume" pressedIcon="volume-off" label="Mute" pressed={muted()} onPress={() => muted.update((v) => !v)} />
      <ToolbarButton surface="inverse" class="flex-1 min-w-0" icon="pause" label="Hold" pressed={held()} onPress={() => held.update((v) => !v)} />
      <ToolbarButton surface="inverse" class="flex-1 min-w-0" icon="phone" label="Transfer" />
    </View>
  )
}
```

### Key state toggles

variant="control" is for states that must read at a glance (mute and hold during a call): at rest it has a background fill and an outline; when on it flips to a solid primary fill with white text, and pressedIcon swaps the icon too; the toolbar look (no fill at rest, a faint fill when pressed) is hard to tell apart in dark mode. On a solid primary fill (surface="inverse") both looks are the same.

```tsx
import { View, signal } from 'nsh'
import { ToolbarButton } from 'nacre-ui'

export function ToolbarButtonControl() {
  const muted = signal(true)
  const held = signal(false)
  return (
    <View class="w-70 max-w-full p-[3px] rounded-xl border border-border bg-secondary flex-row gap-1">
      <ToolbarButton variant="control" class="flex-1 min-w-0" icon="volume" pressedIcon="volume-off" label="Mute" pressed={muted()} onPress={() => muted.update((v) => !v)} />
      <ToolbarButton variant="control" class="flex-1 min-w-0" icon="pause" label="Hold" pressed={held()} onPress={() => held.update((v) => !v)} />
    </View>
  )
}
```

### Dial keys

size="keypad" is a 40pt dial key: ghost, with no fill until pressed (like the macOS Phone keypad), with the digit in children (title size, tabular numbers); use it with display="icon", with label as the screen reader name. class sets the width (flex-1 to share a row), with 8pt between keys. The digit is already the text, so pass tooltip null.

Phone: size="keypad" is a dial key: no fill at rest and a fill on press, digits as children (tabular), label as the screen reader name; width comes from class (flex-1 to share a row).

```tsx
import { Text, View, signal } from 'nsh'
import { ToolbarButton, TEXT_SIZE } from 'nacre-ui'

export function ToolbarButtonKeypad() {
  const typed = signal('')
  return (
    <View class="w-60 max-w-full gap-2">
      <Text class={`h-6 ${TEXT_SIZE.title} tabular-nums text-foreground`}>{typed()}</Text>
      <Each of={[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['*', '0', '#']]}>
        {(row) => (
          <View class="flex-row gap-2">
            <Each of={row()}>
              {(key) => (
                <ToolbarButton size="keypad" display="icon" class="flex-1" label={key()} tooltip={null} onPress={() => typed.update((v) => (v + key()).slice(-16))}>
                  {key()}
                </ToolbarButton>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Tab | Focus and show the focus ring |
| Space / Return | Press |

## Accessibility

- Screen readers always use label. Desktop icon buttons show it on hover. Labeled buttons show one only when the text doesn’t fit or tooltip is set. Pass tooltip={null} to suppress a hint.
- With pressed, the pressed state is exposed; with expanded, it reads expanded / collapsed.
- Disabled buttons can’t be pressed and are 40% transparent.
- When a keyboard press turns the button itself off (Move up at the top, Save once saved), it keeps focus: it looks disabled, ignores presses and reads “Unavailable”. Tab goes on from it, and after that it is out of the Tab order. If the press removes the button, name in returnFocus what takes the focus.

## Do / Don’t

**Do**

- Use one size for a toolbar, and switch the row’s display together
- Use pressed for toggles, and add expanded to popover triggers
- Put shortcuts in shortcut, not in label

**Don’t**

- Use it as a submit button (use Button)
- Change colors in class (use surface)
- Put explanations in label (put them in tooltip)

## API

### ToolbarButton

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` * | `string` | — | Accessible name and button text. When desktop shows only the icon, hover to see the name. |
| `icon` | `IconName \| ToolbarIconRender` | — | Icon: a library icon name, or a render function for your own icon. |
| `children` | `JSX.Element` | — | Text glyph (emoji), shown centered in place of the icon. The accessible name is still label. |
| `display` | `'labeled' \| 'icon'` | `'labeled'` | How it is displayed: labeled is a graphic plus text (the shortcut follows the text); icon shows only the icon or the text glyph in children, with width = height. On desktop, a pure icon shows label on hover; emoji and dial keys keep the accessible name. It is not called variant because variant already means whether there is a fill (toolbar / control). |
| `compact` | `boolean` | — | Deprecated. Use `display="icon"`. |
| `pressed` | `boolean` | — | Toggled state (auto-translate on, bold in effect): the fill stays on, the foreground darkens and the screen reader says “pressed”. |
| `pressedIcon` | `IconName` | — | Icon swapped in while on (mute `volume` → `volume-off`): a toggle cannot rely on a fill change alone; the icon must also show the current state. |
| `expanded` | `boolean` | — | Expanded state announced by the screen reader for a trigger that opens a popover. When given, there is no press scaling. |
| `shortcut` | `string` | — | Keyboard shortcut (`⌘/`), shown one shade fainter after the text; in the hover tooltip when icon-only. |
| `tooltip` | `TooltipContent \| null` | — | Custom hover tooltip; write the reason when disabled. Pass null to turn it off. When omitted, icon-only buttons show the name and shortcut, and buttons with text show the full text only when it does not fit. |
| `disabled` | `boolean` | — | Not pressable: fades to 40%, does not respond to press and leaves the Tab order. Write the reason in `tooltip`. |
| `size` | `'xs' \| 'sm' \| 'md' \| 'keypad'` | `'sm'` | xs 24 / sm 28 (default) / md 32. keypad is a dial key 40 tall on desktop and 44 tall on touch: it shows a fill on hover, children holds the digit (title size, tabular figures), and the width is not fixed and comes from class (flex-1 to split a row evenly). |
| `surface` | `'default' \| 'inverse'` | — | default: on white cards and popovers (no fill at rest). inverse: on a solid primary fill, with a thin border at rest, and the same color as the primary button on hover and press. |
| `variant` | `'toolbar' \| 'control'` | — | toolbar (the default) has no fill at rest and a very faint fill on press, for tools used rarely. control toggles a key state (mute or hold during a call): it has a visible fill at rest (background color fill plus border) and turns into a solid primary fill when on, so on and off are clear at a glance. On the inverse surface the two look the same (thin border / white fill). |
| `class` | `string` | — | Layout classes for the root (flex-1, margin). They do not change colors. |
| `viewRef` | `(node: ViewRef) => void` | — | The root node (Tab focus neighbors, returning focus). |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | For a button that goes away once pressed (a deleted row, a cleared field, a change of level): if it still has keyboard focus at that moment, focus goes to this, such as the delete button of the row that takes its place. Without it the next Tab starts at the top of the window. A mouse press does not move focus. |
| `onFocus` | `() => void` | — | Called when focus is gained. |
| `onBlur` | `() => void` | — | Called when focus is lost. |
| `onPress` | `(event: PressEvent) => void` | — | Called on press, with the press event (to read modifier keys). |
| `testID` | `string` | — | Test identifier. |

\* required

## Related

- IconButton (icon-button)
- Button (button)
- Tooltip (tooltip)
