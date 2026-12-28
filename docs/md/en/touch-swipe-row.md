# Swipe row SwipeRow

> A phone list row that reveals trailing actions on a left swipe: the buttons slide in over the right edge and the row body only moves out of the way of its leading avatar. It binds horizontal drags only, so vertical gestures still scroll the list, and only one row is open at a time.

Status: experimental, Components: SwipeRow, closeSwipeRows

## Import

```tsx
import { SwipeRow, closeSwipeRows } from 'nacre-ui'
```

## Swipe to reveal actions

Release past half of the total button width to open; otherwise the row springs back. Pressing a button closes the row and then runs the action. Swiping another row, scrolling the list, or tapping an open row’s content closes it.

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, SwipeRow, TEXT_SIZE, closeSwipeRows, SeparatedText, joinText } from 'nacre-ui'

export function SwipeRowUsage() {
  const people = signal([
    { id: 'a', name: 'Amy Chen', note: 'Call back by Friday' },
    { id: 'b', name: 'Ben Ito', note: 'Documents submitted' },
    { id: 'c', name: 'Cara Lin', note: 'Waiting for confirmation' },
  ])
  const flagged = signal<string[]>([])
  return (
    <View class="bg-card rounded-xl overflow-hidden">
      {people().map((person) => (
        <SwipeRow
          rowKey={person.id}
          shift={64}
          testID={`swipe-${person.id}`}
          actions={[
            { key: 'flag', label: flagged().includes(person.id) ? 'Unflag' : 'Flag', tone: 'brand', onPress: () => flagged.update((ids) => (ids.includes(person.id) ? ids.filter((id) => id !== person.id) : [...ids, person.id])) },
            { key: 'delete', label: 'Delete', tone: 'destructive', onPress: () => people.update((list) => list.filter((p) => p.id !== person.id)) },
          ]}
        >
          <View testID={`swipe-row-${person.id}`} role="button" accessibilityLabel={joinText([person.name, flagged().includes(person.id) ? 'Flagged' : null, person.note])}
            class="h-16 px-4 flex-row items-center gap-3" onPress={() => closeSwipeRows()}>
            <Avatar name={person.name} />
            <View class="flex-1 min-w-0">
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{person.name}</Text>
              <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground`} parts={[flagged().includes(person.id) ? 'Flagged' : null, person.note]} />
            </View>
          </View>
        </SwipeRow>
      ))}
    </View>
  )
}
```

## Examples

### Three tones and an unavailable action

The first row passes defaultOpen and starts open. Its buttons are gray, the brand color and red, each a step darker while pressed. Swipe the second row to the left: End is disabled, so it is dimmed and can’t be pressed.

```tsx
import { Text, View } from 'nsh'
import { Avatar, SwipeRow, TEXT_SIZE, closeSwipeRows, joinText } from 'nacre-ui'

export function SwipeRowOpen() {
  const noop = () => {}
  const row = (id: string, name: string, note: string) => (
    <View testID={`swipe-body-${id}`} role="button" accessibilityLabel={joinText([name, note])} class="h-16 px-4 flex-row items-center gap-3" onPress={() => closeSwipeRows()}>
      <Avatar name={name} />
      <View class="flex-1 min-w-0">
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{name}</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{note}</Text>
      </View>
    </View>
  )
  const actions = (locked: boolean) => [
    { key: 'more', label: 'More', onPress: noop },
    { key: 'pending', label: 'To do', tone: 'brand' as const, onPress: noop },
    { key: 'end', label: 'End', tone: 'destructive' as const, disabled: locked, onPress: noop },
  ]
  return (
    <View class="bg-card rounded-xl overflow-hidden">
      <SwipeRow rowKey="open" testID="swipe-open" defaultOpen shift={64} actions={actions(false)}>
        {row('open', 'Chen Zhiyuan', 'Deposit not received')}
      </SwipeRow>
      <SwipeRow rowKey="locked" testID="swipe-locked" shift={64} actions={actions(true)}>
        {row('locked', 'Zhou Kexin', 'Handled by tier 2, can’t be ended here')}
      </SwipeRow>
    </View>
  )
}
```

## Accessibility

- The actions are also exposed as screen reader custom actions named by label, so they don’t depend on the gesture.
- While closed, the button layer is hidden from screen readers and out of reach of an external keyboard. It enters the tree once the row is open.
- Give the row body role="button" and a name that says whose row it is.

## Do / Don’t

**Do**

- Wire the list’s onScrollDragStart to closeSwipeRows() so scrolling closes an open row
- Call closeSwipeRows() first in the row’s own press handler and stop if it returns true, so the press only closes
- Keep to three actions or fewer, destructive on the right
- Set shift to the distance from the row start to the text start plus a margin, so the row body only gives up its avatar
- Let the card or page behind supply the background instead of filling the row body

**Don’t**

- Make a swipe the only way to reach an action (it must also be in the detail or a long press menu)
- Put a horizontal scroller inside SwipeRow

## API

### SwipeRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `rowKey` * | `string` | — | Identity of the row. Only one row is open at a time, and when a list reuses a cell, a row whose key changed snaps back. |
| `actions` * | `SwipeRowAction[]` | — | The actions revealed, from left to right, no more than three. |
| `shift` * | `number` | — | How far the row body moves left when open (from the start of the row to where the text begins, plus some margin): the buttons cover it from the right edge, the row only gives up this much, and the rest of the content stays visible. |
| `defaultOpen` | `boolean` | — | Open when mounted (for first-time guidance). Read only once, at creation. |
| `class` | `string` | — | Layout classes for the root (margin). They don’t change colors. |
| `testID` | `string` | — | Test identifier for the row body. Buttons are `${testID}-${action.key}`. |
| `children` * | `JSX.Element` | — | Content of the row, with its own role, accessible name and press handling. The fill follows the container, so there is no need to set one. |

\* required

### closeSwipeRows

(see the source)

## Related

- List (list)
- DropdownMenu (dropdown-menu)
