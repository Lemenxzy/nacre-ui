import { Image, Text, View, signal } from 'nsh'
import { Button, MediaButton, MediaViewer, TEXT_SIZE } from 'nacre-ui'
import type { ViewRef } from 'nsh'
import type { MediaViewerItem } from 'nacre-ui'
import clip from '../../example/assets/demo-clip.mp4'
import { tx } from '../i18n'

/** 演示用的「照片」：画廊没有照片资源，用彩色 SVG 拼几张横竖不同的图 */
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
        {action() || tx('点一张打开查看器', 'Press one to open the viewer', 'クリックしてビューアを開く', '點一張打開檢視器')}
      </Text>
      <MediaViewer
        items={ITEMS}
        index={index()}
        onIndexChange={(i) => index.set(i)}
        onClose={() => index.set(null)}
        originOf={originOf}
        actions={[{ key: 'save', label: tx('保存', 'Save', '保存', '儲存'), icon: 'download', onSelect: (item) => action.set(`${tx('保存：', 'Save: ', '保存：', '儲存：')}${item.title}`) }]}
      />
    </View>
  )
}

export function MediaViewerVideo() {
  const index = signal<number | null>(null)
  const items = (): MediaViewerItem[] => [{ key: 'clip', kind: 'video', src: clip, title: tx('操作录屏.mp4', 'walkthrough.mp4', '操作手順.mp4', '操作錄影.mp4'), subtitle: ['陈智源', '10:26', '0:04'] }]
  return (
    <View class="flex-row">
      <MediaButton testID="viewer-video-open" accessibilityLabel={items()[0].title} play width={96} height={72} radius="md" onPress={() => index.set(0)}>
        <Image src={photo(1200, 800, '#4f8cff', '#8be3d2')} class="w-full h-full" style={{ objectFit: 'cover' }} />
      </MediaButton>
      <MediaViewer items={items()} index={index()} onIndexChange={(i) => index.set(i)} onClose={() => index.set(null)} />
    </View>
  )
}

export function MediaViewerLoading() {
  const index = signal<number | null>(null)
  // 缩略图已经有了，原图的签名地址还没换到：src 先给空串，知道宽高比就一起给，图到了大小不跳
  const items = (): MediaViewerItem[] => [{ key: 'scan', kind: 'image', src: '', aspectRatio: 3 / 4, title: tx('身份证明.png', 'id-document.png', '本人確認書類.png', '身份證明.png'), subtitle: ['陈智源', '10:27'] }]
  return (
    <View class="flex-row">
      <MediaButton testID="viewer-loading-open" accessibilityLabel={items()[0].title} width={96} height={72} radius="md" onPress={() => index.set(0)}>
        <Image src={photo(900, 1200, '#90a4ae', '#cfd8dc')} class="w-full h-full" style={{ objectFit: 'cover' }} />
      </MediaButton>
      <MediaViewer items={items()} index={index()} onIndexChange={(i) => index.set(i)} onClose={() => index.set(null)} />
    </View>
  )
}

export function MediaViewerFailed() {
  const index = signal<number | null>(null)
  const expired = signal(true)
  const items = (): MediaViewerItem[] => [
    {
      key: 'contract',
      kind: 'image',
      src: expired() ? '' : photo(900, 1200, '#26a69a', '#c5e1a5'),
      failed: expired() ? tx('链接已过期', 'The link has expired', 'リンクの有効期限が切れています', '連結已過期') : undefined,
      title: tx('合同.png', 'contract.png', '契約書.png', '合約.png'),
      subtitle: ['林嘉怡', '10:33'],
    },
  ]
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="viewer-failed-open" onPress={() => { expired.set(true); index.set(0) }}>{tx('打开过期的图片', 'Open an expired image', '期限切れの画像を開く', '打開過期的圖片')}</Button>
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
