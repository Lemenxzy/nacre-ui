# 图表状态 ChartFrame

> 包在任何一种图外面，加载、没数据、出错、未就绪时占同一块地方，页面不跳。

状态：experimental，组件：ChartFrame

## 引入

```tsx
import { ChartFrame } from 'nacre-ui'
```

## 加载、没数据、出错、未就绪

ChartFrame 包住任何一种图，几种状态占同一块地方，切换时页面不跳。出错可以重试；empty 是查过了没有数据，pending 是数据还没生成，用 description 说清什么时候能看到。换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据。

```tsx
import { ChartFrame, LineChart, Segmented } from 'nacre-ui'
import type { ChartState } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOUR_LABELS = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

const CHATS = [4, 9, 16, 22, 18, 25, 31, 27, 19, 14, 11, 7, 5]

export function ChartFrameUsage() {
  const state = signal<ChartState>('loading')
  return (
    <View class="w-110 max-w-full gap-3">
      <Segmented<ChartState>
        testID="frame-state"
        value={state()}
        onChange={(value) => state.set(value)}
        options={[
          { value: 'loading', label: '加载' },
          { value: 'empty', label: '没数据' },
          { value: 'error', label: '出错' },
          { value: 'pending', label: '未就绪' },
          { value: 'ready', label: '图' },
        ]}
      />
      <ChartFrame testID="frame-usage" class="h-44" state={state()} onRetry={() => state.set('ready')} description={state() === 'pending' ? '每天 09:00 更新前一天的数据' : undefined}>
        <LineChart labels={HOUR_LABELS} series={[{ key: 'today', label: '今日', values: CHATS }]} area accessibilityLabel="今日会话量" describe={(i) => `${HOUR_LABELS[i]} ${CHATS[i]}`} />
      </ChartFrame>
    </View>
  )
}
```

## 该用 / 不该用

**该用**

- 换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据
- 没数据和未就绪分开写：未就绪用 description 说清什么时候能看到

**不该用**

- 每次刷新都切回 loading（图会闪一下）

## API

### ChartFrame

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `state` * | `ChartState` | — | 只有 ready 才建里面的图。换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据 |
| `onRetry` | `() => void` | — | 重试，error 时显示按钮；不给就没有按钮 |
| `retrying` | `boolean` | — | 重试正在进行 |
| `title` | `string` | — | 这个状态的标题，默认库内文案 |
| `description` | `string` | — | 标题下的一句说明，例如什么时候能看到；用于 empty、pending |
| `class` | `string` | `'flex-1'` | 高度要由外面给定（类或父容器），各个状态占同一块地方，切换时页面不跳；默认 flex-1 |
| `testID` | `string` | — | 根节点的测试标识；各个状态是 `${testID}-loading`、`-error`、`-empty`、`-pending` |
| `children` * | `JSX.Element` | — | 图本身，只在 ready 时建 |

\* 必填

## 相关

- 图表总览（charts）
- 空态 EmptyState（empty-state）
- 骨架 Skeleton（skeleton）
