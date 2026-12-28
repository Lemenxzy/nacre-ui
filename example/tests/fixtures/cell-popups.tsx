import { Text, View, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, ContextMenuHost, Dialog, Popover, QueryTable, ScrollArea, SectionList, confirmNear } from 'nacre-ui'

/** 每行自己画四个按钮：开一个有正文的对话框、开一个内容能滚动的气泡、开一个放着长列表的对话框、问一句确认。did 依次记下按到了什么、打开了哪一行 */
type Row = { id: string }
const rows: Row[] = Array.from({ length: 12 }, (_, i) => ({ id: `r${i + 1}` }))
const people: Row[] = Array.from({ length: 20 }, (_, i) => ({ id: `第 ${i + 1} 人` }))
const did = signal<string[]>([])
const note = (what: string) => did.update((all) => [...all, what])

function Cell(props: { id: string }) {
  const dialog = signal(false)
  const popover = signal(false)
  const picker = signal(false)
  let remove: ViewRef | undefined
  return (
    <View class="flex-row gap-2">
      <Button testID={`edit-${props.id}`} size="xs" onPress={() => dialog.set(true)}>编辑</Button>
      <Dialog open={dialog()} onClose={() => dialog.set(false)} title="编辑" footer={<Button testID="dialog-ok" onPress={() => { note('按钮行'); dialog.set(false) }}>好</Button>}>
        <Button testID="dialog-body" onPress={() => note('正文')}>正文里的按钮</Button>
      </Dialog>
      <Popover
        open={popover()}
        onOpenChange={popover.set}
        trigger={<Button testID={`more-${props.id}`} size="xs" onPress={() => popover.set(true)}>说明</Button>}
      >
        <ScrollArea class="h-24 w-48"><Button testID="popover-body" onPress={() => { note('气泡'); popover.set(false) }}>气泡里的按钮</Button></ScrollArea>
      </Popover>
      <Button testID={`pick-${props.id}`} size="xs" onPress={() => picker.set(true)}>选人</Button>
      <Dialog open={picker()} onClose={() => picker.set(false)} title="选人" bodyScroll={false}>
        <View class="h-60">
          <SectionList testID="people" items={people} section={() => '全部'} rowHeight={36} onOpen={(row) => { note(row.id); picker.set(false) }}
            renderRow={(row) => ({ accessibilityLabel: row.id, content: <Text>{row.id}</Text> })} />
        </View>
      </Dialog>
      <Button testID={`remove-${props.id}`} size="xs" viewRef={(node) => { remove = node }} onPress={() => { if (remove) void confirmNear(remove, { title: `删除 ${props.id}？` }) }}>删除</Button>
    </View>
  )
}

mount(() => (
  <View class="flex-1 bg-background p-4 gap-3">
    <Button testID="before" onPress={() => {}}>前面的按钮</Button>
    <QueryTable
      testID="table"
      columns={[{ key: 'id', title: '编号', width: 100 }, { key: 'own', title: '自己画的', width: 280, render: (row) => <Cell id={row.id} /> }]}
      rows={rows}
      onOpen={(row) => note(`打开 ${row.id}`)}
    />
    <Text testID="did">{did().join(' ')}</Text>
    <ContextMenuHost />
  </View>
))
