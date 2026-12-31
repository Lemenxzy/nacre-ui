import { View, keymap, mount, signal } from 'nsh'
import { MediaViewer } from 'nacre-ui'

/** 没给大小、点开时地址还没换到；按 ⌃⌥A 地址才到。不依赖网络，按图片本身的尺寸重新量面板 */
const icon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120"><rect width="160" height="120" fill="#3769c4"/></svg>')
const src = signal('')
keymap.bind('ctrl+alt+a', () => src.set(icon), { when: 'always' })

mount(() => (
  <View class="flex-1 bg-background">
    <MediaViewer items={[{ key: 'a', kind: 'image', src: src(), title: 'icon.png' }]} index={0} onIndexChange={() => {}} onClose={() => {}} />
  </View>
))
