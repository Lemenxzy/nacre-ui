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
import { Avatar, SwipeRow, TEXT_SIZE, closeSwipeRows, SeparatedText } from 'nacre-ui'

export function SwipeRowUsage() {
  const people = signal([
    { id: 'a', name: 'Amy Chen', note: 'Call back by Friday' },
    { id: 'b', name: 'Ben Ito', note: 'Documents submitted' },
    { id: 'c', name: 'Cara Lin', note: 'Waiting for confirmation' },
  ])
  const flagged = signal<string[]>([])
  return (
    <View class="bg-card">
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
          <View testID={`swipe-row-${person.id}`} class="h-16 px-4 flex-row items-center gap-3" onPress={() => closeSwipeRows()}>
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

## Accessibility

- The actions are also exposed as screen reader custom actions named by label, so they don’t depend on the gesture.
- While closed, the button layer is hidden from screen readers; it enters the tree once the row is open.

## Do / Don’t

**Do**

- Wire the list’s onScrollDragStart to closeSwipeRows() so scrolling closes an open row
- Call closeSwipeRows() first in the row’s own press handler and stop if it returns true, so the press only closes
- Keep to three actions or fewer, destructive on the right
- Set shift to the distance from the row start to the text start plus a margin, so the row body only gives up its avatar

**Don’t**

- Make a swipe the only way to reach an action (it must also be in the detail or a long press menu)
- Put a horizontal scroller inside SwipeRow

## API

### SwipeRow

| Prop | Type | Default | Description |
|---|---|---|---|
| `rowKey` * | `string` | — | 行的标识；同一时刻只有一行展开，列表复用格子时换了 key 的行直接归位 |
| `actions` * | `SwipeRowAction[]` | — |  |
| `shift` * | `number` | — | 展开时行身左移的距离（行首到文字起点再留出边距）：按钮从右缘盖上来，行身只让出这一截，其余内容仍可见 |
| `testID` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* required

### closeSwipeRows

(see the source)

## Related

- List (list)
- DropdownMenu (dropdown-menu)
