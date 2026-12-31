# Icon

> Line icons in five sizes (12 / 14 / 16 / 18 / 20, 16 by default); pass a token name for the color. Valid names are the keys of ICONS (IconName). For states such as error, warning, success and info use StatusIcon, or StatusText for an icon with one line of text, rather than picking an icon yourself. Use IconBadge for leading type indicators. For icon buttons use IconButton, which requires a name.

Status: stable, Components: Icon, StatusIcon, StatusText, IconBadge

## Import

```tsx
import { Icon, StatusIcon, StatusText, IconBadge } from 'nacre-ui'
```

## Usage

An icon next to text is decorative: give it no accessibilityLabel, and screen readers read only the text.

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre-ui'

export function IconUsage() {
  return (
    <View class="flex-row items-center gap-1.5">
      <Icon name="bell" size={14} color="muted-foreground" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>New message alerts</Text>
    </View>
  )
}
```

## Examples

### Type badges

Use 32pt badges for notifications, 24pt for transfer targets, and 36pt for qualifications. The small round version also accepts a custom icon renderer. Supply a label when the badge conveys meaning on its own.

```tsx
import { View } from 'nsh'
import { Icon, IconBadge } from 'nacre-ui'

export function IconBadges() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconBadge testID="icon-badge-alert" tone="warning" icon="warning-filled" accessibilityLabel="Alert" />
      <IconBadge testID="icon-badge-done" tone="success" icon="circle-check-filled" accessibilityLabel="Done" />
      <IconBadge testID="icon-badge-failed" tone="destructive" icon="circle-alert-filled" accessibilityLabel="Failed" />
      <IconBadge testID="icon-badge-target" round size="xs" icon={(state) => <Icon name="user" size={state.size} color={state.color} />} />
      <IconBadge testID="icon-badge-certificate" size="lg" icon="building" />
    </View>
  )
}
```

### Sizes

Use only 12 / 14 / 16 / 18 / 20. Use 14 inline with small text and 16 with body text.

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre-ui'

export function IconSizes() {
  return (
    <View class="flex-row items-end gap-4">
      {[12, 14, 16, 18, 20].map((size) => (
        <View class="items-center gap-1.5">
          <Icon name="bell" size={size} color="foreground" />
          <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{String(size)}</Text>
        </View>
      ))}
    </View>
  )
}
```

### Colors

color takes a color token name from theme.json (SVGs are colored with tintColor, which text-* classes don’t reach).

```tsx
import { Text, View } from 'nsh'
import { Icon, TEXT_SIZE } from 'nacre-ui'

export function IconColors() {
  return (
    <View class="gap-2">
      <View class="flex-row items-center gap-1.5">
        <Icon name="building" size={16} color="foreground" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>Business customer</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Icon name="clock" size={16} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>10 minutes ago</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Icon name="star-filled" size={16} color="warning" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>In favorites</Text>
      </View>
    </View>
  )
}
```

### Status icons

StatusIcon picks the shape and color from tone: a triangle for warning, an exclamation mark in a circle for error, a check in a circle for success and an i in a circle for info, so the outline alone tells them apart. Size it to the text beside it: 14 with 12pt text, 16 with 13pt, 20 with a 16pt title. When that text is tinted too, pass beside="toned" so both share one color.

```tsx
import { Text, View } from 'nsh'
import { StatusIcon, TEXT_SIZE } from 'nacre-ui'
import type { StatusTone } from 'nacre-ui'

export function IconStatus() {
  const rows: { tone: StatusTone; text: string }[] = [
    { tone: 'warning', text: 'Queued for over 5 minutes' },
    { tone: 'destructive', text: 'Call failed' },
    { tone: 'success', text: 'Resolved' },
    { tone: 'neutral', text: 'The customer left the chat' },
  ]
  return (
    <View class="gap-2">
      <Each of={rows}>
        {(row) => (
          <View class="flex-row items-center gap-2">
            <StatusIcon tone={row().tone} size={16} />
            <Text class={`${TEXT_SIZE.body} text-foreground`}>{row().text}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### Icon with one line of status

StatusText sits next to a field, a row or a message. When it wraps, the icon stays on the first line. For a note with a fill or actions use Alert. For a result that appears after an action, pass announce so screen readers say it.

```tsx
import { View } from 'nsh'
import { StatusText } from 'nacre-ui'

export function IconStatusText() {
  return (
    <View class="w-70 gap-2">
      <StatusText tone="destructive">Failed to send</StatusText>
      <StatusText tone="warning">Attachments are over 20 MB and may not arrive</StatusText>
      <StatusText tone="success">Connected</StatusText>
      <StatusText tone="info">Update available</StatusText>
      <StatusText tone="neutral" icon="clock">Waiting for confirmation</StatusText>
    </View>
  )
}
```

### All icons

Every name available in ICONS, written under its icon. Use shield for sensitive or protected content and lock for no access or locked items; book for a knowledge base or a set of documents and file for a single file.

```tsx
import { Text, View } from 'nsh'
import { ICONS, Icon, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { IconName } from 'nacre-ui'

export function IconCatalog() {
  const names = Object.keys(ICONS) as IconName[]
  return (
    <View class="gap-3">
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`All icons (${names.length})`}</Text>
      <View class="flex-row flex-wrap gap-2">
        <Each of={names}>
          {(name) => (
            <View class={`${TOUCH ? 'w-36' : 'w-40'} h-16 items-center justify-center gap-1.5 rounded-lg bg-fill-subtle`}>
              <Icon name={name()} size={18} color="foreground" />
              <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{name()}</Text>
            </View>
          )}
        </Each>
      </View>
    </View>
  )
}
```

## Accessibility

- Not in the accessibility tree by default (decorative); pass accessibilityLabel only when the icon carries meaning on its own, and then it is read. StatusIcon takes label for this; leave it out when text says the same.
- Don’t wrap Icon in a button to make it clickable; use IconButton (label required, also used as the tooltip).

## Do / Don’t

**Do**

- Use only 12 / 14 / 16 / 18 / 20
- Use StatusIcon for states, only where the eye has to find them
- Write colors as token names (muted-foreground, warning…)

**Don’t**

- Put a status icon before a dialog title, in a field error or in a retry row
- Rely on an icon alone to carry a meaning instead of text
- Tint icons with the brand color as decoration
- Color icons with text-* classes (it has no effect)

## API

### Icon

| Prop | Type | Default | Description |
|---|---|---|---|
| `name` * | `IconName` | — | Icon name. |
| `size` | `number` | `16` | Side length. Small icons are drawn one step larger on phones: 10 as 12, 12 as 14, 13 to 16 as 16, and larger ones unchanged. |
| `color` | `ColorToken` | `'foreground'` | SVGs are tinted with tintColor, and `text-*` classes do not reach images, so the color takes a token name. |
| `class` | `string` | — | Layout classes (outer margin). Set the color with `color`. |
| `accessibilityLabel` | `string` | — | Accessible name. Omit it when words with the same meaning are next to the icon; the screen reader then skips the icon. |

\* required

### StatusIcon

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` * | `StatusTone` | — | Tone, which picks the shape and the color: neutral for a plain note, info for a reminder, success for done, warning for something to watch, destructive for an error. |
| `size` | `number` | `14` | Matches the text beside it: 14 (the default) with 12pt text, 16 with 13pt text, 20 with a 16pt title. |
| `beside` | `'neutral' \| 'toned'` | `'neutral'` | Color of the text beside it. With neutral text the icon uses a more vivid color; with toned, the text is tinted in the same tone and the icon shares its color. |
| `label` | `string` | — | Accessible name when the icon alone carries the state. Leave it out when text beside it says the same. |
| `testID` | `string` | — | Test identifier. |
| `class` | `string` | — | Layout classes for the root. |

\* required

### StatusText

| Prop | Type | Default | Description |
|---|---|---|---|
| `tone` * | `StatusTone` | — | Shape of the icon and color of the whole line; neutral is the secondary gray. |
| `children` * | `string` | — | One line of status: “Failed to send”, “This can’t be undone”. When it wraps, the icon stays on the first line. |
| `icon` | `IconName` | — | Replaces the icon the tone picks, such as a check for a neutral “Sent”. Keep the default for errors and warnings. |
| `size` | `'xs' \| 'sm'` | `'sm'` | xs uses caption text, sm uses small text. |
| `announce` | `'polite' \| 'assertive' \| 'off'` | `'off'` | How screen readers announce it when it appears or changes. Off by default; use polite for a result that appears after an action. |
| `testID` | `string` | — | Test identifier, placed on the text; the icon is `${testID}-icon`. |
| `class` | `string` | — | Layout classes for the root. |

\* required

### IconBadge

| Prop | Type | Default | Description |
|---|---|---|---|
| `icon` * | `IconName \| IconRender` | — | Icon name. For an icon the library does not have, pass a function that receives the size and color to use. |
| `tone` | `IconBadgeTone` | `'neutral'` | Color expresses status only: a neutral gray fill, or a light success, warning or danger fill. |
| `size` | `'xs' \| 'md' \| 'lg' \| 'sm'` | `'md'` | Named after control sizes: xs is a 24 pt base with a 14 pt icon; md (default) / lg are 32 / 36 pt bases with a 16 pt icon. `'sm'` is the old name of xs (deprecated, use xs); it still works with the same effect. |
| `round` | `boolean` | — | Round base (the avatar position for incoming calls and system messages). Without it, a rounded square. |
| `accessibilityLabel` | `string` | — | Accessible name. Beside text the icon is decorative and needs none; give one only when the icon carries meaning on its own. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `class` | `string` | — | Layout classes for the root (outer margin, positioning). Does not change colors. |
| `testID` | `string` | — | Test identifier for the root. |

\* required

## Related

- IconButton (icon-button)
- Button (button)
