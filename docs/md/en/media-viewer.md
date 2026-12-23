# MediaViewer

> A full-window viewer for a set of images and videos: switch between them, zoom, and act on the current one. On desktop it follows macOS Quick Look: a top bar with the title and zoom, side buttons and a filmstrip. On phones it follows WeChat: black full screen, swipe to page, double-tap to zoom, tap or drag down to close, long-press for an action sheet.

Status: experimental, Components: MediaViewer

## Import

```tsx
import { MediaViewer } from 'nacre-ui'
```

## Usage

Pass the whole set as items; a null index keeps it closed. Pressing a thumbnail sets index to open it; onIndexChange / onClose write back. actions act on the current item: on desktop they sit before the close button, on phones a long press on the image lists them in an action sheet. Pass an empty src while the address is still resolving; the stage stays empty.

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
        {action() || 'Press one to open the viewer'}
      </Text>
      <MediaViewer
        items={ITEMS}
        index={index()}
        onIndexChange={(i) => index.set(i)}
        onClose={() => index.set(null)}
        actions={[{ key: 'save', label: 'Save', icon: 'download', onSelect: (item) => action.set(`$Save：${item.title}`) }]}
      />
    </View>
  )
}
```

## Keyboard

| Key | Action |
|---|---|
| ← / → | Previous / next item |
| ⌘= / ⌘- / ⌘0 | Zoom in / out / fit to window (images) |
| Esc / Space | Close |
| 鼠标拖动 | Pan a zoomed image (desktop); click the empty area around the image to close |

## Accessibility

- The viewer is read as “Photos and videos”; the title reads the current item’s title, and each filmstrip item is a button with the current one selected.
- On desktop zoom, paging and close are icon buttons with names and shortcut hints; on phones the image page is not a button — screen readers close it with the escape action, and video pages have a close button.
- The backdrop is fixed: on desktop the top bar is opaque background (light or dark) and the stage and filmstrip sit on a translucent veil of it so the window behind shows faintly; phones use media-backdrop (black in both) with media-foreground text on it.

## Do / Don’t

**Do**

- Hand it the whole set of a conversation (or attachment list), in time order
- Use the file name as title and the sender and time as subtitle
- Put open-in-browser and save in actions

**Don’t**

- Build your own Overlay for a single image (use it with one item)
- Put destructive actions such as delete in actions (the viewer does not confirm)
- Add another close button beside the top bar on desktop

## API

### MediaViewer

| Prop | Type | Default | Description |
|---|---|---|---|
| `items` * | `readonly MediaViewerItem[]` | — | 浏览的全部图片与视频，按顺序左右切换 |
| `index` * | `number \| null` | — | 当前项下标；null 关着 |
| `onIndexChange` * | `(index: number) => void` | — | 切到另一项（按钮、方向键、缩略图条、手机滑动） |
| `onClose` * | `() => void` | — |  |
| `actions` | `readonly MediaViewerAction[]` | — | 针对当前项的操作（在浏览器中打开、保存）：桌面排在顶栏关闭钮前，手机长按图片从底部操作表选 |
| `chromeInset` | `{ height: number; left: number }` | — | 桌面：顶栏让出窗口的系统标题栏（macOS 红绿灯在左），height 是顶栏高、left 是左侧留白。默认 44 / 0 |

\* required

## Related

- MediaButton (media-button)
- Motion (motion)
