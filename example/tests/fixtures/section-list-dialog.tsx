import { Text, View, mount, signal } from 'nsh'
import { Button, Dialog, SectionList } from 'nacre-ui'

/** 对话框里放一个列表：方向键换打开的那条。opened 记下现在打开的是哪一条 */
const rows = Array.from({ length: 6 }, (_, id) => ({ id }))
const dialog = signal(false)
const opened = signal<number | null>(null)

mount(() => (
  <View class="flex-1 bg-background p-4 gap-2">
    <Button testID="open" onPress={() => dialog.set(true)}>选一条</Button>
    <Text testID="opened">{String(opened())}</Text>
    <Dialog open={dialog()} onClose={() => dialog.set(false)} title="选一条" bodyScroll={false}>
      <View class="h-60">
        <SectionList testID="s" items={rows} section={() => '全部'} rowHeight={36} opened={opened()} onOpen={(row) => opened.set(row.id)}
          renderRow={(row) => ({ accessibilityLabel: `row ${row.id}`, content: <Text>{`row ${row.id}`}</Text> })} />
      </View>
    </Dialog>
  </View>
))
