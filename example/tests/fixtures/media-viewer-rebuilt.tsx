import { Text, View, mount, signal } from 'nsh'
import { Button, MediaViewer } from 'nacre-ui'
import type { MediaViewerItem } from 'nacre-ui'
import { applyInitialLocale } from '../../gallery/lang'

applyInitialLocale('zh-CN')

// 调用方每次都现拼一份 items（会话的查看器就是这样）：翻页、别的图换到地址，都会让全部条目换成新对象
const photo = (width: number, height: number, color: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${color}"/></svg>`)}`
const all: MediaViewerItem[] = [
  { key: 'a', kind: 'image', size: { width: 1200, height: 800 }, src: photo(1200, 800, '#4f8cff'), title: 'a.png' },
  { key: 'b', kind: 'image', size: { width: 1200, height: 800 }, src: photo(1200, 800, '#ff8a65'), title: 'b.png' },
  { key: 'c', kind: 'image', src: '', failed: '链接已过期', title: 'c.png' },
]
const preview = signal<{ items: MediaViewerItem[]; index: number } | null>(null)
const rebuild = () => preview.update((now) => now && { ...now })
const retried = signal(0)

mount(() => (
  <View class="flex-1 bg-background p-6 gap-3 items-start">
    <Text testID="retried">{String(retried())}</Text>
    <Button testID="open" onPress={() => preview.set({ items: all, index: 0 })}>打开</Button>
    <MediaViewer
      items={(preview()?.items ?? []).map((item) => ({ ...item }))}
      index={preview()?.index ?? null}
      onIndexChange={(index) => preview.update((now) => now && { ...now, index })}
      onClose={() => preview.set(null)}
      actions={[{ key: 'rebuild', label: '重拼', icon: 'refresh', onSelect: rebuild }]}
      onRetry={() => setTimeout(() => {
        // 又没拿到，原因还是那一句
        retried.update((n) => n + 1)
        rebuild()
      }, 600)}
    />
  </View>
))
