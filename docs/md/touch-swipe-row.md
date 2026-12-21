# 左滑行 SwipeRow

> 手机列表里左滑露出尾部动作的行：动作按钮从右缘盖上来，行身只让出头像那一截。只绑水平拖动，竖向手势照常交给列表滚动；同一时刻只开一行。

状态：experimental，组件：SwipeRow、closeSwipeRows

## 引入

```tsx
import { SwipeRow, closeSwipeRows } from 'nacre-ui'
```

## 左滑露出动作

向左滑过按钮总宽的一半松手就展开，否则弹回；展开后点按钮先收起再执行。点另一行、滚动列表、点已展开行的内容都会收起当前行。

```tsx
import { Text, View, signal } from 'nsh'
import { Avatar, SwipeRow, TEXT_SIZE, closeSwipeRows, SeparatedText } from 'nacre-ui'

export function SwipeRowUsage() {
  const people = signal([
    { id: 'a', name: 'Amy Chen', note: '周五前回电' },
    { id: 'b', name: 'Ben Ito', note: '资料已补交' },
    { id: 'c', name: 'Cara Lin', note: '等待确认' },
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
            { key: 'flag', label: flagged().includes(person.id) ? '取消标记' : '标记', tone: 'brand', onPress: () => flagged.update((ids) => (ids.includes(person.id) ? ids.filter((id) => id !== person.id) : [...ids, person.id])) },
            { key: 'delete', label: '删除', tone: 'destructive', onPress: () => people.update((list) => list.filter((p) => p.id !== person.id)) },
          ]}
        >
          <View testID={`swipe-row-${person.id}`} class="h-16 px-4 flex-row items-center gap-3" onPress={() => closeSwipeRows()}>
            <Avatar name={person.name} />
            <View class="flex-1 min-w-0">
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{person.name}</Text>
              <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground`} parts={[flagged().includes(person.id) ? '已标记' : null, person.note]} />
            </View>
          </View>
        </SwipeRow>
      ))}
    </View>
  )
}
```

## 无障碍

- 动作同时以读屏自定义动作的形式提供，名字取 label，不依赖手势。
- 收起时按钮层对读屏隐藏，展开后才进入读屏树。

## 该用 / 不该用

**该用**

- 把列表的 onScrollDragStart 接到 closeSwipeRows()，滚动时收起展开的行
- 行自己的点按先调 closeSwipeRows()，返回 true 就只收起、不进详情
- 动作不超过三个，破坏性的放最右
- shift 取行首到文字起点再留出边距，行身只让出头像

**不该用**

- 把唯一的操作入口放在左滑里（同一动作在详情或长按菜单里也要能到）
- 给 SwipeRow 的 children 再套横向滚动

## API

### SwipeRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `rowKey` * | `string` | — | 行的标识；同一时刻只有一行展开，列表复用格子时换了 key 的行直接归位 |
| `actions` * | `SwipeRowAction[]` | — |  |
| `shift` * | `number` | — | 展开时行身左移的距离（行首到文字起点再留出边距）：按钮从右缘盖上来，行身只让出这一截，其余内容仍可见 |
| `testID` | `string` | — |  |
| `children` * | `JSX.Element` | — |  |

\* 必填

### closeSwipeRows

（见源码）

## 相关

- 列表 List（list）
- 下拉菜单 DropdownMenu（dropdown-menu）
