import { Text, View, mount, signal } from 'nsh'
import { ContextMenuHost, confirmAt, openContextMenu } from 'nacre-ui'

/** 右键菜单：库菜单锚在指针处；「删除」在原处弹气泡确认 */
const last = signal('')

mount(() => (
  <View class="flex-1 bg-background p-4">
    <View
      testID="target"
      class="w-60 h-20 bg-card"
      onContextMenu={(e) => {
        const at = e.pagePosition
        void openContextMenu(
          [
            { label: '复制', shortcut: '⌘C', onSelect: () => last.set('copy') },
            { label: '转接', disabled: true, onSelect: () => last.set('transfer') },
            false,
            { type: 'separator' },
            { label: '删除', destructive: true, onSelect: () => void confirmAt(at, { testID: 'confirm', title: '确认删除吗？' }).then((ok) => last.set(ok ? 'deleted' : 'kept')) },
          ],
          at,
        )
      }}
    >
      <Text>右键这里</Text>
    </View>
    <Text testID="last">{last() || '-'}</Text>
    <ContextMenuHost />
  </View>
))
