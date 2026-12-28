# MediaViewer

> A full-window viewer for a set of images and videos: switch between them, zoom, and act on the current one. On desktop it follows macOS Quick Look: a top bar with the title and zoom, side buttons and a filmstrip. On phones it follows WeChat: black full screen, swipe to page, double-tap to zoom, tap or drag down to close, long-press for an action sheet.

Status: experimental, Components: MediaViewer

## Import

```tsx
import { MediaViewer } from 'nacre-ui'
```

## Usage

Pass the whole set as items; a null index keeps it closed. Pressing a thumbnail sets index to open it; onIndexChange / onClose write back. actions act on the current item: on desktop they sit before the close button, on phones a long press on the image lists them in an action sheet.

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
            <MediaButton testID={`viewer-demo-${i()}`} accessibilityLabel={item().title ?? ''} width={96} height={72} radius="md" onPress={() => index.set(i())}>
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
        actions={[{ key: 'save', label: 'Save', icon: 'download', onSelect: (item) => action.set(`Save: ${item.title}`) }]}
      />
    </View>
  )
}
```

## Examples

### Video

With kind set to video the system playback controls are used and the top bar has no zoom.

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
  const items = (): MediaViewerItem[] => [{ key: 'clip', kind: 'video', src: clip, title: 'walkthrough.mp4', subtitle: ['陈智源', '10:26', '0:04'] }]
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

### Loading

The thumbnail is there but the address of the full image is not yet: open anyway with an empty src and a skeleton fills the stage. Pass aspectRatio when you know it, so nothing jumps when the image arrives.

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
  const items = (): MediaViewerItem[] => [{ key: 'scan', kind: 'image', src: '', aspectRatio: 3 / 4, title: 'id-document.png', subtitle: ['陈智源', '10:27'] }]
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

### Can’t open, retry

When an image or video fails to load, the stage says “Can’t open the image” with a Retry button; pass failed with the reason when there is no address to load. Retry loads it again; get a new address in onRetry.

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
      failed: expired() ? 'The link has expired' : undefined,
      title: 'contract.png',
      subtitle: ['林嘉怡', '10:33'],
    },
  ]
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="viewer-failed-open" onPress={() => { expired.set(true); index.set(0) }}>Open an expired image</Button>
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

## Keyboard

| Key | Action |
|---|---|
| ← / → | Previous / next item; a zoomed image pans first and switches at its edge |
| Home / End | First / last item |
| ↑ / ↓ | Pan a zoomed image up or down |
| ⌘= / ⌘- / ⌘0 | Zoom in / out / fit to window (images) |
| Tab | Stays inside the viewer: top bar, side buttons, filmstrip. The whole filmstrip is one stop, on the current item; when the item changes, focus follows it |
| Esc / Space | Close and return focus to the image that opened it; when a button has focus, Space presses that button |
| 鼠标拖动 | Pan a zoomed image (desktop); click the empty area around the image to close |

## Accessibility

- The viewer is read as “Photos and videos”; the title reads the current item’s title, and each filmstrip item is a button with the current one selected.
- Focus starts on the close button; when a focused button goes away (the last item, a retry that worked), focus moves to one that is still there.
- The percentage button reads “100%, Fit to window”; the reason an item can’t be opened and its Retry button are both readable.
- On desktop zoom, paging and close are icon buttons with names and shortcut hints; on phones the image page is not a button — screen readers close it with the escape action, and video pages have a close button.
- The backdrop is fixed and never shows the page behind it: on desktop it is all background, following light and dark; phones use media-backdrop (black in both) with media-foreground text on it.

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
| `items` * | `readonly MediaViewerItem[]` | — | All images and videos to browse, stepped through left and right in order. |
| `index` * | `number \| null` | — | Index of the current item. Closed when null. |
| `onIndexChange` * | `(index: number) => void` | — | Switches to another item (buttons, arrow keys, thumbnail strip, swipe on phones). |
| `onClose` * | `() => void` | — | The user wants to close (close button, Esc, Space, click on blank space; on phones, tap or pull down). Set index to null. |
| `actions` | `readonly MediaViewerAction[]` | — | Actions on the current item (open in browser, save): on desktop they sit before the close button in the top bar; on phones, long-press the image and pick from the bottom action sheet. |
| `onRetry` | `(item: MediaViewerItem) => void` | — | Called when “Retry” is pressed, to fetch a new URL. Without it the original URL is still loaded again. |
| `chromeInset` | `{ height: number; left: number }` | — | Desktop: the top bar makes room for the system title bar of the window (macOS traffic lights on the left). height is the top bar height and left is the space on the left. Defaults to 44 / 0. |

\* required

## Related

- MediaButton (media-button)
- Motion (motion)
