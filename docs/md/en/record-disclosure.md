# RecordDisclosure

> One expandable item in a record list (calls, voicemails, chats, tickets): no card, a hairline between items; the head is a main line + a trailing status + a chevron, with an optional meta line and summary line, and the content mounts on first expand.

Status: experimental, Components: RecordDisclosure, joinRecordParts

## Import

```tsx
import { RecordDisclosure, joinRecordParts } from 'nacre-ui'
```

## Usage

Pass the main line as an array of parts, which the component separates with separator dots; join the meta with joinRecordParts (parts are joined with the locale’s comma); put the status in status (Tag dot) and expand one item at a time.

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
          status={<Tag variant="dot" tone={call.talked ? 'success' : 'destructive'} label={call.status} />}
          expanded={open() === call.id}
          onToggle={() => open.set(open() === call.id ? null : call.id)}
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

pending: while the details are on their way the item stays closed and the chevron turns into a loader, then it opens at full height in one go instead of growing a skeleton first.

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
        status={<Tag variant="dot" tone="success" label="Connected" />}
        pending={!ready()}
        expanded={expanded()}
        onToggle={() => {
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
- Pass pending when the content has to load

**Don’t**

- Wrap it in another card
- Put colored tags on the main line (use one dot in the status lane)
- Put long lists in the content without a max height (use ScrollArea)

## API

### RecordDisclosure

| Prop | Type | Default | Description |
|---|---|---|---|
| `expanded` * | `boolean` | — |  |
| `onToggle` * | `() => void` | — |  |
| `title` * | `readonly RecordPart[] \| JSX.Element` | — | 主行：片段数组按前景色常规字重的小字排、用分隔圆点隔开（时间、类型、渠道），空片段滤掉，每段各自截断；要可复制的单号这类自定义内容时传节点 |
| `status` | `JSX.Element` | — | 行尾状态（`Tag variant="dot"`），在箭头左边，不收缩 |
| `meta` | `PartedText \| JSX.Element` | — | 主行下的元信息（时长、客服）：文字或分段数组按 caption 说明色单行截断，各段用分隔圆点连起来；节点原样放 |
| `summary` | `string \| JSX.Element` | — | 摘要（小记、诉求）：字符串用次级色（比主行浅、比元信息深）单行截断，节点原样放 |
| `pending` | `boolean` | — | 展开后的内容等数据中：保持收起，行尾箭头换成加载图标，到了再一次展开到位 |
| `children` | `JSX.Element` | — | 展开内容：第一次展开才挂载，收起后留着（播放器、滚动位置不丢） |
| `accessibilityLabel` | `string` | — | 头部的读屏名；不给时读行内文字 |
| `testID` | `string` | — |  |
| `toggleTestID` | `string` | — | 头部（展开按钮）的 testID |
| `pendingTestID` | `string` | — | 加载图标的 testID |
| `viewRef` | `(node: ViewRef) => void` | — |  |
| `class` | `string` | — |  |
| `classList` | `Record<string, boolean \| null \| undefined>` | — |  |

\* required

### joinRecordParts

(see the source)

## Related

- Disclosure (disclosure)
- Divider (divider)
