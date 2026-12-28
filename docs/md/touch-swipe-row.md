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
import { Avatar, SwipeRow, TEXT_SIZE, closeSwipeRows, SeparatedText, joinText } from 'nacre-ui'

export function SwipeRowUsage() {
  const people = signal([
    { id: 'a', name: 'Amy Chen', note: '周五前回电' },
    { id: 'b', name: 'Ben Ito', note: '资料已补交' },
    { id: 'c', name: 'Cara Lin', note: '等待确认' },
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
            { key: 'flag', label: flagged().includes(person.id) ? '取消标记' : '标记', tone: 'brand', onPress: () => flagged.update((ids) => (ids.includes(person.id) ? ids.filter((id) => id !== person.id) : [...ids, person.id])) },
            { key: 'delete', label: '删除', tone: 'destructive', onPress: () => people.update((list) => list.filter((p) => p.id !== person.id)) },
          ]}
        >
          <View testID={`swipe-row-${person.id}`} role="button" accessibilityLabel={joinText([person.name, flagged().includes(person.id) ? '已标记' : null, person.note])}
            class="h-16 px-4 flex-row items-center gap-3" onPress={() => closeSwipeRows()}>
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

## 示例

### 三种底色与不能用的动作

第一行传 defaultOpen，挂上就是展开的，三个按钮依次是灰、主题色和红，按住变深一档。第二行往左滑，「结束」传了 disabled，变淡、按不动。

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
    { key: 'more', label: '更多', onPress: noop },
    { key: 'pending', label: '待办', tone: 'brand' as const, onPress: noop },
    { key: 'end', label: '结束', tone: 'destructive' as const, disabled: locked, onPress: noop },
  ]
  return (
    <View class="bg-card rounded-xl overflow-hidden">
      <SwipeRow rowKey="open" testID="swipe-open" defaultOpen shift={64} actions={actions(false)}>
        {row('open', '陈智源', '入金还没到账')}
      </SwipeRow>
      <SwipeRow rowKey="locked" testID="swipe-locked" shift={64} actions={actions(true)}>
        {row('locked', '周可欣', '由二线支持接待，不能结束')}
      </SwipeRow>
    </View>
  )
}
```

## 无障碍

- 动作同时以读屏自定义动作的形式提供，名字取 label，不依赖手势。
- 收起时按钮层对读屏隐藏，外接键盘也走不到；展开后才进入读屏树。
- 行身自己带 role="button" 和读屏名，名字写清是哪一位。

## 该用 / 不该用

**该用**

- 把列表的 onScrollDragStart 接到 closeSwipeRows()，滚动时收起展开的行
- 行自己的点按先调 closeSwipeRows()，返回 true 就只收起、不进详情
- 动作不超过三个，破坏性的放最右
- shift 取行首到文字起点再留出边距，行身只让出头像
- 底色由外面的卡片或页面给，行身不另铺一层

**不该用**

- 把唯一的操作入口放在左滑里（同一动作在详情或长按菜单里也要能到）
- 给 SwipeRow 的 children 再套横向滚动

## API

### SwipeRow

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `rowKey` * | `string` | — | 行的标识；同一时刻只有一行展开，列表复用格子时换了 key 的行直接归位 |
| `actions` * | `SwipeRowAction[]` | — | 露出来的动作，从左到右，不超过三个 |
| `shift` * | `number` | — | 展开时行身左移的距离（行首到文字起点再留出边距）：按钮从右缘盖上来，行身只让出这一截，其余内容仍可见 |
| `defaultOpen` | `boolean` | — | 挂上时就是展开的（第一次用时引导）；只在创建时读一次 |
| `class` | `string` | — | 根节点的布局类（外边距），不改颜色 |
| `testID` | `string` | — | 行身的 testID；按钮是 `${testID}-${action.key}` |
| `children` * | `JSX.Element` | — | 行的内容，自己带角色、读屏名和点按；底色跟着外面走，不用铺 |

\* 必填

### closeSwipeRows

（见源码）

## 相关

- 列表 List（list）
- 下拉菜单 DropdownMenu（dropdown-menu）
