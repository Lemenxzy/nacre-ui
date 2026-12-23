# 媒体查看器 MediaViewer

> 一组图片与视频的全屏查看器：盖住整个窗口，左右切换、缩放、对当前项执行操作。桌面参照 macOS Quick Look：顶栏标题与缩放、两侧切换钮、底部缩略图条；手机参照微信：黑底全屏、滑动翻页、双击缩放、单击或下拉关闭、长按弹操作表。

状态：experimental，组件：MediaViewer

## 引入

```tsx
import { MediaViewer } from 'nacre-ui'
```

## 用法

items 给整组媒体，index 为 null 时关着；点缩略图把 index 设成那一项打开，onIndexChange / onClose 回写。actions 是对当前项的操作：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选。src 还没就绪（签名地址在换）时给空串，舞台先空着。

```tsx
import { Image, Text, View, signal } from 'nsh'
import { MediaButton, MediaViewer, TEXT_SIZE } from 'nacre-ui'
import type { MediaViewerItem } from 'nacre-ui'

function photo(width: number, height: number, from: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="${width}" height="${height}" fill="url(#g)"/><circle cx="${width * 0.72}" cy="${height * 0.3}" r="${Math.min(width, height) * 0.12}" fill="#fff" fill-opacity="0.85"/><path d="M0 ${height} L${width * 0.35} ${height * 0.55} L${width * 0.6} ${height * 0.8} L${width * 0.8} ${height * 0.62} L${width} ${height} Z" fill="#000" fill-opacity="0.25"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const ITEMS: MediaViewerItem[] = [
  { key: 'a', kind: 'image', src: photo(1200, 800, '#4f8cff', '#8be3d2'), title: 'harbour.png', subtitle: ['陈智源', '10:24'] },
  { key: 'b', kind: 'image', src: photo(800, 1200, '#ff8a65', '#ffd54f'), title: 'receipt.png', subtitle: ['陈智源', '10:25'] },
  { key: 'c', kind: 'image', src: photo(1600, 900, '#7e57c2', '#f06292'), title: 'statement.png', subtitle: ['林嘉怡', '10:31'] },
]

export function MediaViewerUsage() {
  const index = signal<number | null>(null)
  const action = signal('')
  return (
    <View class="gap-3">
      <View class="flex-row items-center gap-2">
        <Each of={ITEMS} key={(item) => item.key}>
          {(item, i) => (
            <MediaButton testID={`viewer-demo-${i()}`} label={item().title ?? ''} width={96} height={72} radius="md" onPress={() => index.set(i())}>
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
        actions={[{ key: 'save', label: '保存', icon: 'download', onSelect: (item) => action.set(`$保存：${item.title}`) }]}
      />
    </View>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| ← / → | 上一项 / 下一项 |
| ⌘= / ⌘- / ⌘0 | 放大 / 缩小 / 适合窗口（图片） |
| Esc / Space | 关闭 |
| 鼠标拖动 | 放大后平移图片（桌面）；点图片以外的空白关闭 |

## 无障碍

- 查看器整体读作「图片与视频」；顶栏标题读当前项的 title，缩略图条每项读作按钮、当前项读 selected。
- 桌面缩放、切换、关闭都是带读屏名和快捷键提示的图标钮；手机的图片页不是按钮，读屏用 escape 动作关闭，视频页另有关闭钮。
- 底色固定：桌面顶栏是跟随浅深色的不透明 background，图片舞台与缩略图条是它的半透明遮罩，能隐约看到后面的窗口；手机浅深色都是 media-backdrop 纯黑，上面的文字用 media-foreground。

## 该用 / 不该用

**该用**

- 把一个会话（一组附件）的媒体整组交给它，按时间排
- title 写文件名，subtitle 写发送人和时间
- 在浏览器中打开、保存这类动作放 actions

**不该用**

- 只看一张图也自己拼 Overlay（同样用它，items 给一项）
- 在 actions 里放删除这类破坏性操作（查看器不做二次确认）
- 桌面在顶栏外再叠自己的关闭钮

## API

### MediaViewer

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `items` * | `readonly MediaViewerItem[]` | — | 浏览的全部图片与视频，按顺序左右切换 |
| `index` * | `number \| null` | — | 当前项下标；null 关着 |
| `onIndexChange` * | `(index: number) => void` | — | 切到另一项（按钮、方向键、缩略图条、手机滑动） |
| `onClose` * | `() => void` | — |  |
| `actions` | `readonly MediaViewerAction[]` | — | 针对当前项的操作（在浏览器中打开、保存）：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选 |
| `chromeInset` | `{ height: number; left: number }` | — | 桌面：顶栏让出窗口的系统标题栏（macOS 红绿灯在左），height 是顶栏高、left 是左侧留白。默认 44 / 0 |

\* 必填

## 相关

- 媒体按钮 MediaButton（media-button）
- 动效（motion）
