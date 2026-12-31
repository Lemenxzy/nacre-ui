# 记录条 RecordDisclosure

> 记录列表里可展开的一条（通话、留言、会话、工单）：不套卡，条与条之间一条发丝线；头部是主行 + 行尾状态 + 箭头，可选元信息行与摘要行，内容第一次展开才挂载。

状态：experimental，组件：RecordDisclosure、joinRecordParts

## 引入

```tsx
import { RecordDisclosure, joinRecordParts } from 'nacre-ui'
```

## 用法

主行 title 和元信息 meta 都传片段数组，组件在中间画分隔圆点；joinRecordParts 只用来拼 accessibilityLabel（读屏念不出圆点，用当前语言的逗号隔开）。状态放 status（Tag dot），一次只展开一条。

```tsx
import { Text, View, signal } from 'nsh'
import { RecordDisclosure, Tag, TEXT_SIZE, joinRecordParts } from 'nacre-ui'

const calls = () => [
  {
    id: 'c1',
    title: ['12-09 18:05', '呼入', '香港热线'],
    meta: ['3 分 12 秒', '林嘉怡'],
    summary: '客户已补交地址证明，待审核后回电。',
    status: '已接通',
    talked: true,
  },
  {
    id: 'c2',
    title: ['12-08 09:40', '呼出'],
    meta: ['等待 41 秒', '陈智源'],
    summary: '',
    status: '未接通',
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
            录音、转写与小记放在这里。
          </Text>
        </RecordDisclosure>
      ))}
    </View>
  )
}
```

## 示例

### 等数据再展开

loading：展开后详情还没到时保持收起，箭头换成加载图标，到了再一次展开到位，不先撑骨架再跳。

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
        title={['12-07 11:20', '呼入']}
        status={<Tag variant="status" tone="success" label="已接通" />}
        loading={!ready()}
        expanded={expanded()}
        onPress={() => {
          expanded.update((v) => !v)
          if (expanded()) setTimeout(() => ready.set(true), 600)
        }}
      >
        <Text testID="record-pending-detail" class={`${TEXT_SIZE.small} text-foreground`}>
          详情到了才展开，高度一次到位。
        </Text>
      </RecordDisclosure>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Space / Return | 切换展开收起 |

## 无障碍

- 头部 role 是 button，展开态读作 expanded / collapsed。
- 行内内容多时给 accessibilityLabel 一个简短的读屏名（时间、类型、状态）。

## 该用 / 不该用

**该用**

- 同一列表里的记录都用它，一次只展开一条
- 主行写时间、类型、渠道，元信息写时长、客服
- 展开内容要取数时传 loading

**不该用**

- 再套一层卡片
- 主行里放彩色标签（用状态 lane 放一个 dot）
- 展开内容不限高地放长列表（用 ScrollArea 限高）

## API

### RecordDisclosure

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `expanded` * | `boolean` | — | 现在是不是展开着；由调用方存 |
| `onPress` | `() => void` | — | 按下头部：展开或收起 |
| `onToggle` | `() => void` | — | 旧名，改用 `onPress`；两个都给时以 onPress 为准。 |
| `title` * | `readonly RecordPart[] \| JSX.Element` | — | 主行：片段数组按前景色常规字重的小字排、用分隔圆点隔开（时间、类型、渠道），空片段滤掉，每段各自截断；要可复制的单号这类自定义内容时传节点 |
| `status` | `JSX.Element` | — | 行尾状态（`Tag variant="dot"`），在箭头左边，不收缩 |
| `meta` | `PartedText \| JSX.Element` | — | 主行下的元信息（时长、客服）：文字或分段数组按 caption 说明色单行截断，各段用分隔圆点连起来；节点原样放 |
| `summary` | `string \| JSX.Element` | — | 摘要（小记、诉求）：字符串用次级色（比主行浅、比元信息深）单行截断，节点原样放 |
| `loading` | `boolean` | — | 展开后的内容等数据中：保持收起，行尾箭头换成加载图标，读屏报忙；到了再一次展开到位 |
| `pending` | `boolean` | — | 旧名，改用 `loading`；两个都给时以 loading 为准。 |
| `children` | `JSX.Element` | — | 展开内容：第一次展开才挂载，收起后留着（播放器、滚动位置不丢） |
| `accessibilityLabel` | `string` | — | 头部的读屏名；不给时读行内文字 |
| `testID` | `string` | — | 测试用的标识 |
| `toggleTestID` | `string` | — | 头部（展开按钮）的 testID |
| `pendingTestID` | `string` | — | 加载图标的 testID |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到根节点，用来滚动到这一条 |
| `class` | `string` | — | 根节点的布局类 |
| `classList` | `Record<string, boolean \| null \| undefined>` | — | 按条件加的布局类 |

\* 必填

### joinRecordParts

（见源码）

## 相关

- 展开收起 Disclosure（disclosure）
- 分隔线 Divider（divider）
