import { Text, View, mount, signal } from 'nsh'
import { Button, MediaButton, MediaViewer, ToastHost, toast } from 'nacre-ui'
import type { MediaViewerItem } from 'nacre-ui'
import { applyInitialLocale } from '../../gallery/lang'

applyInitialLocale('zh-CN')

// 三张图加前后各一颗按钮：看 Tab 会不会漏到查看器后面，关掉后焦点回到哪。图用现画的：真窗里网址取不到，会多出一颗「重试」占一站
const picture = (color: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="100%" height="100%" fill="${color}"/></svg>`)}`
const items: MediaViewerItem[] = [['a', 'teal'], ['b', 'tomato'], ['c', 'gold']].map(([key, color]) => ({ key: key!, kind: 'image', size: { width: 320, height: 240 }, src: picture(color!), title: `${key}.png` }))
const index = signal<number | null>(null)
const pressed = signal('')

mount(() => (
  <View class="flex-1 bg-background p-6 gap-3 items-start">
    <Text testID="pressed">{pressed()}</Text>
    <Button testID="before" onPress={() => pressed.set('前面')}>前面</Button>
    <View class="flex-row gap-2">
      <Each of={items} key={(item) => item.key}>
        {(item, i) => <MediaButton testID={`thumb-${i()}`} accessibilityLabel={item().title} width={64} height={48} onPress={() => index.set(i())} />}
      </Each>
    </View>
    <Button testID="after" onPress={() => pressed.set('后面')}>后面</Button>
    <MediaViewer
      items={items}
      index={index()}
      onIndexChange={(i) => index.set(i)}
      onClose={() => index.set(null)}
      actions={[{ key: 'copy', label: '复制', icon: 'copy', onSelect: () => toast.show({ tone: 'destructive', message: '没有复制成功' }) }]}
    />
    <ToastHost />
  </View>
))
