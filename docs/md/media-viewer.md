# 媒体查看器 MediaViewer

> 一组图片与视频的查看器：左右切换、缩放、对当前项执行操作。桌面是贴着图片大小的面板，从缩略图展开；也能铺满一个专门开来看图的窗口。手机参照微信：黑底全屏、滑动翻页、双击缩放、单击或下拉关闭、长按弹操作表。

状态：experimental，组件：MediaViewer

## 引入

```tsx
import { MediaViewer } from 'nacre-ui'
```

## 用法

items 给整组媒体，index 为 null 时关着；点缩略图把 index 设成那一项打开，onIndexChange / onClose 回写。actions 是对当前项的操作：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选。给了 originOf，桌面就从缩略图展开、收回缩略图；拿不到位置时原地淡入。知道原图像素就在 size 里给，面板不用等图加载完就能定大小。单独开窗口看图时给 presentation="window"，在 onExited 里关窗。

```tsx
import { Image, Text, View, signal } from 'nsh'
import { MediaButton, MediaViewer, TEXT_SIZE } from 'nacre-ui'
import type { ViewRef } from 'nsh'
import type { MediaViewerItem } from 'nacre-ui'

function photo(width: number, height: number, from: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/><circle cx="${width * 0.72}" cy="${height * 0.3}" r="${Math.min(width, height) * 0.12}" fill="#fff" fill-opacity="0.85"/><path d="M0 ${height} L${width * 0.35} ${height * 0.55} L${width * 0.6} ${height * 0.8} L${width * 0.8} ${height * 0.62} L${width} ${height} Z" fill="#000" fill-opacity="0.25"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const ITEMS: MediaViewerItem[] = [
  { key: 'a', kind: 'image', size: { width: 1200, height: 800 }, src: photo(1200, 800, '#4f8cff', '#8be3d2'), title: 'harbour.png', subtitle: ['陈智源', '10:24'] },
  { key: 'b', kind: 'image', size: { width: 800, height: 1200 }, src: photo(800, 1200, '#ff8a65', '#ffd54f'), title: 'receipt.png', subtitle: ['陈智源', '10:25'] },
  { key: 'c', kind: 'image', size: { width: 1600, height: 900 }, src: photo(1600, 900, '#7e57c2', '#f06292'), title: 'statement.png', subtitle: ['林嘉怡', '10:31'] },
]

export function MediaViewerUsage() {
  const index = signal<number | null>(null)
  const action = signal('')
  const thumbs = new Map<string, ViewRef>()
  const originOf = async (item: MediaViewerItem) => {
    const box = await thumbs.get(item.key)?.measure()
    return box ? { ...box.pagePosition, ...box.bounds.size } : null
  }
  return (
    <View class="gap-3">
      <View class="flex-row items-center gap-2">
        <Each of={ITEMS} key={(item) => item.key}>
          {(item, i) => (
            <MediaButton testID={`viewer-demo-${i()}`} accessibilityLabel={item().title ?? ''} width={96} height={72} radius="md" viewRef={(node) => { thumbs.set(item().key, node) }} onPress={() => index.set(i())}>
              <Image src={item().src} class="w-full h-full" style={{ objectFit: 'cover' }} />
            </MediaButton>
          )}
        </Each>
      </View>
      <Text testID="viewer-demo-state" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {action() || '点一张打开查看器'}
      </Text>
      <MediaViewer
        items={ITEMS}
        index={index()}
        onIndexChange={(i) => index.set(i)}
        onClose={() => index.set(null)}
        originOf={originOf}
        actions={[{ key: 'save', label: '保存', icon: 'download', onSelect: (item) => action.set(`保存：${item.title}`) }]}
      />
    </View>
  )
}
```

## 示例

### 视频

kind 给 video：用系统的播放控件，顶栏没有缩放。

```tsx
import { Image, View, signal } from 'nsh'
import { MediaButton, MediaViewer } from 'nacre-ui'
import type { MediaViewerItem } from 'nacre-ui'
import clip from './assets/demo-clip.mp4'

function photo(width: number, height: number, from: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/><circle cx="${width * 0.72}" cy="${height * 0.3}" r="${Math.min(width, height) * 0.12}" fill="#fff" fill-opacity="0.85"/><path d="M0 ${height} L${width * 0.35} ${height * 0.55} L${width * 0.6} ${height * 0.8} L${width * 0.8} ${height * 0.62} L${width} ${height} Z" fill="#000" fill-opacity="0.25"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function MediaViewerVideo() {
  const index = signal<number | null>(null)
  const items = (): MediaViewerItem[] => [{ key: 'clip', kind: 'video', src: clip, title: '操作录屏.mp4', subtitle: ['陈智源', '10:26', '0:04'] }]
  return (
    <View class="flex-row">
      <MediaButton testID="viewer-video-open" accessibilityLabel={items()[0].title} play width={96} height={72} radius="md" onPress={() => index.set(0)}>
        <Image src={photo(1200, 800, '#4f8cff', '#8be3d2')} class="w-full h-full" style={{ objectFit: 'cover' }} />
      </MediaButton>
      <MediaViewer items={items()} index={index()} onIndexChange={(i) => index.set(i)} onClose={() => index.set(null)} />
    </View>
  )
}
```

### 加载中

缩略图有了、原图地址还没换到：先打开，src 给空串，中间放一块骨架；知道宽高比就给 aspectRatio，图到了大小不跳。

```tsx
import { Image, View, signal } from 'nsh'
import { MediaButton, MediaViewer } from 'nacre-ui'
import type { MediaViewerItem } from 'nacre-ui'

function photo(width: number, height: number, from: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/><circle cx="${width * 0.72}" cy="${height * 0.3}" r="${Math.min(width, height) * 0.12}" fill="#fff" fill-opacity="0.85"/><path d="M0 ${height} L${width * 0.35} ${height * 0.55} L${width * 0.6} ${height * 0.8} L${width * 0.8} ${height * 0.62} L${width} ${height} Z" fill="#000" fill-opacity="0.25"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function MediaViewerLoading() {
  const index = signal<number | null>(null)
  // 缩略图已经有了，原图的签名地址还没换到：src 先给空串，知道宽高比就一起给，图到了大小不跳
  const items = (): MediaViewerItem[] => [{ key: 'scan', kind: 'image', src: '', aspectRatio: 3 / 4, title: '身份证明.png', subtitle: ['陈智源', '10:27'] }]
  return (
    <View class="flex-row">
      <MediaButton testID="viewer-loading-open" accessibilityLabel={items()[0].title} width={96} height={72} radius="md" onPress={() => index.set(0)}>
        <Image src={photo(900, 1200, '#90a4ae', '#cfd8dc')} class="w-full h-full" style={{ objectFit: 'cover' }} />
      </MediaButton>
      <MediaViewer items={items()} index={index()} onIndexChange={(i) => index.set(i)} onClose={() => index.set(null)} />
    </View>
  )
}
```

### 打不开，重试

图或视频加载不出来时，中间写「图片打不开」和「重试」；拿不到地址时用 failed 写具体原因。按重试会再加载一次，要重新换地址就在 onRetry 里换。

```tsx
import { View, signal } from 'nsh'
import { Button, MediaViewer } from 'nacre-ui'
import type { MediaViewerItem } from 'nacre-ui'

function photo(width: number, height: number, from: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/><circle cx="${width * 0.72}" cy="${height * 0.3}" r="${Math.min(width, height) * 0.12}" fill="#fff" fill-opacity="0.85"/><path d="M0 ${height} L${width * 0.35} ${height * 0.55} L${width * 0.6} ${height * 0.8} L${width * 0.8} ${height * 0.62} L${width} ${height} Z" fill="#000" fill-opacity="0.25"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function MediaViewerFailed() {
  const index = signal<number | null>(null)
  const expired = signal(true)
  const items = (): MediaViewerItem[] => [
    {
      key: 'contract',
      kind: 'image',
      src: expired() ? '' : photo(900, 1200, '#26a69a', '#c5e1a5'),
      failed: expired() ? '链接已过期' : undefined,
      title: '合同.png',
      subtitle: ['林嘉怡', '10:33'],
    },
  ]
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="viewer-failed-open" onPress={() => { expired.set(true); index.set(0) }}>打开过期的图片</Button>
      <MediaViewer
        items={items()}
        index={index()}
        onIndexChange={(i) => index.set(i)}
        onClose={() => index.set(null)}
        onRetry={() => setTimeout(() => expired.set(false), 800)}
      />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ← / → | 上一项 / 下一项；图片放大后先移动画面，到边了再切 |
| Home / End | 第一项 / 最后一项 |
| ↑ / ↓ | 图片放大后上下移动画面 |
| ⌘= / ⌘- / ⌘0 | 放大一档 / 缩小一档 / 实际大小（图片）。100% 是一个图片像素占一个点 |
| ⌘9 | 适合窗口（图片） |
| Tab | 只在查看器里转：顶栏、两侧切换钮、缩略图条。整条缩略图只占一站，停在当前项；换了一项，焦点跟过去 |
| Esc / Space | 关闭，焦点回到触发它的图；焦点在某个按钮上时，空格按的是那个按钮 |
| 双击 | 在适合窗口和实际大小之间换（图片），以指针为中心 |
| 捏合 / ⌘ 加滚动 | 以指针为中心缩放（图片）；鼠标滚轮不用按 ⌘ |
| 拖动 / 双指滑动 | 放大后平移图片（桌面）；点面板以外的遮罩关闭 |

## 无障碍

- 查看器整体读作「图片与视频」；顶栏标题读当前项的 title，缩略图条每项读作按钮、当前项读 selected。
- 打开时键盘焦点落在关闭钮上；翻到头时那一侧的切换钮变灰、不消失；重试成功这类按钮消失的时候，焦点交给旁边还在的按钮。
- 中间的百分比按钮读出倍数和按下去的结果，如「100%，适合窗口」；加载失败的原因和「重试」都能读到。
- 桌面缩放、切换、关闭都是带读屏名和快捷键提示的图标钮；手机的图片页不是按钮，读屏用 escape 动作关闭，视频页另有关闭钮。
- 底色固定，不透出后面的页面：桌面面板跟随浅深色，后面是遮罩；手机浅深色都是 media-backdrop 纯黑，上面的文字用 media-foreground。

## 该用 / 不该用

**该用**

- 把一个会话（一组附件）的媒体整组交给它，按时间排
- title 写文件名，subtitle 写发送人和时间
- 在浏览器中打开、保存这类动作放 actions

**不该用**

- 只看一张图也自己拼 Overlay（同样用它，items 给一项）
- 在 actions 里放删除这类破坏性操作（查看器不做二次确认）
- 桌面在顶栏外再叠自己的关闭钮
- 翻页时跟着图改窗口大小（按钮会从指针下面跑开）

## API

### MediaViewer

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly MediaViewerItem[]` | — | 浏览的全部图片与视频，按顺序左右切换 |
| `index` * | `number \| null` | — | 当前项下标；null 关着 |
| `onIndexChange` * | `(index: number) => void` | — | 切到另一项（按钮、方向键、缩略图条、手机滑动） |
| `onClose` * | `() => void` | — | 用户想关（关闭钮、Esc、空格、点遮罩；手机单击、下拉），把 index 改成 null |
| `actions` | `readonly MediaViewerAction[]` | — | 针对当前项的操作（在浏览器中打开、保存）：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选 |
| `onRetry` | `(item: MediaViewerItem) => void` | — | 按下「重试」时调用，用来重新换地址；不给也会按原地址再加载一次 |
| `presentation` | `'panel' \| 'window'` | `'panel'` | 桌面的两种形态。`panel` 盖在页面上：居中的面板按图定大小，后面是遮罩。`window` 铺满所在的窗口，用在专门开来看图的窗口里： 没有遮罩和关闭钮，顶栏能拖动窗口；窗口多大由调用方定 |
| `originOf` | `(item: MediaViewerItem) => MediaArea \| null \| Promise<MediaArea \| null>` | — | 桌面：这一项的缩略图现在在哪（查看器所在窗口的坐标）。给了就从缩略图展开、收回到缩略图；返回 null（滚出去了、还没加载）时原地淡入淡出 |
| `onEntered` | `() => void` | — | 桌面：展开完了，能操作了 |
| `onExited` | `() => void` | — | 桌面：收起的动画放完了。`window` 形态在这时关窗 |
| `chromeInset` | `{ height: number; left: number; right?: number }` | — | 桌面：顶栏让出窗口的系统标题栏，height 是顶栏高，left、right 是两侧留白（macOS 红绿灯在左，Windows 的按钮在右）。默认 44 / 0 / 0 |

\* 必填

## 相关

- 媒体按钮 MediaButton（media-button）
- 动效（motion）
