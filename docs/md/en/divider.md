# Divider

> A 1pt line in the border color that separates groups within one block of content; horizontal by default and filling the width, or vertical and filling the height. Separate blocks from each other with whitespace, not lines.

Status: stable, Components: Divider

## Import

```tsx
import { Divider } from 'nacre-ui'
```

## Usage

Horizontal: the parent sets the width and the line fills it; the spacing above and below comes from the parent’s gap.

```tsx
import { Text, View } from 'nsh'
import { Divider, TEXT_SIZE } from 'nacre-ui'

export function DividerUsage() {
  return (
    <View class="w-80 max-w-full gap-3">
      <Text class={`${TEXT_SIZE.small} text-foreground`}>Ongoing chats</Text>
      <Divider testID="demo-divider-h" />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>Ended chats</Text>
    </View>
  )
}
```

## Examples

### Vertical

vertical: separates two groups of actions in a toolbar; without length its height follows the parent row (which needs a definite height); with length (sm 12, md 16) it has a fixed height and is centered in the row.

```tsx
import { View } from 'nsh'
import { Divider, IconButton } from 'nacre-ui'

export function DividerVertical() {
  return (
    <View class="h-7 flex-row items-center gap-2">
      <IconButton icon="copy" size="sm" label="Copy" />
      <IconButton icon="reply" size="sm" label="Quote reply" />
      <Divider testID="demo-divider-v" vertical />
      <IconButton icon="trash" size="sm" label="Revoke" />
    </View>
  )
}
```

### Fixed length

When the parent row is taller than the line (a title bar, a toolbar), pass length: the line has a fixed length and is centered in the row.

```tsx
import { View } from 'nsh'
import { Divider, IconButton } from 'nacre-ui'

export function DividerFixed() {
  return (
    <View class="h-10 flex-row items-center gap-2">
      <IconButton icon="minus" label="Zoom out" />
      <IconButton icon="plus" label="Zoom in" />
      <Divider testID="demo-divider-fixed" vertical length="md" />
      <IconButton icon="trash" label="Delete" />
    </View>
  )
}
```

### Metadata row

Vertical lines separate independent groups of metadata in one row (each with its own icon or action), 12pt tall with length="sm" beside small text; segments of one line of text (person, time, status) use SeparatedText’s separator dots.

```tsx
import { Text, View } from 'nsh'
import { Divider, Icon, TEXT_SIZE } from 'nacre-ui'

export function DividerMeta() {
  return (
    <View class="flex-row items-center gap-2">
      <View class="flex-row items-center gap-1">
        <Icon name="history" size={12} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>11-22 14:05</Text>
      </View>
      <Divider testID="demo-divider-meta" vertical length="sm" />
      <View class="flex-row items-center gap-1">
        <Icon name="globe" size={12} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>Web</Text>
      </View>
      <Divider vertical length="sm" />
      <View class="flex-row items-center gap-1">
        <Icon name="user" size={12} color="muted-foreground" />
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>Chen Zhiyuan</Text>
      </View>
    </View>
  )
}
```

### Groups in a card

A single line separates two groups of fields in one card; don’t draw lines between cards.

```tsx
import { Text, View } from 'nsh'
import { Button, Card, Divider, SectionHeader, TEXT_SIZE, SeparatedText } from 'nacre-ui'

export function DividerInCard() {
  return (
    <Card size="sm">
      <SectionHeader title="Customer info" action={<Button testID="demo-divider-edit" size="sm" variant="outline">Edit</Button>} />
      <View class="gap-1">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Name: Lin Jiayi</Text>
        <SeparatedText parts={['Accounts: HK stocks', 'US stocks']} class={`${TEXT_SIZE.small} text-muted-foreground`} />
      </View>
      <Divider testID="demo-divider-card" />
      <View class="gap-1">
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Last visit: 11-22 14:05</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>Agent: Chen Zhiyuan</Text>
      </View>
    </Card>
  )
}
```

## Accessibility

- Purely decorative and not in the screen reader tree; convey what a group means with a heading or text.

## Do / Don’t

**Do**

- Group within one block of content
- Two orientations: horizontal in lists, vertical in toolbars
- Give a vertical line’s parent row a fixed height (such as h-6)

**Don’t**

- Draw a line between every row (use row spacing or ListBox’s gaps)
- Separate two cards or two areas with a line (use whitespace)
- Write h-px bg-border yourself

## API

### Divider

| Prop | Type | Default | Description |
|---|---|---|---|
| `vertical` | `boolean` | — | Draw a vertical line separating groups within a row. Without it the line is horizontal and fills the parent’s width. |
| `length` | `'sm' \| 'md'` | — | Fixed length of a vertical line: `sm` 12 (small-text metadata rows), `md` 16 (button rows), centered vertically in the parent row. Without it the line fills the parent row’s height. |
| `class` | `string` | — | Layout classes (outer margin, self). Does not change colors. |
| `testID` | `string` | — | Test identifier, set on the line. |

\* required

## Related

- Card (card)
- List (list)
