# 图标钮 IconButton

> 工具栏、行内与输入区里的纯图标按钮。label 提供读屏名称和桌面悬停提示。有文字的操作用 Button。

状态：stable，组件：IconButton

## 引入

```tsx
import { IconButton } from 'nacre-ui'
```

## 用法

```tsx
import { Text, View, signal } from 'nsh'
import { IconButton, TEXT_SIZE } from 'nacre-ui'

export function IconButtonUsage() {
  const copied = signal(false)
  return (
    <View class="flex-row items-center gap-2">
      <IconButton icon="copy" label="复制" onPress={() => copied.set(true)} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{copied() ? '已复制到剪贴板' : '点图标复制消息'}</Text>
    </View>
  )
}
```

## 示例

### 外观

ghost 无底（默认），用在工具栏与行内；primary 主色实底只给发送这类主动作；secondary 浅灰实底；round 改成圆形（输入区的 +、发送）。浮在图片上的切换钮用 float。

```tsx
import { View } from 'nsh'
import { IconButton } from 'nacre-ui'

export function IconButtonVariants() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton icon="copy" label="复制" />
      <IconButton icon="more" label="更多" />
      <IconButton icon="send" label="发送" variant="primary" />
      <IconButton icon="plus" label="添加" variant="secondary" round />
    </View>
  )
}
```

### 状态

切换类用 pressed 表示开着，图标也跟着换成实心（pressedIcon）；控制面板开合的同时传 expanded，label 写按下去会发生什么。disabled 的原因写在 tooltip 里；loading 把图标换成转圈（loadingIcon 可换成自己的图标），再按没有反应；dot 是右上角的提示点（有新结果待看），不带数字。

```tsx
import { View, signal } from 'nsh'
import { AiMark, IconButton } from 'nacre-ui'

export function IconButtonStates() {
  const open = signal(false)
  const starred = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <IconButton icon="sidebar-right" label={open() ? '收起右侧面板' : '展开右侧面板'} pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
      <IconButton icon="star" pressedIcon="star-filled" label={starred() ? '取消收藏' : '收藏'} pressed={starred()} onPress={() => starred.update((v) => !v)} />
      <IconButton icon="download" label="下载" tooltip="文件已过期，不能下载" disabled />
      <IconButton icon="refresh" label="刷新" loading />
      <IconButton icon="refresh" label="重新生成" loading loadingIcon={(state) => <AiMark state="write" size={state.size} color={state.color} />} />
      <IconButton icon="export" label="导出记录" dot />
    </View>
  )
}
```

### 尺寸

xs 24 / sm 28（默认）/ md 32 / lg 36，宽 = 高，跟结构 token control-h-* 走；嵌在一行小字里的清除、复制用 2xs 16（命中区补到 24）。

```tsx
import { View } from 'nsh'
import { IconButton, joinText } from 'nacre-ui'

export function IconButtonSizes() {
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Each of={['2xs', 'xs', 'sm', 'md', 'lg'] as const}>
        {(size) => <IconButton size={size()} icon="download" label={joinText(['下载', size()])} />}
      </Each>
    </View>
  )
}
```

### 表面

surface 说明它放在哪一层（只对 ghost 生效）：inverse 放在主色实底上（提醒气泡），图标与焦点环取 primary-foreground；media 叠在任意图片上（缩略图的移除钮），圆形半透明深底压住各种图，2xs 时图标 10。标题栏上用 chrome。

```tsx
import { Text, View } from 'nsh'
import { IconButton, TEXT_SIZE } from 'nacre-ui'

export function IconButtonSurfaces() {
  return (
    <View class="flex-row flex-wrap items-center gap-4">
      <View class="flex-row items-center gap-1 p-0.5 pl-2.5 rounded-lg bg-primary">
        <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>记得邀请客户评价</Text>
        <IconButton surface="inverse" size="xs" icon="close" label="关闭" />
      </View>
      <View class="w-16 h-16 rounded-lg bg-secondary overflow-hidden">
        <View class="absolute inset-0 bg-primary/40" />
        <IconButton surface="media" size="2xs" icon="close" label="移除图片" class="absolute top-1 right-1" />
      </View>
    </View>
  )
}
```

### 自带图标

icon 也可以是渲染函数：按钮把该用的 size 与 color（跟尺寸档、表面与按下态）交给它，放应用自己的图标集（拨号盘、退格）。

```tsx
import { Text, View, signal, token } from 'nsh'
import { IconButton, TEXT_SIZE } from 'nacre-ui'
import type { ColorToken } from 'nacre-ui'

export function IconButtonCustomIcon() {
  const open = signal(false)
  const glyph = (state: { size: number; color: ColorToken }) => (
    <View class="gap-px" style={{ width: state.size, height: state.size }}>
      <Each of={[0, 1, 2]}>
        {() => (
          <View class="flex-1 flex-row gap-px">
            <Each of={[0, 1, 2]}>{() => <View class="flex-1 rounded-full" style={{ backgroundColor: token(state.color) }} />}</Each>
          </View>
        )}
      </Each>
    </View>
  )
  return (
    <View class="flex-row items-center gap-4">
      <IconButton icon={glyph} label="拨号盘" pressed={open()} expanded={open()} onPress={() => open.update((v) => !v)} />
      <View class="flex-row items-center gap-1 p-0.5 pl-2.5 rounded-lg bg-primary">
        <Text class={`${TEXT_SIZE.small} text-primary-foreground`}>通话中</Text>
        <IconButton surface="inverse" size="xs" icon={glyph} label="通话中的拨号盘" />
      </View>
    </View>
  )
}
```

### 带快捷键的提示

shortcut 排在悬停提示的文案右侧、淡一档；不要把快捷键拼进 label。它打开的菜单开着时传 tooltip={null} 收起提示。

手机：手机上不显示快捷键；label 是读屏名。

```tsx
import { View } from 'nsh'
import { IconButton } from 'nacre-ui'

export function IconButtonShortcut() {
  return (
    <View class="flex-row items-center gap-2">
      <IconButton icon="search" label="搜索会话" shortcut="⌘K" />
      <IconButton icon="sidebar-left" label="收起侧栏" shortcut="⌃⌘S" />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦，显示焦点环（focusable={false} 时不进 Tab 序列） |
| Space / Return | 按下 |

## 无障碍

- 读屏使用 label。桌面悬停显示操作名称和快捷键。tooltip 可以提供禁用原因等补充说明，传 null 可关闭提示。
- pressed 写进读屏的按下态；传了 expanded 时同时报「已展开 / 已收起」。
- disabled 与 loading 时不可点；loading 读作 busy，键盘焦点留在按钮上。
- 用键盘按完自己变灰的（「上移」到了顶上、「保存」存完了），焦点先留着：样子变灰、再按没有反应、读屏念「不可用」，Tab 从它接着往后走，走开以后才停不回来。按完自己收走的给 returnFocus，写焦点交给谁。

## 该用 / 不该用

**该用**

- label 写动作（「收起右侧面板」「复制」）
- 切换类用 pressed 表示开着
- 同一条工具栏用同一档尺寸
- 在主色底、图片上换 surface，不在 class 里改颜色

**不该用**

- 用图标钮做主要操作（用 Button）
- 把快捷键写进 label
- 用 dot 表示数量（用 Badge）

## API

### IconButton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `icon` * | `IconName \| IconRender` | — | 库图标名，或自带图标的渲染函数（应用自己的图标集，拿到尺寸与颜色） |
| `label` * | `string` | — | 读屏名称，也是桌面端默认的悬停提示。 |
| `tooltip` | `TooltipContent \| null` | — | 自定义悬停提示（禁用原因、补充说明）。传 null 关闭提示，例如按钮打开的菜单正在显示时。 |
| `shortcut` | `string \| null` | — | 快捷键（`⌃⌘S`），在悬停提示里排在文案右侧、淡一档；不要拼进 label / tooltip |
| `pressed` | `boolean` | — | 按下 / 打开态：底色常亮、图标变 foreground；切换时图标从 0.5 放大到 1，200ms、不回弹（MOTION.toggle，确认生效） |
| `pressedIcon` | `IconName` | — | 开态换的图标（收藏 `star` → `star-filled`、置顶）：开关类图标钮开态用实心，不只靠换色（component-standard §15 D9） |
| `expanded` | `boolean` | — | 控制展开的按钮（侧栏开合、右栏开合）报给读屏的展开态 |
| `disabled` | `boolean` | — | 不能按：淡到 40%，按下没有反应，不进 Tab 顺序；原因写进 `tooltip` |
| `loading` | `boolean` | — | 进行中：图标换成转圈，不可再点（刷新） |
| `loadingIcon` | `IconRender` | — | loading 时替换转圈的图标，拿到尺寸与颜色。不传就是转圈 |
| `iconColor` | `ColorToken` | — | 图标的颜色，给了就一直是它；不给时跟着 `variant` 和按下状态走 |
| `onPress` | `(event: PressEvent) => void` | — | 带按下事件（读修饰键：⌥ 点击） |
| `testID` | `string` | — | 测试用的标识 |
| `dot` | `boolean` | — | 右上角 6pt 的提示点（有新结果待看，如导出完成），和图标隔一圈钮自己的底；`2xs` 上 4pt。不带数字，数字用 Badge |
| `size` | `'2xs' \| 'xs' \| 'sm' \| 'md' \| 'lg'` | `'sm'` | 2xs / xs / sm（默认）/ md / lg：桌面 16 / 24 / 28 / 32 / 36，手机 20 / 28 / 36 / 44 / 50。手机小图标按钮向外补足 44pt 点击区 |
| `focusable` | `boolean` | — | 给 false 就不进 Tab 顺序：工具栏里由方向键走的项、悬停才出现的钮 |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到这个按钮的节点，用来把焦点交还给它 |
| `returnFocus` | `() => { focus(): void } \| undefined` | — | 按完自己就收走的（删掉一行、清空、换层）：收走那一刻键盘焦点还在它上面，就交给这个，例如顶上来的那一行的删除钮。不给的话焦点没了着落，下一次 Tab 从窗口开头走起。鼠标按的不动焦点 |
| `onFocus` | `() => void` | — | 得到焦点时调用 |
| `onBlur` | `() => void` | — | 失去焦点时调用 |
| `variant` | `'ghost' \| 'primary' \| 'secondary' \| 'float'` | `'ghost'` | ghost 无底（默认）；primary 主色实底（发送）；secondary 浅灰实底；float 浮在内容上（图片两侧切换），不透明底 + 浮层投影 |
| `round` | `boolean` | — | 圆形（输入区的 +、Copilot 发送），默认圆角方形 |
| `class` | `string` | — | 根节点的布局类（外边距、self），不改颜色 |
| `surface` | `'card' \| 'chrome' \| 'inverse' \| 'media'` | — | 放在哪一层（只对 ghost 生效）：card 白卡与浮层（hover-tint / selected-tint，默认）；chrome 窗口材质上（标题栏，chrome-*）； inverse 主色实底上（提醒气泡），图标与焦点环取 primary-foreground； media 叠在任意图片上（缩略图的移除钮），圆形半透明深底压住各种图，深色模式反过来 |

\* 必填

## 相关

- 按钮 Button（button）
- 工具栏按钮 ToolbarButton（toolbar-button）
- 图标 Icon（icon）
- 提示 Tooltip（tooltip）
- 徽标 Badge（badge）
