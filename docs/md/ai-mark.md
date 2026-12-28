# AI 图标 AiMark

> 七个点组成的图标，专门表示 AI。静止时是中性色的六角；思考、查资料、输出时变换队形并带颜色；完成拼成对勾，失败拼成叉。

状态：stable，组件：AiMark

## 引入

```tsx
import { AiMark } from 'nacre-ui'
```

## 六种状态

rest（默认）静止；think 在六角、三角、聚拢三种队形间转换，聚拢到位时中心点闪一下，亮度再传给外圈；search 中心点左右扫，扫过的点亮起后慢慢冷却，身后留一串渐暗的点；write 逐点排成三行文字，刚写出的最亮；done 拼成对勾，fail 拼成叉，播一次后停住。rest 和 fail 用 color（默认 muted-foreground）。工作时主角点和刚亮起的点用语义色 ai，其余点用 ai-dot，done 全部用 ai，都不随主题色变。size 同 Icon，默认 16。图形是本库自有的，没有上游组件参照。

```tsx
import { Text, View } from 'nsh'
import { AiMark, TEXT_SIZE } from 'nacre-ui'

export function AiMarkUsage() {
  const states = () => [
    { state: 'rest', label: '静止' },
    { state: 'think', label: '思考' },
    { state: 'search', label: '查资料' },
    { state: 'write', label: '输出' },
    { state: 'done', label: '完成' },
    { state: 'fail', label: '失败' },
  ] as const
  return (
    <View class="flex-row flex-wrap gap-6">
      <Each of={states()}>
        {(item) => (
          <View class="items-center gap-2">
            <View class="flex-row items-center gap-3">
              <AiMark testID={`ai-mark-${item().state}`} state={item().state} size={64} />
              <AiMark state={item().state} />
            </View>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{item().label}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

## 示例

### 按进度换状态

同一个 AiMark 换 state，就从当前队形平滑过渡到新队形。直接以某个状态挂载时，从静止的六角出发。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { AiMark, Button, TEXT_SIZE } from 'nacre-ui'
import type { AiMarkProps } from 'nacre-ui'

export function AiMarkSequence() {
  const steps = (): { state: NonNullable<AiMarkProps['state']>; label: string; hold: number }[] => [
    { state: 'rest', label: '智能回复', hold: 0 },
    { state: 'think', label: '正在思考', hold: 3400 },
    { state: 'search', label: '正在查知识库', hold: 2800 },
    { state: 'write', label: '正在回答', hold: 3000 },
    { state: 'done', label: '回答完成', hold: 0 },
  ]
  const at = signal(0)
  let timer: ReturnType<typeof setTimeout> | undefined
  const go = (index: number) => {
    at.set(index)
    const { hold } = steps()[index]
    if (hold) timer = setTimeout(() => go(index + 1), hold)
  }
  cleanup(() => clearTimeout(timer))
  return (
    <View class="flex-row items-center gap-4">
      <Button testID="ai-mark-play" variant="outline" disabled={steps()[at()].hold > 0} onPress={() => go(1)}>
        播放
      </Button>
      <View class="flex-row items-center gap-2">
        <AiMark testID="ai-mark-sequence" state={steps()[at()].state} size={20} />
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{steps()[at()].label}</Text>
      </View>
    </View>
  )
}
```

### 放在按钮里

静止时作为图标传给 icon，工作时传给 loadingIcon 替换转圈，把按钮给的 color 也传进去，换图标时颜色才接得上。Button 和 IconButton 的用法相同，按钮照旧不可再点、读屏报忙碌。

```tsx
import { View, signal } from 'nsh'
import { AiMark, Button, IconButton } from 'nacre-ui'
import type { ColorToken } from 'nacre-ui'

export function AiMarkInButtons() {
  const busy = signal(false)
  const run = () => {
    busy.set(true)
    setTimeout(() => busy.set(false), 4000)
  }
  const mark = (state: { size: number; color: ColorToken }) => <AiMark size={state.size} color={state.color} />
  const working = (state: { size: number; color: ColorToken }) => <AiMark testID="ai-mark-loading" state="write" size={state.size} color={state.color} />
  return (
    <View class="flex-row items-center gap-2">
      <Button testID="ai-mark-button" icon={mark} loadingIcon={working} loading={busy()} onPress={run}>
        AI 填写
      </Button>
      <IconButton testID="ai-mark-icon-button" icon={mark} loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />} loading={busy()} label="AI 生成" onPress={run} />
    </View>
  )
}
```

### 和 AI 对话的入口

打开以后是和 AI 一来一回的对话，用图标 ai-chat，选中时换 ai-chat-filled。点一下就生成、说明内容来自 AI 的，仍用 ai。两个入口挨在一起时靠图形分得开。

```tsx
import { Text, View, signal } from 'nsh'
import { Icon, Tabs, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function AiMarkChat() {
  const panel = signal<'answer' | 'chat' | 'member'>('chat')
  const names = () => ({ answer: '智能回答', chat: 'AI 助手', member: '客户资料' })
  // 一次给出结果的用 ai，打开对话的用 ai-chat，选中换实心
  return (
    <If
      when={!TOUCH}
      else={
        <View class="flex-row items-center gap-6">
          <View class="flex-row items-center gap-2"><Icon name="ai" size={20} /><Text class={`${TEXT_SIZE.body} text-foreground`}>{names().answer}</Text></View>
          <View class="flex-row items-center gap-2"><Icon name="ai-chat" size={20} /><Text class={`${TEXT_SIZE.body} text-foreground`}>{names().chat}</Text></View>
        </View>
      }
    >
      <Tabs
        variant="rail"
        orientation="horizontal"
        testID="ai-mark-chat"
        accessibilityLabel="面板"
        items={[
          { value: 'answer', label: names().answer, shortLabel: '回答', icon: 'ai' },
          { value: 'chat', label: names().chat, shortLabel: '助手', icon: panel() === 'chat' ? 'ai-chat-filled' : 'ai-chat' },
          { value: 'member', label: names().member, shortLabel: '资料', icon: 'user' },
        ]}
        value={panel()}
        onChange={(value) => { if (value) panel.set(value) }}
      />
    </If>
  )
}
```

## 无障碍

- 默认不进读屏树（装饰）；图标单独表达含义时传 accessibilityLabel，think、search、write 时同时报忙碌。
- 正在做什么、成功还是失败由旁边的文字说明，不能只靠图标；这段文字可以用 ShimmerText。
- 减少动态效果时直接显示该状态的静止队形，颜色不变。应用进入后台（最小化、被完全遮住、隐藏）时动画停下，回到可见再播。

## 该用 / 不该用

**该用**

- 只表示与 AI 有关的事
- 打开对话用图标 ai-chat，其余 AI 入口和来源标记用 ai
- 同一块区域只让一个图标在动
- 分不清在思考还是查资料时用 think

**不该用**

- 当普通加载图标用
- 把 ai、ai-dot 色用在文字、按钮底色、标签或描边上

## API

### AiMark

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `state` | `'rest' \| 'think' \| 'search' \| 'write' \| 'done' \| 'fail'` | `'rest'` | rest 静止；think 思考、search 查资料、write 输出，循环播放；done 拼成对勾、fail 拼成叉，播一次停住 |
| `size` | `number` | `16` | 同 `Icon` 的 size |
| `color` | `ColorToken` | `'muted-foreground'` | rest 与 fail 的颜色 token；其余状态固定用 ai 与 ai-dot |
| `class` | `string` | — | 根节点的布局类（外边距、self）；不改颜色 |
| `testID` | `string` | — | 测试标识；画布另带一个写明状态的 `${testID}-playing`、`-still`、`-rest`、`-done`、`-fail` |
| `accessibilityLabel` | `string` | — | 图标单独表达含义时给，才会进读屏树；工作中同时报忙碌 |

\* 必填

## 相关

- 图标 Icon（icon）
- 按钮 Button（button）
- 图标钮 IconButton（icon-button）
- 动效（motion）
