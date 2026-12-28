import { Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, IconButton, LoadMore, SectionList } from 'nacre-ui'

type Row = { id: number; day: string }
const rows: Row[] = Array.from({ length: 30 }, (_, id) => ({ id, day: id < 6 ? '今天' : '昨天' }))
const at = signal('')
const opened = signal<number | null>(null)
const log = signal('')
const Mark = (props: { name: string; children: JSX.Element }) => <View onFocusIn={() => at.set(props.name)} onFocusOut={() => at.set('')}>{props.children}</View>

/** 列表前后各有一个按钮，每行行尾藏着一个操作，末尾有「加载更多」 */
mount(() => (
  <View class="flex-1 bg-background p-4 gap-2">
    <Mark name="before"><Button testID="before" onPress={() => {}}>before</Button></Mark>
    <View class="h-60">
      <SectionList testID="s" items={rows} section={(row) => row.day} rowHeight={36} opened={opened()} onOpen={(row) => opened.set(row.id)}
        renderRow={(row) => ({
          accessibilityLabel: `row ${row.id}`,
          content: <View><Text testID={`text-${row.id}`} onLayout={() => {}}>{`row ${row.id}`}</Text></View>,
          actions: <Mark name={`action ${row.id}`}><IconButton testID={`action-${row.id}`} icon="trash" size="xs" label="删除" onPress={() => log.set(`delete ${row.id}`)} /></Mark>,
        })}
        footer={<Mark name="more"><LoadMore testID="more" label="加载更多" onLoad={() => {}} /></Mark>} />
    </View>
    <Mark name="after"><Button testID="after" onPress={() => {}}>after</Button></Mark>
    <Text testID="at">{at()}</Text>
    <Text testID="opened">{String(opened())}</Text>
    <Text testID="log">{log()}</Text>
  </View>
))
