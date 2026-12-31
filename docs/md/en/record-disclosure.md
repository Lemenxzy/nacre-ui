# RecordDisclosure

> One expandable item in a record list (calls, voicemails, chats, tickets): no card, a hairline between items; the head is a main line + a trailing status + a chevron, with an optional meta line and summary line, and the content mounts on first expand.

Status: experimental, Components: RecordDisclosure, joinRecordParts

## Import

```tsx
import { RecordDisclosure, joinRecordParts } from 'nacre-ui'
```

## Usage

Pass title and meta as arrays of parts; the component draws separator dots between them. joinRecordParts is only for building accessibilityLabel, joined with the locale’s comma since dots can’t be read out. Put the status in status (Tag dot) and expand one item at a time.

```tsx
import { Text, View, signal } from 'nsh'
import { RecordDisclosure, Tag, TEXT_SIZE, joinRecordParts } from 'nacre-ui'

const calls = () => [
  {
    id: 'c1',
    title: ['12-09 18:05', 'Inbound', 'Hong Kong hotline'],
    meta: ['3 min 12 s', 'Lin Jiayi'],
    summary: 'The customer sent proof of address; call back after review.',
    status: 'Connected',
    talked: true,
  },
  {
    id: 'c2',
    title: ['12-08 09:40', 'Outbound'],
    meta: ['Waited 41 s', 'Chen Zhiyuan'],
    summary: '',
    status: 'Not connected',
    talked: false,
  },
]

export function RecordDisclosureUsage() {
  const open = signal<string | null>(null)
  return (
    <View class="w-80 max-w-full">
      {calls().map((call) => (
        <RecordDisclosure
          testID={`record-${call.id}`}
          toggleTestID={`record-toggle-${call.id}`}
          accessibilityLabel={joinRecordParts([...call.title, call.status])}
          title={call.title}
          meta={call.meta}
          summary={call.summary}
          status={<Tag variant="status" tone={call.talked ? 'success' : 'destructive'} label={call.status} />}
          expanded={open() === call.id}
          onPress={() => open.set(open() === call.id ? null : call.id)}
        >
          <Text testID={`record-detail-${call.id}`} class={`${TEXT_SIZE.small} text-foreground`}>
            The recording, transcript and notes go here.
          </Text>
        </RecordDisclosure>
      ))}
    </View>
  )
}
```

## Examples

### Wait for data

loading: while the details are on their way the item stays closed and the chevron turns into a loader, then it opens at full height in one go instead of growing a skeleton first.

```tsx
import { Text, View, signal } from 'nsh'
import { RecordDisclosure, Tag, TEXT_SIZE } from 'nacre-ui'

export function RecordDisclosurePending() {
  const expanded = signal(false)
  const ready = signal(false)
  return (
    <View class="w-80 max-w-full">
      <RecordDisclosure
        toggleTestID="record-pending-toggle"
        pendingTestID="record-pending-loader"
        title={['12-07 11:20', 'Inbound']}
        status={<Tag variant="status" tone="success" label="Connected" />}
        loading={!ready()}
        expanded={expanded()}
        onPress={() => {
          expanded.update((v) => !v)
          if (expanded()) setTimeout(() => ready.set(true), 600)
        }}
      >
        <Text testID="record-pending-detail" class={`${TEXT_SIZE.small} text-foreground`}>
          Opens once the details arrive, at full height in one go.
        </Text>
      </RecordDisclosure>
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| Space / Return | Toggle expanded and collapsed |

## Accessibility

- The head’s role is button, and the state reads as expanded / collapsed.
- When the row holds a lot, give accessibilityLabel a short name (time, type, status).

## Do / Don’t

**Do**

- Use it for every record in one list, expanding one at a time
- Write time, type and channel on the main line and duration and agent on the meta line
- Pass loading when the content has to load

**Don’t**

- Wrap it in another card
- Put colored tags on the main line (use one dot in the status lane)
- Put long lists in the content without a max height (use ScrollArea)

## API

### RecordDisclosure

| Prop | Type | Default | Description |
|---|---|---|---|
| `expanded` * | `boolean` | — | Whether it is expanded now, kept by the caller. |
| `onPress` | `() => void` | — | Called when the header is pressed: expand or collapse. |
| `onToggle` | `() => void` | — | Deprecated. Use `onPress`. |
| `title` * | `readonly RecordPart[] \| JSX.Element` | — | Main line: an array of parts is drawn as small text in the foreground color and regular weight, separated by dots (time, type, channel), with empty parts removed and each part truncating on its own. Pass a node for custom content such as a copyable ticket number. |
| `status` | `JSX.Element` | — | Status at the end of the row (`Tag variant="dot"`), to the left of the chevron. It does not shrink. |
| `meta` | `PartedText \| JSX.Element` | — | Metadata under the main line (duration, agent): a string or array of parts is truncated to one line in the muted caption color, with parts joined by dots; a node is placed as is. |
| `summary` | `string \| JSX.Element` | — | Summary (note, request): a string is truncated to one line in the secondary color (lighter than the main line, darker than the metadata); a node is placed as is. |
| `loading` | `boolean` | — | The expanded content is waiting for data: stays collapsed, the chevron at the end of the row becomes a loading icon and the screen reader hears it is busy. When the data arrives it expands in one step. |
| `pending` | `boolean` | — | Deprecated. Use `loading`. |
| `children` | `JSX.Element` | — | Expanded content: mounted on first expand and kept after collapsing (the player and scroll position survive). |
| `accessibilityLabel` | `string` | — | Accessible name of the header. Without it the text in the row is read. |
| `testID` | `string` | — | Test identifier. |
| `toggleTestID` | `string` | — | Test identifier for the header (the expand button). |
| `pendingTestID` | `string` | — | Test identifier for the loading icon. |
| `viewRef` | `(node: ViewRef) => void` | — | Receives the root node, to scroll to this record. |
| `class` | `string` | — | Layout classes for the root. |
| `classList` | `Record<string, boolean \| null \| undefined>` | — | Layout classes added by condition. |

\* required

### joinRecordParts

(see the source)

## Related

- Disclosure (disclosure)
- Divider (divider)
