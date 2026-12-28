import { Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, DropdownMenu, LongPressMenu, MenuContent, Popover, PresenceDot } from 'nacre-ui'

/** 菜单的行首、行尾和放不下的长列表：同一组项放进 DropdownMenu、MenuContent、LongPressMenu */
const last = signal('')
const open = signal('')
const pick = (label: string) => () => last.set(label)
const icons = () => [
  { label: '复制', icon: 'copy' as const, shortcut: '⌘C', onSelect: pick('复制') },
  { label: '置顶', icon: 'star' as const, checked: true, onSelect: pick('置顶') },
  { label: '归档', shortcut: '⌘E', onSelect: pick('归档') },
]
const QUEUES = Array.from({ length: 20 }, (_, i) => `队列 ${i + 1}`)
const queue = signal('队列 17')
const queues = () => QUEUES.map((label) => ({ label, checked: queue() === label, onSelect: () => queue.set(label) }))

const content = (id: string, body: () => JSX.Element) => (
  <Popover
    open={open() === id}
    onOpenChange={(next) => open.set(next ? id : '')}
    flush
    trigger={({ open: shown, ref }) => <Button testID={`${id}-trigger`} viewRef={ref} expanded={shown()}>{id}</Button>}
  >
    {body()}
  </Popover>
)

mount(() => (
  <View class="flex-1 bg-background p-4 gap-3">
    <View class="flex-row gap-3">
      <DropdownMenu testID="drop" align="start" trigger={<Button testID="drop-trigger">drop</Button>} items={icons} />
      {content('content', () => <MenuContent testID="content" width={200} entries={icons()} onClose={() => open.set('')} />)}
      <DropdownMenu testID="dots" align="start" trigger={<Button testID="dots-trigger">dots</Button>}
        items={() => [{ label: '在线', leading: <PresenceDot kind="online" />, onSelect: pick('在线') }, { label: '其他', onSelect: pick('其他') }]} />
      {content('long', () => <MenuContent testID="long" width={200} value={queue()} entries={QUEUES.map((label) => ({ label, value: label }))} onSelect={(item) => item.value && queue.set(item.value)} onClose={() => open.set('')} />)}
      <DropdownMenu testID="many" align="start" trigger={<Button testID="many-trigger">many</Button>} items={queues} />
    </View>
    <LongPressMenu testID="press" items={queues}>
      <View testID="press-body" class="h-12 px-4 justify-center"><Text class="text-foreground">长按我</Text></View>
    </LongPressMenu>
    <Text testID="last">{last() || '-'}</Text>
    <Text testID="queue">{queue()}</Text>
  </View>
))
