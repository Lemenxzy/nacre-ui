# Kbd

> Shows a shortcut in tooltips, help and empty states: a keycap 16 tall and at least 16 wide with a thin edge. Icon buttons and menu items use their own shortcut; don’t assemble one by hand.

Status: stable, Components: Kbd

## Import

```tsx
import { Kbd } from 'nacre-ui'
```

## Usage

```tsx
import { Kbd } from 'nacre-ui'

export function KbdUsage() {
  return <Kbd>⌘K</Kbd>
}
```

## Examples

### Key combinations

One combination goes in one keycap, with modifiers first in macOS order ⌃⌥⇧⌘; a single key is written by name (Esc, Return).

```tsx
import { View } from 'nsh'
import { Kbd } from 'nacre-ui'

export function KbdKeys() {
  return (
    <View class="flex-row items-center gap-2">
      <Kbd>⌘K</Kbd>
      <Kbd>⇧⌘E</Kbd>
      <Kbd>⌃⌘S</Kbd>
      <Kbd>Esc</Kbd>
      <Kbd>Return</Kbd>
    </View>
  )
}
```

### In text

In help and empty-state sentences, the keycap sits on the same line as the text, vertically centered.

```tsx
import { Text, View } from 'nsh'
import { Kbd, TEXT_SIZE } from 'nacre-ui'

export function KbdInline() {
  return (
    <View class="gap-2">
      <View class="flex-row items-center gap-1.5">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Press</Text>
        <Kbd>⌘K</Kbd>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>to search chats</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Press</Text>
        <Kbd>Esc</Kbd>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>to close the preview</Text>
      </View>
    </View>
  )
}
```

### Long combinations

A keycap grows with its content and never wraps or truncates; when space runs out, let the text beside it truncate first.

```tsx
import { Text, View } from 'nsh'
import { Kbd, TEXT_SIZE } from 'nacre-ui'

export function KbdLong() {
  return (
    <View class="w-60 max-w-full gap-2">
      <View class="flex-row items-center justify-between gap-2">
        <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>Mark all as read</Text>
        <Kbd>⌃⌥⇧⌘ Return</Kbd>
      </View>
      <View class="flex-row items-center justify-between gap-2">
        <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.small} text-muted-foreground`}>Next chat</Text>
        <Kbd>Page Down</Kbd>
      </View>
    </View>
  )
}
```

### No edge

A search field already has its own edge, so the keycap at its end uses variant="plain" instead of drawing a box inside a box.

```tsx
import { View, signal } from 'nsh'
import { Kbd, SearchField } from 'nacre-ui'

export function KbdBare() {
  const query = signal('')
  return (
    <View class="w-60 max-w-full">
      <SearchField
        variant="filled"
        value={query()}
        onChange={(v) => query.set(v)}
        placeholder="Search chats"
        accessibilityLabel="Search chats"
        trailing={<If when={!query()}><Kbd variant="plain">⌘K</Kbd></If>}
      />
    </View>
  )
}
```

### On colored surfaces

On a solid primary surface, surface="inverse" draws only an edge, with no fill, and uses the button’s foreground color. surface="raised" is a raised keycap, 24 tall with its own card fill, for a search entry with a translucent fill. surface="chrome" is for controls on a translucent fill that darkens on hover and press (the command palette entry); its text is one step darker, so it stays readable on the darkest fill.

```tsx
import { Text, View } from 'nsh'
import { Kbd, TEXT_SIZE } from 'nacre-ui'

export function KbdSurfaces() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <View class="h-7 px-3 rounded-lg bg-primary flex-row items-center gap-2">
        <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>Send</Text>
        <Kbd surface="inverse">⌘↩</Kbd>
      </View>
      <View class="h-9 pl-3 pr-1.5 rounded-lg bg-fill-subtle flex-row items-center gap-6">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Go to any page</Text>
        <Kbd surface="raised">⌘K</Kbd>
      </View>
      <View class="h-7 pl-3 pr-2 rounded-full bg-fill-subtle flex-row items-center gap-6">
        <Text class={`${TEXT_SIZE.small} text-text-secondary`}>Search or run a command</Text>
        <Kbd surface="chrome">⌘K</Kbd>
      </View>
    </View>
  )
}
```

## Accessibility

- A keycap is plain text that screen readers read character by character; the sentence should spell out the action (“Press ⌘K to search chats”).

## Do / Don’t

**Do**

- Use macOS symbols (⌘ ⇧ ⌥ ⌃)
- One keycap per combination
- Use the shortcut prop on icon buttons and menu items

**Don’t**

- Put a shortcut in a button’s text
- Split each modifier into its own keycap

## API

### Kbd

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` * | `string` | — | Key names, using macOS symbols. Write a combination in a single keycap (⇧⌘E). |
| `variant` | `KbdVariant` | `'outlined'` | `outlined` has a 1 pt thin border. `plain` has no border, for use inside a control that already has its own boundary (the right end of a search box). |
| `surface` | `'default' \| 'inverse' \| 'raised' \| 'chrome'` | `'default'` | The kind of background it sits on. `default` is pages, cards and popovers. `inverse` is a solid primary fill: border and text use the button’s foreground color, with no background. `raised` is a lifted keycap, 24 high, with its own card background and close shadow. `chrome` is for controls with a translucent fill that deepens further on hover and press (CommandTrigger): the text is one step darker and stays legible at the darkest. |
| `bare` | `boolean` | — | Deprecated. Use `variant="plain"`. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier, set on the keycap. |

\* required

## Related

- IconButton (icon-button)
- DropdownMenu (dropdown-menu)
- Tooltip (tooltip)
