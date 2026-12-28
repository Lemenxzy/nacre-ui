# Badge

> A count of unread and pending items: 0 shows nothing, and anything over 99 shows 99+. It can also be a single dot that says whether there is something, not how many. When you only need the formatted text (window title, Dock badge), use formatBadge(count).

Status: stable, Components: Badge

## Import

```tsx
import { Badge } from 'nacre-ui'
```

## Usage

```tsx
import { Text, View, signal } from 'nsh'
import { Badge, Button, TEXT_SIZE } from 'nacre-ui'

export function BadgeUsage() {
  const unread = signal(3)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Text class={`${TEXT_SIZE.body} text-foreground`}>Chats</Text>
      <Badge count={unread()} accessibilityLabel={`${unread()} unread messages`} />
      <Button size="xs" onPress={() => unread.update((n) => n + 1)}>
        New message
      </Button>
      <Button size="xs" variant="ghost" onPress={() => unread.set(0)}>
        Mark all as read
      </Button>
    </View>
  )
}
```

## Examples

### Counts

A soft-filled capsule 18 high; 0 renders nothing at all, and over 99 shows 99+. A count present at mount plays no entrance; after that it fades in when going from 0 to a count, and shrinks and fades out when it returns to zero.

```tsx
import { View } from 'nsh'
import { Badge } from 'nacre-ui'

export function BadgeCounts() {
  return (
    <View class="flex-row items-center gap-3">
      <Badge count={3} />
      <Badge count={28} />
      <Badge count={128} />
      <Badge count={0} />
    </View>
  )
}
```

### Looks and tones

From left to right: soft (the default), solid and plain. brand is for unread items, neutral for counts that aren’t urgent, and destructive only for errors and failures. plain is just a gray number.

```tsx
import { Text, View } from 'nsh'
import { Badge, TEXT_SIZE } from 'nacre-ui'

export function BadgeTones() {
  const tones = () => [
    { tone: 'brand' as const, label: 'Unread' },
    { tone: 'neutral' as const, label: 'Pending' },
    { tone: 'destructive' as const, label: 'Failed' },
  ]
  return (
    <View class="gap-2">
      <Each of={tones()} key={(t) => t.tone}>
        {(t) => (
          <View class="flex-row items-center gap-3">
            <Text class={`w-14 ${TEXT_SIZE.small} text-muted-foreground`}>{t().label}</Text>
            <View class="w-9 items-start"><Badge tone={t().tone} count={12} /></View>
            <View class="w-9 items-start"><Badge variant="solid" tone={t().tone} count={12} /></View>
            <If when={t().tone === 'neutral'}><Badge variant="plain" tone="neutral" count={12} /></If>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### On an icon corner

variant="overlay" shows an 8pt dot at the icon’s top right with a gap around it in the color of the surface under the icon. In the collapsed desktop sidebar, items and the notification bell switch to a 6pt dot clear of the icon. Screen readers read accessibilityLabel or, if it’s missing, the count.

```tsx
import { View } from 'nsh'
import { Badge, Icon } from 'nacre-ui'

export function BadgeRing() {
  return (
    <View class="flex-row items-center gap-6">
      <View>
        <Icon name="chat" size={18} color="muted-foreground" />
        <View class="absolute -top-0.5 -right-0.5">
          <Badge variant="overlay" count={5} accessibilityLabel="5 unread messages" />
        </View>
      </View>
      <View>
        <Icon name="bell" size={18} color="muted-foreground" />
        <View class="absolute -top-0.5 -right-0.5">
          <Badge variant="overlay" count={128} accessibilityLabel="128 unread notifications" />
        </View>
      </View>
    </View>
  )
}
```

### Screen reader wording

accessibilityLabel gives screen readers a full phrase (“3 pending messages”); without it, only the number is read.

```tsx
import { Text, View } from 'nsh'
import { Badge, TEXT_SIZE } from 'nacre-ui'

export function BadgeLabel() {
  return (
    <View class="w-55 max-w-full gap-2">
      <View class="flex-row items-center justify-between">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>Messages</Text>
        <Badge count={3} accessibilityLabel="3 pending messages" />
      </View>
      <View class="flex-row items-center justify-between">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>Cases</Text>
        <Badge count={12} accessibilityLabel="12 pending cases" />
      </View>
    </View>
  )
}
```

### Dot

variant="dot" is an 8pt solid dot that says “something is here” without saying how many; size="xs" is 6pt, for a dot next to status text such as recording or an active call. brand (the default) means new content not yet seen, destructive a problem to handle, and success something in progress. Color alone isn’t enough: when two kinds of dot can appear together, write the meaning next to them. The caller decides when to show the dot. Use PresenceDot for agent availability.

```tsx
import { Text, View } from 'nsh'
import { Badge, TEXT_SIZE } from 'nacre-ui'

export function BadgeDot() {
  return (
    <View class="w-60 max-w-full gap-2">
      <View class="flex-row items-center gap-1.5">
        <Badge variant="dot" tone="destructive" size="xs" testID="badge-dot-recording" />
        <Text class={`${TEXT_SIZE.small} text-destructive-text`}>Recording</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <Badge variant="dot" tone="success" size="xs" />
        <Text class={`${TEXT_SIZE.small} text-foreground`}>On a call</Text>
      </View>
      <View class="flex-row items-center gap-2">
        <Text class={`flex-1 ${TEXT_SIZE.small} text-foreground`}>System maintenance notice</Text>
        <Badge variant="dot" testID="badge-dot-unread" accessibilityLabel="Unread" />
      </View>
      <View class="flex-row items-center gap-2">
        <Text class={`flex-1 ${TEXT_SIZE.small} text-foreground`}>Lin Jiayi</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>QC reminder</Text>
        <Badge variant="dot" tone="destructive" testID="badge-dot-qc" />
      </View>
    </View>
  )
}
```

## Accessibility

- Reads the number by default; in the sidebar and tabs, use accessibilityLabel for the full phrase (“12 unread messages”).
- A count of 0 is not in the screen reader tree.
- Give a standalone dot an accessibilityLabel (“Unread”). Leave it unnamed next to the same text, so it is read once.

## Do / Don’t

**Do**

- Show nothing for 0, and 99+ above 99
- Use the same badge for unread and pending
- Spell it out for screen readers
- Use variant="dot" when a row only needs “there is something”
- Write the meaning next to dots of different colors

**Don’t**

- Put non-numeric content in it (use Tag)
- Show a number when you only mean “there’s something new” (use IconButton’s dot)
- Use a dot for agent availability (use PresenceDot)
- Hand-write a w-2 h-2 rounded-full dot

## API

### Badge

| Prop | Type | Default | Description |
|---|---|---|---|
| `count` | `number` | `0` | Count; 0 is not shown. `dot` ignores it. With `overlay`, when given, the dot shows if the count is above 0 and the screen reader says the number; when omitted, the caller controls visibility. |
| `variant` | `BadgeVariant` | `'soft'` | The look of the count, or a dot instead. Inside a collapsed sidebar it becomes `overlay` automatically. |
| `tone` | `BadgeTone \| BadgeDotTone` | `'brand'` | Color tone. Color alone cannot tell two dots apart, so put text next to them (`success` is for dots only; a count given it is drawn as brand). |
| `size` | `'xs' \| 'sm'` | `'sm'` | Dot size: sm is an 8 pt reminder dot; xs is 6 pt, placed next to a timer or status text. Counts ignore it. |
| `accessibilityLabel` | `string` | — | The full phrase the screen reader says (“3 pending messages”). Without it a count is read as just the number. Required when a dot appears alone; omit it when the same words are already written next to it, so they are not read twice. |
| `label` | `string` | — | Deprecated. Use `accessibilityLabel`. |
| `dot` | `boolean` | — | Deprecated. Use `variant="dot"`. |
| `ring` | `boolean` | — | Deprecated. Use `variant="overlay"`. |
| `class` | `string` | — | Layout classes for the root. |
| `testID` | `string` | — | testID of the root. A dot also has `${testID}-fill`, and when overlaid the outer ring is `${testID}-ring`. |

\* required

## Related

- IconButton (icon-button)
- Tag (tag)
- Sidebar (sidebar)
- Presence (presence)
