# Presence

> An agent’s Online / Break / Offline status: PresenceDot is an 8pt dot (it can sit on an avatar), and Pill is a capsule with a dot and text; a Pill without a status is a plain-text group or skill tag.

Status: stable, Components: PresenceDot, Pill

## Import

```tsx
import { PresenceDot, Pill } from 'nacre-ui'
```

## Usage

```tsx
import { Text, View } from 'nsh'
import { Pill, PresenceDot, TEXT_SIZE } from 'nacre-ui'

export function PresenceUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <PresenceDot kind="online" accessibilityLabel="Online" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>Lin Jiayi</Text>
      <Pill label="HK account opening" />
    </View>
  )
}
```

## Examples

### Dots

Five kinds: online / break / offline / neutral / error; offline is a hollow ring, so color isn’t the only cue; error means signed in but not receiving routed work (dispatch paused after a missed call), a solid red dot, not the hollow offline ring. When the same text is already next to it, leave the dot unnamed.

```tsx
import { Text, View } from 'nsh'
import { PresenceDot, TEXT_SIZE } from 'nacre-ui'

export function PresenceDots() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="online" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Online</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="break" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Break</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="offline" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Offline</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="neutral" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Unknown</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <PresenceDot kind="error" />
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Dispatch paused</Text>
      </View>
    </View>
  )
}
```

### Pills

With kind, a Pill is a status dot plus text; without kind, it’s a plain-text capsule for an agent’s groups and skills. Text longer than 160 truncates; hover to read all of it.

```tsx
import { View } from 'nsh'
import { Pill } from 'nacre-ui'

export function PresencePills() {
  return (
    <View class="gap-2">
      <View class="flex-row flex-wrap items-center gap-2">
        <Pill kind="online" label="Online" />
        <Pill kind="break" label="Break" />
        <Pill kind="offline" label="Offline" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Pill label="Hong Kong team" />
        <Pill label="US stock trading" />
        <Pill label="High-net-worth desk" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Pill kind="error" label="Dispatch paused" />
        <Pill kind="neutral" label="Unknown" />
        <Pill label="Hong Kong private wealth advisory priority line" />
      </View>
    </View>
  )
}
```

### Inverse surface

On a solid primary surface, use surface="inverse": a 1pt edge with no fill, and text in that surface’s foreground color.

```tsx
import { Text, View } from 'nsh'
import { Pill, TEXT_SIZE } from 'nacre-ui'

export function PresenceInverse() {
  return (
    <View class="flex-row items-center gap-2">
      <View class="h-7 px-2 rounded-lg bg-primary flex-row items-center gap-1.5">
        <Pill testID="presence-pill-inverse" surface="inverse" label="Priority" />
        <Text class={`${TEXT_SIZE.small} font-medium text-primary-foreground`}>Pending</Text>
      </View>
      <View class="h-7 px-2 rounded-lg border border-border flex-row items-center gap-1.5">
        <Pill testID="presence-pill-default" label="Priority" />
      </View>
    </View>
  )
}
```

### On an avatar

variant="overlay" enlarges the dot to 12 (8 with size="sm", for avatars of 24 or less) and puts a gap around it in the color of the surface it sits on, so it reads as the Avatar’s badge at the bottom right. Card, dialogs, menus and the icon rail report their own color, and inside a ListRow the gap follows the row when it is hovered or selected; report a surface you draw yourself with SurfaceToneContext, and give the gap its own style with ChromeFillContext when the rail’s color changes.

```tsx
import { View } from 'nsh'
import { Avatar, PresenceDot } from 'nacre-ui'

export function PresenceOnAvatar() {
  return (
    <View class="flex-row items-center gap-3">
      <Avatar name="Lin Jiayi" size={36} badge={<PresenceDot variant="overlay" kind="online" accessibilityLabel="Online" />} />
      <Avatar name="Chen Zhiyuan" size={36} badge={<PresenceDot variant="overlay" kind="break" accessibilityLabel="Break" />} />
      <Avatar name="Wang Simin" size={36} badge={<PresenceDot variant="overlay" kind="offline" accessibilityLabel="Offline" />} />
      <Avatar name="Zhou Yutong" size={24} badge={<PresenceDot variant="overlay" size="sm" kind="online" accessibilityLabel="Online" />} />
    </View>
  )
}
```

## Accessibility

- Give a PresenceDot an accessibilityLabel (“Online”) when it stands alone or sits on an avatar. When the same text is next to it, leave it unnamed: it stays out of the screen reader tree and nothing is read twice.
- A Pill reads its text; the status dot isn’t read separately.

## Do / Don’t

**Do**

- Distinguish dots by shape as well as color (offline is hollow)
- Use variant="overlay" when it sits on an avatar
- Use Pill for people, skills and groups

**Don’t**

- Use it for business status (use Tag)
- Leave a standalone dot with neither text nor a name

## API

### PresenceDot

| Prop | Type | Default | Description |
|---|---|---|---|
| `kind` * | `PresenceKind` | — | Status: `online` solid, `break` half filled, `offline` hollow ring, `neutral` gray dot (needs text beside it), `error` red dot with a horizontal bar. |
| `accessibilityLabel` | `string` | — | Accessible name (“Online”). Required when the dot appears alone or overlaid on an avatar; omit it when the same words are already written next to it, so they are not read twice. |
| `variant` | `'plain' \| 'overlay'` | `'plain'` | `plain` is an 8 pt dot beside text. `overlay` sits on an avatar: the dot is one step larger, with a ring around it in the same color as the surface it is on. |
| `size` | `'sm' \| 'md'` | `'md'` | Dot size when it sits on an avatar, scaled to the avatar at about a third of its diameter, like macOS and Slack. md is a 12 pt dot with a 2 pt ring for avatars of 32 and up; sm is an 8 pt dot with a 1.5 pt ring for avatars of 24 and below, such as your own avatar in the rail. A `plain` dot is always 8 pt. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `ring` | `boolean` | — | Deprecated. Use `variant="overlay"`. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier. |

\* required

### Pill

| Prop | Type | Default | Description |
|---|---|---|---|
| `kind` | `PresenceKind` | — | Status dot before the text, with the same values as `PresenceDot`. Without it there is no dot. |
| `label` * | `string` | — | Text in the pill, one line, truncated when it does not fit, with the full text on hover. |
| `surface` | `'default' \| 'inverse'` | `'default'` | The kind of background it sits on. `default` is pages and cards. `inverse` is a solid primary fill: no background, a 1 pt border and foreground-color text. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | Test identifier. |

\* required

## Related

- Avatar (avatar)
- Tag (tag)
