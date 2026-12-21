# 媒体按钮 MediaButton

> 图片与视频的可点表面：消息里的图片、相册缩略图、视频封面、查看器缩略图条。按下降到 80% 透明度不缩放，焦点环画在图片里面（双色，任何图上都看得见），选中有描边并读 selected。

状态：experimental，组件：MediaButton

## 引入

```tsx
import { MediaButton } from 'nacre-ui'
```

## 用法

媒体（Image / Video）作为 children 撑满表面，尺寸由布局用 width / height 给；视频封面给 play，正中叠一枚播放标记；其他居中装饰（过期、重试说明）放 overlay。整张卡才是按钮。label 写文件名，没有就写类型。第一张和焦点环同色，Tab 到它看环仍分得出来。

```tsx
import { Text, View, signal } from 'nsh'
import { MediaButton, TEXT_SIZE } from 'nacre-ui'

export function MediaButtonUsage() {
  const opened = signal('')
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-start gap-3">
        <MediaButton
          testID="media-usage-image"
          label="产品截图.png"
          width={200}
          height={140}
          onPress={() => opened.set('图片')}
        >
          {/* 和焦点环同色：Tab 到这张，看双色环在同色图上也分得出来 */}
          <View class="w-full h-full bg-ring" />
        </MediaButton>
        <MediaButton
          testID="media-usage-video"
          label="操作录屏.mp4"
          width={240}
          height={135}
          onPress={() => opened.set('视频')}
          play
        >
          <View class="w-full h-full bg-chart-4" />
        </MediaButton>
      </View>
      <Text testID="media-usage-opened" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {opened() ? `$已打开：${opened()}` : '点一张打开预览'}
      </Text>
    </View>
  )
}
```

## 示例

### 上传失败重试

overlay 放两行提示，label 为重试；整张图可点。

```tsx
import { Text, View, signal } from 'nsh'
import { MediaButton, TEXT_SIZE } from 'nacre-ui'

export function MediaButtonRetry() {
  const retried = signal(false)
  return <View class="gap-2">
    <MediaButton testID="media-retry" label="重试" width={64} height={64} onPress={() => retried.set(true)}
      overlay={<View class="absolute inset-0 bg-foreground/45 items-center justify-center gap-0.5"><Text class={`${TEXT_SIZE.caption} text-background`}>上传失败</Text><Text class={`${TEXT_SIZE.caption} text-background underline`}>重试</Text></View>}>
      <View class="w-full h-full bg-chart-1" />
    </MediaButton>
    <Text testID="media-retried">{retried() ? '已重试' : ''}</Text>
  </View>
}
```

### 缩略图条（选中）

在一组里切当前项时给 selected（boolean）：当前项 2pt 前景色内描边、读屏读 selected，其余压到 50%、悬停恢复。

手机：一组里切当前项时给 selected：当前项 2pt 前景色内描边、读屏读 selected，其余压到 50%。

```tsx
import { View, signal } from 'nsh'
import { MediaButton } from 'nacre-ui'

const SWATCHES = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']

export function MediaButtonStrip() {
  const index = signal(1)
  return (
    <View class="flex-row flex-wrap items-center gap-2 p-3 rounded-lg bg-background">
      <Each of={SWATCHES} key={(s) => s}>
        {(swatch, i) => (
          <MediaButton
            testID={`media-strip-${i()}`}
            label={`$图片 ${i() + 1}`}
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

### 描边与禁用

framed 给浅色图片加 1pt 描边，图不会被挤小；disabled 不响应按下、不进 Tab 顺序，压到 50%。

手机：framed 给浅色图片加 1pt 描边，图不会被挤小；disabled 不响应点按，压到 50%。

```tsx
import { Text, View } from 'nsh'
import { MediaButton, TEXT_SIZE } from 'nacre-ui'

export function MediaButtonStates() {
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <MediaButton testID="media-framed" label="白底截图" framed width={96} height={96} onPress={() => {}}>
        <View class="w-full h-full bg-background" />
      </MediaButton>
      <MediaButton
        testID="media-disabled"
        label="已过期的图片"
        disabled
        width={96}
        height={96}
        overlay={<Text class={`${TEXT_SIZE.caption} text-foreground`}>已过期</Text>}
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

- 读作按钮，读屏名是 label；媒体、播放标记与 overlay 都是装饰，不单独读。
- 焦点环画在图片里面：外 2pt ring 色、内 1pt 底色。环在外面会被气泡、滚动区裁掉；单色环落在同色图片上看不见，中间那圈底色保证和任何图片都有对比。
- 选中不只靠透明度：当前项有 2pt 前景色描边，读屏读 selected；不在选择组里（不传 selected）时不报选中状态。

## 该用 / 不该用

**该用**

- label 写文件名，没有就写「图片」「视频」
- 缩略图条里给每项 selected（boolean）
- 浅色图片放在浅底上时给 framed

**不该用**

- 当图标按钮或文字按钮用（用 IconButton / Button）
- 在 overlay 里再放可点的控件（整张卡已是按钮，嵌套按钮读屏和键盘都走不到）
- 给媒体加按下缩放

## API

### MediaButton

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `label` * | `string` | — | 读屏名：文件名，没有就写类型（「图片」「视频」） |
| `onPress` | `() => void` | — |  |
| `selected` | `boolean` | — | 在一组可选项里（查看器底部的缩略图条）时给 boolean：当前项画 2pt 前景色内描边、读屏读 selected； 其余项压到 50%，悬停恢复。不传表示不在选择组里（消息里的图片） |
| `disabled` | `boolean` | — | 不可点：不响应按下、不进 Tab 顺序，读屏读 disabled；外观压到 50% |
| `radius` | `MediaButtonRadius` | `r-control-md` | 省略时跟随 r-control-md，桌面默认 10。显式传 lg / md 固定为 10 / 8，贴着气泡裁切边的图片给 none。 |
| `framed` | `boolean` | — | 1pt 描边框住图片：浅色图片放在浅底上（相册缩略图）时给，图不会被描边挤小 |
| `width` | `number` | — | 宽与高：表面不会自己量媒体，尺寸由布局给（也可以用 class 撑开） |
| `height` | `number` | — |  |
| `class` | `string` | — | 布局类（外边距、绝对定位、flex） |
| `play` | `boolean` | — | 视频封面：媒体正中叠一枚圆形播放标记（不透明浮标面 + 播放图标）。只是装饰，整张卡才是按钮；与 overlay 二选一 |
| `overlay` | `JSX.Element` | — | 叠在媒体上、居中的其他内容：上传失败重试的说明、过期提示。只是装饰，整张卡才是按钮；播放标记用 play |
| `children` | `JSX.Element` | — | 媒体本身：Image / Video，撑满（`class="w-full h-full"` 或 `absolute inset-0`） |
| `testID` | `string` | — |  |
| `viewRef` | `(node: ViewRef) => void` | — |  |

\* 必填

## 相关

- 图标钮 IconButton（icon-button）
- 动效（motion）
