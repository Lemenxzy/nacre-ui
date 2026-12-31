# 动效

> 动效分五类（ADR 0019）。出现和消失用 Enter、Presence，变形用 Collapse 撑开和合上，换内容按对象选 ContentSwap、IconSwap 或 Digits，移动用 springTo，按下反馈用 PRESS。时长、曲线和弹簧都从库里取。

状态：experimental，组件：ContentSwap、IconSwap、Collapse、Digits、Enter、Presence、PopLayer、Swap、Reveal、Chevron、Shimmer、ShimmerText

## 引入

```tsx
import { ContentSwap, IconSwap, Collapse, Digits, Enter, Presence, PopLayer, Swap, Reveal, Chevron, Shimmer, ShimmerText } from 'nacre-ui'
```

## 进场 Enter

挂载时播一次 spec（这里是 MOTION.popIn）；要重播就换 key 让它重新挂载。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Enter, MOTION, TEXT_SIZE } from 'nacre-ui'

export function MotionEnter() {
  const round = signal(1)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-enter-replay" class="w-24" onPress={() => round.update((n) => n + 1)}>
        重播
      </Button>
      {/* 换 key 重新挂载，Enter 就再播一次 */}
      <Each of={[round()]} key={(n) => n}>
        {(n) => (
          <Enter spec={MOTION.popIn} testID="demo-enter" class="px-4 py-2 rounded-lg bg-muted">
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{`进场 ${n()}`}</Text>
          </Enter>
        )}
      </Each>
    </View>
  )
}
```

## 示例

### 退场 Presence

像 If，但 when 变空时先让子组件播完退场再卸载。子组件把拿到的 leave 交给 presenceMotion，进场、退场、卸载都由它管；退到一半又打开，从退到的地方接着进，不闪。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, MOTION, Presence, TEXT_SIZE, presenceMotion } from 'nacre-ui'
import type { Leave } from 'nacre-ui'

function NoticeCard(props: { leave: Leave }) {
  const motion = presenceMotion(props.leave, { enter: MOTION.popIn, exit: () => MOTION.popOut })
  return (
    <View class="px-4 py-2 rounded-lg bg-muted" style={motion.style}>
      <Text class={`${TEXT_SIZE.small} text-foreground`}>弹入，弹出</Text>
    </View>
  )
}

export function MotionPresence() {
  const shown = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-presence-toggle" class="w-24" onPress={() => shown.update((v) => !v)}>
        {shown() ? '收起' : '出现'}
      </Button>
      <View class="w-30 h-10 justify-center">
        <Presence when={shown()}>{(_, leave) => <NoticeCard leave={leave} />}</Presence>
      </View>
    </View>
  )
}
```

### 小浮层 PopLayer

放在 Presence 里的小浮层（回到底部胶囊、新消息提示）：进 150ms、退 100ms 只淡入淡出，自己处理 leave。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, PopLayer, Presence, TEXT_SIZE } from 'nacre-ui'

export function MotionPopLayer() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {/* 按钮两态等宽、浮层放进固定占位：开合时同一行不被挤动 */}
      <Button testID="demo-poplayer-toggle" class="w-24" pressed={open()} onPress={() => open.update((v) => !v)}>
        {open() ? '关掉' : '打开'}
      </Button>
      <View class="w-30 h-10 justify-center">
        <Presence when={open()}>
          {(_, leave) => (
            <PopLayer leave={leave} testID="demo-poplayer" class="self-start px-4 py-2 rounded-lg bg-popover border border-border">
              <Text class={`${TEXT_SIZE.small} text-popover-foreground`}>3 条新消息</Text>
            </PopLayer>
          )}
        </Presence>
      </View>
    </View>
  )
}
```

### 换内容 ContentSwap

同一位置换内容（切页签、分段内容、明文换掩码）：旧内容 80ms 淡出、新内容 150ms 淡入，不缩放不位移；首次挂载与同 key 数据更新不播。进下一级、返回上一级用 Swap。

```tsx
import { Text, View, signal } from 'nsh'
import { ContentSwap, Segmented, TEXT_SIZE } from 'nacre-ui'

const LEVELS = ['inbox', 'mine', 'done'] as const

type Level = (typeof LEVELS)[number]

export function MotionContentSwap() {
  const level = signal<Level>('inbox')
  const label = (l: Level) => (l === 'inbox' ? '待接入' : l === 'mine' ? '我的会话' : '已结束')
  return (
    <View class="gap-3">
      <Segmented testID="demo-swap-level" value={level()} onChange={(v) => level.set(v)} accessibilityLabel="分组" options={LEVELS.map((l) => ({ value: l, label: label(l) }))} />
      <ContentSwap value={level()} testID="demo-swap" class="w-65 max-w-full h-22 p-3 rounded-lg border border-border">
        {(shown) => (
          <View class="gap-1.5">
            <Text testID="demo-swap-title" class={`${TEXT_SIZE.body} font-medium text-foreground`}>{label(shown())}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>换内容：旧的 80ms 淡出，新的 150ms 淡入，不位移</Text>
          </View>
        )}
      </ContentSwap>
    </View>
  )
}
```

### 换内容 + 模糊

effect="blur" 只给实底上的小块内容加 4pt 模糊。NSH 0.11.0 在 macOS 上能画静态 filter: blur()，样式过渡却一步跳到终点，所以 CONTENT_BLUR.macos 仍是 false（FINDINGS 74）。这里、玻璃面上和减少动态效果时都只淡入淡出。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, ContentSwap, TEXT_SIZE } from 'nacre-ui'

export function MotionContentSwapBlur() {
  const page = signal(0)
  const pages = () => ['客户资料', '历史会话', '工单']
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-swap-blur-next" onPress={() => page.update((p) => (p + 1) % 3)}>
        下一页
      </Button>
      {/* 快速连点：A→B→C 只演到最新的一页，不排队 */}
      <Button testID="demo-swap-blur-burst" variant="outline" onPress={() => page.update((p) => (p + 2) % 3)}>
        连跳两页
      </Button>
      <ContentSwap value={page()} effect="blur" testID="demo-swap-blur" class="w-50 max-w-full h-12 px-3 justify-center rounded-lg bg-muted">
        {(shown) => <Text testID="demo-swap-blur-title" class={`${TEXT_SIZE.body} text-foreground`}>{pages()[shown()]}</Text>}
      </ContentSwap>
    </View>
  )
}
```

### 玻璃面上只淡化

surface="glass" 说明这块内容铺在玻璃上：玻璃已经在模糊后面的东西，里面的内容再模糊，字会糊成一片，所以写了 effect="blur" 也只淡入淡出。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, ContentSwap, FLOAT_RING_CLASS, glassBarStyle, TEXT_SIZE } from 'nacre-ui'

export function MotionContentSwapGlass() {
  const page = signal(0)
  const pages = () => ['通话中 02:18', '已静音', '保持中']
  return (
    <View class="gap-3">
      <Button testID="demo-swap-glass-next" class="self-start" onPress={() => page.update((p) => (p + 1) % 3)}>
        换一种状态
      </Button>
      <View class="w-75 max-w-full h-30 justify-end rounded-xl overflow-hidden">
        <View class="absolute inset-0 flex-row">
          <View class="flex-1 bg-chart-1" />
          <View class="flex-1 bg-chart-2" />
          <View class="flex-1 bg-chart-3" />
        </View>
        <View class={`m-3 h-12 px-4 justify-center rounded-xl ${FLOAT_RING_CLASS}`} style={glassBarStyle()}>
          <ContentSwap value={page()} effect="blur" surface="glass" testID="demo-swap-glass">
            {(shown) => <Text testID="demo-swap-glass-title" class={`${TEXT_SIZE.body} font-medium text-foreground tabular-nums`}>{pages()[shown()]}</Text>}
          </ContentSwap>
        </View>
      </View>
    </View>
  )
}
```

### 层级导航 Swap

同一面板里进下一级、返回上一级：motion="forward" 从右滑 16 加淡入，"back" 从左；浮层里的分步用 next / prev（滑 8），同一位置换图标用 IconSwap。不冻结旧内容。默认的 up（从下 4 淡入）只为兼容留着，换页签、换内容用 ContentSwap。

```tsx
import { Text, View, signal } from 'nsh'
import { Icon, IconButton, ListRow, Swap, TEXT_SIZE } from 'nacre-ui'

export function MotionSwap() {
  const topic = signal<string | null>(null)
  const topics = () => ['接待设置', '快捷回复']
  let from: string | null = null
  const go = (next: string | null) => {
    from = next ?? topic()
    topic.set(next)
  }
  return (
    <View class="w-75 max-w-full h-27 overflow-hidden rounded-xl border border-border bg-card">
      <Swap value={topic()} motion={() => (topic() ? 'forward' : 'back')} testID="demo-swap-nav">
        <If
          when={topic()}
          else={
            <View class="p-2">
              <Each of={topics()} key={(title) => title}>
                {(title) => (
                  <ListRow
                    title={title()}
                    trailing={<Icon name="chevron-right" size={12} color="muted-foreground" />}
                    viewRef={(node) => { if (title() === from) node.focus() }}
                    onPress={() => go(title())}
                  />
                )}
              </Each>
            </View>
          }
        >
          {(title) => (
            <View class="p-2 gap-2">
              <View class="flex-row items-center gap-1">
                <IconButton icon="arrow-left" label="返回" testID="demo-swap-nav-back" viewRef={(node) => node.focus()} onPress={() => go(null)} />
                <Text testID="demo-swap-nav-title" class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{title()}</Text>
              </View>
              <Text class={`px-2 ${TEXT_SIZE.small} text-muted-foreground`}>这一级的内容</Text>
            </View>
          )}
        </If>
      </Swap>
    </View>
  )
}
```

### 区块依次出现 Reveal

页面打开时几块卡片依次出现：上移 8、淡入 360ms，按 index 错开 60ms。只在挂载时播一次，换数据不重播。只给页面级的几块（看板卡片）。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Reveal, TEXT_SIZE } from 'nacre-ui'

export function MotionReveal() {
  const round = signal(0)
  const cards = () => ['会话量', '平均等待', '满意度']
  return (
    <View class="gap-3">
      <Button testID="reveal-replay" size="xs" class="self-start" onPress={() => round.set(round() + 1)}>
        再播一次
      </Button>
      {/* 换 key 重新挂载才重播：Reveal 只在挂载时播一次 */}
      <Each of={[round()]} key={(r) => String(r)}>
        {() => (
          <View class="w-114 max-w-full flex-row flex-wrap gap-3">
            <Each of={cards()} key={(c) => c}>
              {(title, index) => (
                <Reveal testID={`reveal-card-${index()}`} index={index()} class="grow basis-32">
                  <View class="h-20 p-3 rounded-xl border border-border bg-card">
                    <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{title()}</Text>
                  </View>
                </Reveal>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### 流光 Shimmer

AI 生成中的等待态：一道品牌色光带循环扫过内容，不挡点击、不改布局；index 让几块错开起步，连成斜着走的波。包住一整张 Card 时给 radius="xl"，光带的圆角和卡片一样。loading 变假立刻收起，减少动态效果时不画。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Shimmer, TEXT_SIZE } from 'nacre-ui'

export function MotionShimmer() {
  const active = signal(true)
  return (
    <View class="gap-3 w-80">
      <Button testID="demo-shimmer-toggle" class="self-start" onPress={() => active.update((on) => !on)}>
        {active() ? '停止' : '开始'}
      </Button>
      <Each of={[0, 1]} key={(i) => i}>
        {(i) => (
          <Shimmer loading={active()} index={i()} testID={`demo-shimmer-${i()}`}>
            <View class="h-8 px-3 justify-center rounded-md border border-border bg-background">
              <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>AI 生成中</Text>
            </View>
          </Shimmer>
        )}
      </Each>
    </View>
  )
}
```

### 底边细光

placement="edge" 给等 AI 填写的字段用：只在字段底边扫一道 2pt 细光，从 ai-dot 色到 ai 色，裁进圆角里。只包住输入控件，不包标签和说明。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Shimmer, TEXT_SIZE } from 'nacre-ui'

export function MotionShimmerEdge() {
  const active = signal(true)
  const fields = () => ['问题分类', '处理结果']
  return (
    <View class="gap-3 w-80">
      <Button testID="demo-shimmer-edge-toggle" class="self-start" onPress={() => active.update((on) => !on)}>
        {active() ? '停止' : '开始'}
      </Button>
      <Each of={fields()} key={(label) => label}>
        {(label, i) => (
          <View class="gap-1.5">
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{label()}</Text>
            <Shimmer placement="edge" loading={active()} index={i()} testID={`demo-shimmer-edge-${i()}`}>
              <View class="h-8 px-3 justify-center rounded-md bg-muted">
                <Text class={`${TEXT_SIZE.body} text-foreground`}>{active() ? '' : '出金进度'}</Text>
              </View>
            </Shimmer>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### 文字扫光 ShimmerText

「正在思考」这类进行中的文字：平时是 muted-foreground，loading 时一道 foreground 的亮光从左扫到右，2 秒一轮。和 AiMark 并排用，说明它正在做什么。class 和写在普通 Text 上一样，换行、截断也一致；换文字时光带不从头跳。应用进后台时停下，减少动态效果时只显示灰字，读屏只读一次。

```tsx
import { View, signal } from 'nsh'
import { AiMark, Button, ShimmerText, TEXT_SIZE } from 'nacre-ui'

export function MotionShimmerText() {
  const active = signal(true)
  const searching = signal(false)
  const label = () => (searching() ? '正在查知识库' : '正在思考')
  return (
    <View class="gap-3 items-start">
      <View class="flex-row gap-2">
        <Button testID="demo-shimmer-text-toggle" onPress={() => active.update((on) => !on)}>
          {active() ? '停止' : '开始'}
        </Button>
        <Button testID="demo-shimmer-text-change" variant="outline" onPress={() => searching.update((on) => !on)}>
          换一句
        </Button>
      </View>
      <View class="flex-row items-center gap-2">
        <AiMark state={active() ? (searching() ? 'search' : 'think') : 'rest'} />
        <ShimmerText testID="demo-shimmer-text" text={label()} loading={active()} class={TEXT_SIZE.body} />
      </View>
    </View>
  )
}
```

### 换图标 IconSwap

换 name，旧图标先缩小淡出，新图标随后放大淡入。点「收藏」看空心和实心互换，轮廓留在原位。不给 name 仍占位。首次挂载默认不播，刚按出来的图标可给 appear。

```tsx
import { View, signal } from 'nsh'
import { Button, IconSwap } from 'nacre-ui'

export function MotionIconSwap() {
  const saved = signal(false)
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-icon-swap-toggle" pressed={saved()} onPress={() => saved.update((v) => !v)}>
        收藏
      </Button>
      <IconSwap testID="demo-icon-swap" name={saved() ? 'star-filled' : 'star'} size={16} color="foreground" />
    </View>
  )
}
```

### 撑开、合上 Collapse

open 控制开合。要收起的内容写在标签之间，一直显示的那一行给 header。第一次展开才挂载，收起后留着，里面的快捷键和计时停下。连按两次，下面的字从当前高度往回走。键盘焦点可能还在内容里时给 returnFocus，收起后焦点交给它。

```tsx
import { Text, View, signal } from 'nsh'
import { Button, Collapse, TEXT_SIZE } from 'nacre-ui'

export function MotionCollapse() {
  const open = signal(false)
  return (
    <View class="gap-2">
      <Collapse open={open()} header={
        <Button testID="demo-collapse-toggle" class="self-start" expanded={open()} onPress={() => open.update((v) => !v)}>
          发送规则
        </Button>
      }>
        <Text class={`pt-2 ${TEXT_SIZE.small} text-muted-foreground`}>仅在工作日发送，每天一封。</Text>
      </Collapse>
      <Text class={`${TEXT_SIZE.body} text-foreground`}>发送时间 09:00</Text>
    </View>
  )
}
```

### 会变的数字 Digits

value 传排好格式的整段字，字号和颜色写 textClass。翻过第 9 页看进位：每段数字从右往左对齐，只滚变了的位，数字以外的字不动。变大往上滚，变小往下滚，要反过来时给 up。字或符号变了（99 变 99+）直接换。

```tsx
import { View, signal } from 'nsh'
import { Button, Digits, TEXT_SIZE } from 'nacre-ui'

export function MotionDigits() {
  const page = signal(9)
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-digits-prev" disabled={page() === 1} onPress={() => page.update((n) => n - 1)}>上一页</Button>
      <View class="min-w-12 items-center">
        <Digits testID="demo-digits" value={`${page()} / 12`} textClass={`${TEXT_SIZE.body} text-foreground`} accessibilityLiveRegion="polite" />
      </View>
      <Button testID="demo-digits-next" disabled={page() === 12} onPress={() => page.update((n) => n + 1)}>下一页</Button>
    </View>
  )
}
```

### 箭头 Chevron

点分组标题，箭头从朝右转 90° 朝下。点「更多」，rest="down" 让箭头从朝下转 180° 朝上。

```tsx
import { Text, View, signal } from 'nsh'
import { Chevron, FOCUS_OUTLINE, TEXT_SIZE, TOUCH, TRANSITION } from 'nacre-ui'

export function MotionChevron() {
  const expanded = signal(false)
  const more = signal(false)
  const row = `${TOUCH ? 'min-h-11' : 'min-h-7'} flex-row items-center gap-1.5 px-2 rounded-md hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.color} ${FOCUS_OUTLINE}`
  return (
    <View class="w-65 max-w-full">
      {/* 只要一行标题加内容时直接用 Disclosure；这里是自己拼的行 */}
      <View
        testID="demo-chevron-toggle"
        role="button"
        focusable
        accessibilityState={{ expanded: expanded() }}
        onPress={() => expanded.update((v) => !v)}
        class={row}
      >
        <Chevron expanded={expanded()} />
        <Text class={`${TEXT_SIZE.body} text-foreground`}>质检结果</Text>
      </View>
      <If when={expanded()}>
        <Text testID="demo-chevron-content" class={`pl-6.5 pt-1 ${TEXT_SIZE.small} text-muted-foreground`}>没有发现问题</Text>
      </If>
      <View testID="demo-chevron-more" role="button" focusable accessibilityState={{ expanded: more() }} onPress={() => more.update((v) => !v)} class={row}>
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{more() ? '收起' : '更多'}</Text>
        <Chevron rest="down" expanded={more()} />
      </View>
      <If when={more()}>
        <Text class={`px-2 pt-1 ${TEXT_SIZE.small} text-muted-foreground`}>已检查全部 12 条消息</Text>
      </If>
    </View>
  )
}
```

## 无障碍

- 打开「减少动态效果」后，ContentSwap 直接换。animateLayout 不做过渡，弹簧直接落位。
- ContentSwap 离场期间旧内容不接指针，读屏上报 busy。
- 减少动态效果时 IconSwap 只淡，Digits 直接换字，Collapse 的高度和 Chevron 的方向直接到位。
- Collapse 收起后，里面的内容读不到、Tab 停不到，快捷键也不响应。
- Digits 读整段新值。换图标的按钮用 pressed 表示开关，控制 Collapse 或 Chevron 的按钮用 expanded 表示开合。

## 该用 / 不该用

**该用**

- 先选语法（出现、变形、换内容、移动、反馈），再取配方
- 颜色过渡用 TRANSITION.color；按下缩放（TRANSITION.press + PRESS）只给独立的命令按钮
- 分组标题和内容一起用 Disclosure，自排标题用 Collapse
- 换图标用 IconSwap，换计数用 Digits
- 离场比进场快
- 键盘高亮、焦点瞬时，不加过渡

**不该用**

- 在组件里写 duration-* / transitionDuration / 新弹簧（CI 的 ui-motion 拦）
- 玻璃浮层上做内容模糊或逐项错峰
- 给原位换页签的内容加位移或缩放
- 用两个图标替换开合箭头
- 给整段数字重新播进场
- 用 If 提前卸掉正在合上的内容
- 高频操作（打开下拉、按住方向键连着走）用弹簧拖长时间
- 字段、行、卡片、标签、弹浮层的触发器按下缩放（只变底色）

## API

### ContentSwap

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `T` | — | 当前内容 |
| `keyOf` | `(value: T) => unknown` | — | 内容身份；不给时用 value 本身 |
| `effect` | `'fade' \| 'blur'` | `'fade'` | 换的时候加不加 4pt 模糊；平台不支持时自动只淡 |
| `surface` | `MotionSurface` | — | 放在玻璃面上时给 `glass`：不做模糊 |
| `instant` | `(from: T, to: T) => boolean` | — | 这一次要不要直接换、不播：换的是另一个对象（切到别的会话）时返回 true |
| `onSwap` | `(value: T) => void` | — | 换上新内容的那一刻调用；直接换的也调 |
| `class` | `string` | — | 布局类 |
| `testID` | `string` | — | 测试用的标识 |
| `children` * | `(shown: Accessor<T>) => JSX.Element` | — | 画内容：收到正在显示的那一份（离场期间还是旧的） |

\* 必填

### IconSwap

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `size` | `number` | `16` | 边长。手机上小图标画大一档：10 画成 12，12 画成 14，13 到 16 画成 16，更大的不变 |
| `color` | `ColorToken` | — | SVG 用 tintColor 着色，`text-*` 类管不到图片，所以颜色走 token 名 |
| `class` | `string` | — | 布局类（外边距）；颜色用 `color` |
| `accessibilityLabel` | `string` | — | 读屏名。图标旁边已经有同样意思的字就不给，读屏会跳过它 |
| `name` | `IconName` | — | 图标名；不给就空着，旧的照样退场，位置留着 |
| `appear` | `boolean` | `false` | 挂上来的第一枚也播进场：这一枚是用户刚按出来的（按钮上的转圈） |
| `testID` | `string` | — | 测试用的标识：换过以后挂在外面这一层，里面每一枚是 `${testID}-${图标名}`。没换过时只有一个图标，没有这一层 |

\* 必填

### Collapse

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `open` * | `boolean` | — | 开着没有，由调用方存 |
| `header` | `JSX.Element` | — | 一直显示的那一行（标题、记录行），排在内容上面；不给就只有内容 |
| `children` | `JSX.Element` | — | 开合的内容：第一次展开才挂载，收起后留着，再展开时是最新的。收起后里面的快捷键、计时跟着停，和切走的页面一样 |
| `returnFocus` | `() => ViewRef \| undefined` | — | 收起时焦点还在内容里，就交给它：通常是标题那颗按钮。不给，下一次 Tab 从窗口开头走起 |
| `class` | `string` | — | 最外层的布局类 |
| `testID` | `string` | — | 测试用的标识，挂在最外层 |

\* 必填

### Digits

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `string` | — | 显示的字，已经排好格式（「1,286」「3 / 12」「第 9 页」「99+」） |
| `up` | `boolean` | — | 朝哪边滚：增加从下往上，减少从上往下。不给时按那一段数字自己变大还是变小；倒计时这类看着变大、其实在减的才要给 |
| `textClass` | `string` | — | 文字的类：字号、字重、颜色。数字要等宽，组件自己加 `tabular-nums` |
| `textClassList` | `Record<string, boolean \| undefined>` | — | 按条件加的文字类 |
| `class` | `string` | — | 最外层的布局类 |
| `accessibilityLabel` | `string` | — | 读屏名；不给时读显示的字 |
| `accessibilityHint` | `string` | — | 读屏名后面的补充 |
| `accessibilityLiveRegion` | `'none' \| 'polite' \| 'assertive'` | — | 换了以后读屏要不要念 |
| `tooltip` | `JSX.Element` | — | 悬停提示 |
| `testID` | `string` | — | 测试用的标识，挂在文字上，读到的始终是整段；正在滚的每一位是 `${testID}-roll`。滚的那三百毫秒里，按字找会多找到叠着的那几层 |

\* 必填

### Enter

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `spec` * | `MotionSpec` | — | 挂载时播的那一段，取 `MOTION` 里的配方 |
| `class` | `string` | — | 布局类 |
| `testID` | `string` | — | 测试用的标识 |
| `children` | `JSX.Element` | — | 跟着这一段入场的内容 |

\* 必填

### Presence

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `when` * | `T \| null \| undefined \| false` | — | 有值就挂上，变空就播退场再卸载 |
| `children` * | `(value: Accessor<NonNullable<T>>, leave: Leave) => JSX.Element` | — | 画内容：收到当前的值，和离场信号 |

\* 必填

### PopLayer

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `leave` * | `Leave` | — | 外层 `Presence` 给的离场信号 |
| `class` | `string` | — | 布局类和表面类 |
| `testID` | `string` | — | 测试用的标识 |
| `children` | `JSX.Element` | — | 浮层里的内容 |

\* 必填

### Swap

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `unknown` | — | 内容身份：变了就播一次入场 |
| `motion` | `SwapMotion \| (() => SwapMotion)` | `'up'` | 从哪边进来；给函数时在 `value` 变的那一刻读 |
| `class` | `string` | — | 布局类 |
| `testID` | `string` | — | 测试用的标识 |
| `children` | `JSX.Element` | — | 随 `value` 换的内容 |

\* 必填

### Reveal

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `index` | `number` | `0` | 第几块（0 起），决定晚多少出现 |
| `class` | `string` | — | 布局类，同包着的那一块（flex-1、宽度） |
| `classList` | `Record<string, boolean>` | — | 按条件加的布局类 |
| `style` | `Record<string, unknown>` | — | 包着的那一块要用的内联样式（算出来的宽高） |
| `children` * | `JSX.Element` | — | 一块内容（看板的一张卡片） |
| `testID` | `string` | — | 测试用的标识 |

\* 必填

### Chevron

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `expanded` | `boolean` | — | 展开着。收起、展开各朝哪边由 `rest` 定 |
| `open` | `boolean` | `false` | 已弃用，用 `expanded` |
| `size` | `number` | `12` | 图标尺寸，按图标的档位取 |
| `color` | `ColorToken` | `'muted-foreground'` | 颜色 token 名 |
| `rest` | `'right' \| 'down'` | `'right'` | 收起时朝哪边：`right` 朝右，展开转 90° 朝下（内容接在这一行下面）；`down` 朝下，展开转 180° 朝上（按钮上的「更多」「收起」） |

\* 必填

### Shimmer

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `loading` | `boolean` | — | 为真时光带循环扫过；变假立刻收起 |
| `active` | `boolean` | — | 已弃用，用 `loading` |
| `placement` | `'fill' \| 'edge'` | `'fill'` | fill 光带扫过整块内容，用品牌色；edge 只在底边扫一道 2pt 细光，用 AI 色，给等 AI 填写的字段 |
| `index` | `number` | — | 同一组里的第几块：起步按序错开，几块连起来是一道斜着走的波 |
| `radius` | `'md' \| 'lg' \| 'xl'` | `'md'` | 光带裁进多大的圆角，和里面那块内容一样：md 8（输入框、小块）、lg 10、xl 和 Card 一样（桌面 14、手机 18）。给小了，光会从四角漏出去 |
| `class` | `string` | — | 补充布局类（撑满、外边距） |
| `testID` | `string` | — | 测试用的标识；扫光时光带是 `<testID>-sweep` |
| `children` | `JSX.Element` | — | 正在生成的那块内容 |

\* 必填

### ShimmerText

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `text` * | `string` | — | 说明正在做什么的那句话，读屏只读一次 |
| `loading` | `boolean` | — | 为真时一道亮光从左到右循环扫过文字；变假立刻回到普通灰字 |
| `active` | `boolean` | — | 已弃用，用 `loading` |
| `class` | `string` | — | 字号、字重、截断和布局，和写在普通 Text 上一样；颜色固定是 muted-foreground |
| `testID` | `string` | — | 测试标识；扫光的那一层是 `${testID}-sweep` |

\* 必填

## 相关

- 展开收起 Disclosure（disclosure）
- 按钮 Button（button）
- 徽标 Badge（badge）
- 对话框 Dialog（dialog）
- 通知 Toast（toast）
