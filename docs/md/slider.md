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

### 标记

marks 在轨道上标出几处位置，比如录音里命中的问题，分中性、警示、出错，颜色不同，越严重的越高。按一下标记，把手跳到它那里，调用 onChange 和 onMarkPress，跳转写在 onMarkPress 里；没给 onMarkPress 时才调用 onChangeEnd，两个不会都调用。从标记上开始拖，和平常一样；按住标记往上或往下移出滑条再松手，就是取消。按住还没拖起来时，和取消时，一个回调都不调用。标记左右各 12 都算按在它上面，靠两头的往里多让一些，合起来一样是 24；挨在一起时算最近的，一样近算严重的，一样严重算 marks 里排在最后的。指针到了哪个标记旁，哪个就变深，停半秒，上面写出它的 label，按下去就跳到它。标记不进 Tab；滑条聚焦时按 ⌥← / ⌥→ 逐个跳，和按标记一样。旁边要另列一份清单，写明每一处是什么、在哪一刻，每一条都能点进去。

手机：marks 在轨道上标出几处位置，比如录音里命中的问题，分中性、警示、出错，颜色不同，越严重的越高。点一下标记，滑块跳到它那里，调用 onChange 和 onMarkPress，跳转写在 onMarkPress 里；没给 onMarkPress 时才调用 onChangeEnd，两个不会都调用。从标记上开始拖，和平常一样。标记左右各 22 都算点在它上面，靠两头的往里多让一些，合起来一样是 44；挨在一起时算离手指最近的，一样近算严重的，一样严重算 marks 里排在最后的。手指按住时，会跳到的那个变深，手指上方写着它的 label；松手才跳。横着滑开就是接着拖滑条，往上或往下滑出滑条就是取消，两种都不跳到标记，名字收起。按住还没拖起来时，和取消时，一个回调都不调用。滑条上面留出约 90，不够高时名字会翻到手指下面，被手挡住。旁边要另列一份清单，写明每一处是什么、在哪一刻，每一条都能点进去。

```tsx
import { Text, View, signal } from 'nsh'
import { ListBox, ListRow, Slider, TEXT_SIZE, joinText } from 'nacre-ui'
import type { SliderMark } from 'nacre-ui'

const DURATION = 185

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function SliderMarks() {
  const dragging = signal(12)
  const playing = signal(12)
  const seek = (seconds: number) => {
    dragging.set(seconds)
    playing.set(seconds)
  }
  const mark = (key: string, value: number, tone: SliderMark['tone'], name: string): SliderMark => ({ key, value, tone, label: joinText([name, clock(value)]) })
  const marks = [
    mark('identity', 38, 'destructive', '未核实身份'),
    mark('speed', 96, 'warning', '语速过快'),
    mark('fee', 141, 'neutral', '提到费用'),
  ]
  return (
    <View class="w-75 max-w-full gap-1">
      <Slider
        testID="slider-marks"
        accessibilityLabel="质检录音"
        value={dragging()}
        max={DURATION}
        marks={marks}
        onChange={(value) => dragging.set(value)}
        onChangeEnd={seek}
        onMarkPress={(pressed) => seek(pressed.value)}
      />
      <View class="flex-row justify-between">
        <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${clock(dragging())} / ${clock(DURATION)}`}</Text>
        <Text testID="slider-marks-playing" class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`播放位置 ${clock(playing())}`}</Text>
      </View>
      <ListBox variant="framed" class="mt-2 w-full">
        {marks.map((item) => (
          <ListRow testID={`slider-marks-row-${item.key}`} title={item.label} onPress={() => seek(item.value)} />
        ))}
      </ListBox>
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
| ⌥← / ⌥→ | 有标记时，跳到上一个 / 下一个标记；到头了不动 |

## 无障碍

- accessibilityLabel 必填，是滑块的读屏名；读屏把它读成可调节控件并报当前值。
- 旁边显示当前值的文字，不只靠滑块位置。
- 读屏念标记时先念中性、警示，最后念出错，不按位置先后；每个标记的 label 要写明在哪一刻。指针停在标记旁、手指按住标记时，写出来的也是这句，读屏不会多念一遍。按 ⌥← / ⌥→ 跳过去以后，读屏会念一遍它的 label。

## 该用 / 不该用

**该用**

- seek 类用 onChangeEnd
- 旁边显示当前值
- 有标记时，页面自己在旁边列一份清单：每一处一行，写明是什么、在哪一刻，每行都能点进去，一处不漏。标记挨得近，按不满 24（手机 44）时，靠它兜底
- 给不足命中区的标记，四样都要有：页面上的那份清单；键盘能逐个走到（⌥← / ⌥→）；按下之前写出会跳到哪一处（指针停在旁边，手机是按住还没松手）；完全叠在一起时跳到最严重的那处，一样严重的跳到 marks 里排在最后的那处。后三样滑条已经做好，清单要页面来做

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
| `marks` | `readonly SliderMark[]` | — | 轨道上的标记（录音里命中的几处）。按一下标记，值就跳到它的位置：先走 onChange，再走 onMarkPress，没给 onMarkPress 就走 onChangeEnd。从标记上开始拖和平常一样，再密也不挡拖动；按住标记往上或往下移出滑条再松手是取消，不跳。按住还没拖起来时，和取消时，都不调用 onChange。完全重叠的，按下去跳到最严重的那个；一样严重的，跳到 marks 里排在最后的那个，每次都一样。滑条聚焦时按 ⌥← / ⌥→ 跳到上一个、下一个标记，和按标记一样。 要不要这一层在创建时读一次，标记晚一点才有的先给空数组 |
| `onMarkPress` | `(mark: SliderMark) => void` | — | 按了一个标记、用 ⌥← / ⌥→ 跳到一个标记时调用，要跳到哪里在这里做。给了它，这两种都不再调用 onChangeEnd，免得跳两次；拖动和其他按键照旧走 onChangeEnd |

\* 必填

## 相关

- 开关 Switch（switch）
- 分段 Segmented（segmented）
- 输入框 TextField（text-field）
