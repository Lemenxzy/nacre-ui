# 滑条 Slider

> 在一段范围里拖出一个连续数值：音量、录音播放进度。拖动中走 onChange，seek 这类只在松手时做的走 onChangeEnd。

状态：stable，组件：Slider

## 引入

```tsx
import { Slider } from 'nacre-ui'
```

## 用法

```tsx
import { Text, View, signal } from 'nsh'
import { Slider, TEXT_SIZE } from 'nacre-ui'

export function SliderUsage() {
  const progress = signal(40)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View class="w-65 max-w-full">
        <Slider accessibilityLabel="进度" value={progress()} max={100} onChange={(value) => progress.set(value)} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{String(progress())}</Text>
    </View>
  )
}
```

## 示例

### 松手才生效

拖动时只更新显示的时间，松手（onChangeEnd）才跳转播放位置，避免拖动中反复 seek。

```tsx
import { Text, View, signal } from 'nsh'
import { Slider, TEXT_SIZE } from 'nacre-ui'

const DURATION = 185

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function SliderSeek() {
  const dragging = signal(12)
  const playing = signal(12)
  return (
    <View class="w-75 max-w-full gap-1">
      <Slider
        accessibilityLabel="通话录音"
        value={dragging()}
        max={DURATION}
        onChange={(value) => dragging.set(value)}
        onChangeEnd={(value) => playing.set(value)}
      />
      <View class="flex-row justify-between">
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${clock(dragging())} / ${clock(DURATION)}`}</Text>
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`播放位置 ${clock(playing())}`}</Text>
      </View>
    </View>
  )
}
```

### 步长

min / max / step 定范围与步长，键盘每按一次走一个 step。

手机：min / max / step 定范围与步长，拖动时按 step 吸附。

```tsx
import { Text, View, signal } from 'nsh'
import { Slider, TEXT_SIZE } from 'nacre-ui'

export function SliderStep() {
  const volume = signal(60)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <View class="w-50 max-w-full">
        <Slider accessibilityLabel="提示音音量" value={volume()} min={0} max={100} step={10} onChange={(value) => volume.set(value)} />
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${volume()}%`}</Text>
    </View>
  )
}
```

### 禁用

不响应拖动与键盘，降到 40% 不透明度；为什么不能拖写在旁边。

手机：不响应拖动，降到 40% 不透明度；为什么不能拖写在旁边。

```tsx
import { Text, View } from 'nsh'
import { Slider, TEXT_SIZE } from 'nacre-ui'

export function SliderDisabled() {
  return (
    <View class="w-65 max-w-full gap-1">
      <Slider accessibilityLabel="通话录音，不能播放" value={0} max={100} disabled />
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>录音还在转码，稍后再听</Text>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 聚焦到滑块 |
| ← → / ↑ ↓ | 按 step 减小 / 增大 |
| Home / End | 跳到最小 / 最大 |

## 无障碍

- accessibilityLabel 必填，是滑块的读屏名；读屏把它读成可调节控件并报当前值。
- 旁边显示当前值的文字，不只靠滑块位置。

## 该用 / 不该用

**该用**

- seek 类用 onChangeEnd
- 旁边显示当前值

**不该用**

- 要精确输入的数值（用输入框）
- 只有几个离散档位（用分段）

## API

### Slider

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` * | `number` | — | 当前值，由调用方保管；超出范围的按边界显示 |
| `min` | `number` | `0` | 最小值 |
| `max` * | `number` | — | 最大值；这一头总能拖到，不够一个步长也停得下 |
| `step` | `number` | `1` | 每一格多大，从 min 开始数；给 0 不吸附 |
| `accessibilityLabel` | `string` | — | 读屏名，写它调的是什么（「提示音音量」）。旁边另外写上看得见的标签和当前值 |
| `label` | `string` | — | 旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。 |
| `disabled` | `boolean` | — | 不能拖：整体降到 40%，不进 Tab 顺序，悬停、按住没有反应 |
| `testID` | `string` | — | 测试用的标识，挂在滑条上；拖动用读屏名找把手 |
| `class` | `string` | `w-full` | 布局类（宽、flex），默认撑满 |
| `onChange` | `(value: number) => void` | — | 拖动中每到一个新值、每按一次方向键都调用 |
| `onChangeEnd` | `(value: number) => void` | — | 拖完松手、按完一次键时调用一次（seek 这类只在结束时做的） |

\* 必填

## 相关

- 开关 Switch（switch）
- 分段 Segmented（segmented）
- 输入框 TextField（text-field）
