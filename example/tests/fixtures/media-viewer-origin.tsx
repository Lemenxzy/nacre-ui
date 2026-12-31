import { Text, View, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { MediaButton, MediaViewer } from 'nacre-ui'
import type { MediaViewerItem } from 'nacre-ui'

/** 从缩略图展开、收回缩略图：记下问过哪几张的位置，和展开、收起各放完几次 */
const ITEMS: MediaViewerItem[] = ['a', 'b'].map((key) => ({ key, kind: 'image', src: '', size: { width: 900, height: 600 }, title: key }))
const index = signal<number | null>(null)
const asked = signal<string[]>([])
const entered = signal(0)
const exited = signal(0)
const thumbs = new Map<string, ViewRef>()

mount(() => (
  <View class="flex-1 bg-background">
    <View class="flex-row gap-3 p-6" style={{ marginTop: 120 }}>
      <Each of={ITEMS} key={(item) => item.key}>
        {(item, i) => <MediaButton testID={`thumb-${item().key}`} accessibilityLabel={item().key} width={96} height={64} radius="md" viewRef={(node) => { thumbs.set(item().key, node) }} onPress={() => index.set(i())} />}
      </Each>
    </View>
    <Text testID="asked">{asked().join(' ')}</Text>
    <Text testID="state">{`到位 ${entered()}，收完 ${exited()}`}</Text>
    <MediaViewer
      items={ITEMS}
      index={index()}
      onIndexChange={(i) => index.set(i)}
      onClose={() => index.set(null)}
      originOf={async (item) => {
        asked.update((all) => [...all, item.key])
        const box = await thumbs.get(item.key)?.measure()
        return box ? { ...box.pagePosition, ...box.bounds.size } : null
      }}
      onEntered={() => entered.update((n) => n + 1)}
      onExited={() => exited.update((n) => n + 1)}
    />
  </View>
))
