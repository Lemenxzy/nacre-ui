import { Image, Text, View, signal } from 'nsh'
import { MediaButton, MediaViewer, TEXT_SIZE } from 'nacre-ui'
import type { MediaViewerItem } from 'nacre-ui'
import { tx } from '../i18n'

/** 演示用的「照片」：画廊没有照片资源，用彩色 SVG 拼几张横竖不同的图 */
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
        {action() || tx('点一张打开查看器', 'Press one to open the viewer', 'クリックしてビューアを開く', '點一張打開檢視器')}
      </Text>
      <MediaViewer
        items={ITEMS}
        index={index()}
        onIndexChange={(i) => index.set(i)}
        onClose={() => index.set(null)}
        actions={[{ key: 'save', label: tx('保存', 'Save', '保存', '儲存'), icon: 'download', onSelect: (item) => action.set(`${tx('保存：', 'Save: ', '保存：', '儲存：')}${item.title}`) }]}
      />
    </View>
  )
}
