# 媒体按钮 MediaButton

> 图片与视频的可点表面：消息里的图片、相册缩略图、视频封面、查看器缩略图条。悬停盖一层中间灰、里侧描一道细边，按下再深一档（手机只有按下），都不缩放；焦点环画在图片里面（双色，任何图上都看得见），选中有描边并读 selected。选中和焦点只裁掉画面的边，画面不缩放。

状态：experimental，组件：MediaButton

## 引入

```tsx
import { MediaButton } from 'nacre-ui'
```

## 用法

媒体（Image / Video）作为 children 撑满表面，尺寸由布局用 width / height 给；视频封面给 play，正中叠一枚播放标记；其他居中的说明（过期）放 overlay，加载和失败用 loading、failed。整张卡才是按钮。accessibilityLabel 写文件名，没有就写类型。

```tsx
import { Text, View, signal } from 'nsh'
import { MediaButton, TEXT_SIZE, TOUCH } from 'nacre-ui'

export function MediaButtonUsage() {
  const opened = signal('')
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-start gap-3">
        <MediaButton
          testID="media-usage-image"
          accessibilityLabel="产品截图.png"
          width={TOUCH ? 152 : 240}
          height={TOUCH ? 86 : 135}
          onPress={() => opened.set('图片')}
        >
          <View class="w-full h-full bg-chart-1" />
        </MediaButton>
        <MediaButton
          testID="media-usage-video"
          accessibilityLabel="操作录屏.mp4"
          width={TOUCH ? 152 : 240}
          height={TOUCH ? 86 : 135}
          onPress={() => opened.set('视频')}
          play
        >
          <View class="w-full h-full bg-chart-4" />
        </MediaButton>
      </View>
      <Text testID="media-usage-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {opened() ? `已打开：${opened()}` : '点一张打开预览'}
      </Text>
    </View>
  )
}
```

## 示例

### 上传失败，重试

failed 写原因：画面压深，中间写原因和「重试」，读屏名也带上这两句；整张图可点，按下走 onPress，由调用方重试。重试时换成 loading。

```tsx
import { Text, View, cleanup, signal } from 'nsh'
import { MediaButton, TEXT_SIZE } from 'nacre-ui'

export function MediaButtonRetry() {
  const state = signal<'failed' | 'uploading' | 'done'>('failed')
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const retry = () => {
    if (state() !== 'failed') return
    state.set('uploading')
    timer = setTimeout(() => state.set('done'), 1000)
  }
  return (
    <View class="gap-2">
      <MediaButton
        testID="media-retry"
        accessibilityLabel="回单.png"
        width={96}
        height={96}
        failed={state() === 'failed' ? '上传失败' : undefined}
        loading={state() === 'uploading'}
        onPress={retry}
      >
        <View class="w-full h-full bg-chart-1" />
      </MediaButton>
      <Text testID="media-retried" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {state() === 'done' ? '已重新上传' : state() === 'uploading' ? '正在上传' : '按下重试'}
      </Text>
    </View>
  )
}
```

### 缩略图条（选中）

在一组里切当前项时给 selected（boolean）：当前项 1.5pt 前景色内描边、读屏读 selected，其余和普通图片一样，不压暗。

```tsx
import { View, signal } from 'nsh'
import { MediaButton } from 'nacre-ui'

const SWATCHES = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']

export function MediaButtonStrip() {
  const index = signal(1)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Each of={SWATCHES} key={(s) => s}>
        {(swatch, i) => (
          <MediaButton
            testID={`media-strip-${i()}`}
            accessibilityLabel={`图片 ${i() + 1}`}
            radius="md"
            width={48}
            height={48}
            selected={i() === index()}
            onPress={() => index.set(i())}
          >
            <View class={`w-full h-full ${swatch()}`} />
          </MediaButton>
        )}
      </Each>
    </View>
  )
}
```

### 描边、加载、禁用

variant="framed" 给浅色图片加 1pt 描边，图不会被挤小；loading 盖一层浅底、中间转圈，读屏报忙，这时按下没有反应；disabled 不响应按下、不进 Tab 顺序，只有图压到 40%，overlay 里的原因照常清楚。overlay 里写字要自己垫一层 bg-foreground/65。

```tsx
import { Text, View } from 'nsh'
import { MediaButton, TEXT_SIZE } from 'nacre-ui'

export function MediaButtonStates() {
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <MediaButton testID="media-framed" accessibilityLabel="白底截图" variant="framed" width={96} height={96} onPress={() => {}}>
        <View class="w-full h-full bg-background" />
      </MediaButton>
      <MediaButton testID="media-loading" accessibilityLabel="合同.png" loading width={96} height={96} onPress={() => {}}>
        <View class="w-full h-full bg-chart-2" />
      </MediaButton>
      <MediaButton
        testID="media-disabled"
        accessibilityLabel="已过期的图片"
        disabled
        width={96}
        height={96}
        overlay={
          <View class="absolute inset-0 items-center justify-center bg-foreground/65">
            <Text class={`${TEXT_SIZE.caption} text-background`}>已过期</Text>
          </View>
        }
      >
        <View class="w-full h-full bg-chart-1" />
      </MediaButton>
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Tab | 每张是一个停点；聚焦时图片内侧出现焦点环 |
| Space / Return | 按下：打开预览（onPress） |

## 无障碍

- 读作按钮，读屏名是 accessibilityLabel；媒体、播放标记与 overlay 都是装饰，不单独读。
- 焦点环画在图片里面：外 1.5pt ring 色、内 1pt 底色。环在外面会被气泡、滚动区裁掉；单色环落在同色图片上看不见，中间那圈底色保证和任何图片都有对比。
- 选中不只靠透明度：当前项有 1.5pt 前景色描边，读屏读 selected；不在选择组里（不传 selected）时不报选中状态。
- 一组图用方向键切换时，只让当前项占一个 Tab 停靠点：其余的给 focusable={false}，换了一项再用 viewRef 把焦点送过去。

## 该用 / 不该用

**该用**

- accessibilityLabel 写文件名，没有就写「图片」「视频」
- 缩略图条里给每项 selected（boolean）
- 浅色图片放在浅底上时给 variant="framed"

**不该用**

- 当图标按钮或文字按钮用（用 IconButton / Button）
- 在 overlay 里再放可点的控件（整张卡已是按钮，嵌套按钮读屏和键盘都走不到）
- 给媒体加按下缩放

## API

### MediaButton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `accessibilityLabel` | `string` | — | 读屏名：文件名，没有就写类型（「图片」「视频」） |
| `label` | `string` | — | 旧名，改用 `accessibilityLabel`；两个都给时以 accessibilityLabel 为准。 |
| `onPress` | `() => void` | — | 按下时调用：打开大图或播放；`failed` 时由调用方重试 |
| `selected` | `boolean` | — | 在一组可选项里（查看器底部的缩略图条）时给 boolean：当前项画 1.5pt 前景色内描边，里面一道 1pt 底色细缝、读屏读 selected； 其余项和普通图片一样，不压暗（压暗留给禁用）。不传表示不在选择组里（消息里的图片） |
| `disabled` | `boolean` | — | 不可点：不响应按下、不进 Tab 顺序，读屏读 disabled；图片压到 40%，`overlay` 里的说明不跟着变淡 |
| `focusable` | `boolean` | — | 给 false 就不进 Tab 顺序：一组图里由方向键走的那几张 |
| `radius` | `MediaButtonRadius` | `r-control-md` | 省略时跟随 r-control-md，桌面默认 10。显式传 lg / md 固定为 10 / 8，贴着气泡裁切边的图片给 none。 |
| `variant` | `MediaButtonVariant` | `'plain'` | 有没有边：plain 没有；framed 1pt 描边框住图片。 |
| `framed` | `boolean` | — | 旧写法，改用 `variant="framed"`；两个都给时以 variant 为准。 |
| `width` | `number` | — | 宽与高：表面不会自己量媒体，尺寸由布局给（也可以用 class 撑开） |
| `height` | `number` | — | 高，见 `width` |
| `class` | `string` | — | 布局类（外边距、绝对定位、flex） |
| `play` | `boolean` | — | 视频封面：媒体正中叠一枚圆形播放标记（不透明浮标面 + 播放图标）。只是装饰，整张卡才是按钮；与 overlay 二选一 |
| `overlay` | `JSX.Element` | — | 叠在媒体上、居中的其他内容（过期提示）。只是装饰，整张卡才是按钮；播放标记用 play，失败用 failed。写字时自己垫一层 `bg-foreground/65`，不然落在什么图上看不清由图决定 |
| `loading` | `boolean` | — | 图还没到，或者正在上传：盖一层浅底、中间转圈，读屏报忙；这时按下没有反应，也没有悬停。没有图可盖时是一块灰色占位 |
| `failed` | `string` | — | 没传上去、打不开时写原因（「上传失败」）：画面压深，中间写这句话和「重试」，读屏名也带上；按下走 onPress，由调用方重试。给了它就不画 play、overlay 和 loading。宽不到 56 时只放一枚重试图标 |
| `children` | `JSX.Element` | — | 媒体本身：Image / Video，撑满（`class="w-full h-full"` 或 `absolute inset-0`） |
| `testID` | `string` | — | 测试用的标识 |
| `viewRef` | `(node: ViewRef) => void` | — | 拿到这个按钮的节点，用来把焦点交还给它 |

\* 必填

## 相关

- 图标钮 IconButton（icon-button）
- 动效（motion）
