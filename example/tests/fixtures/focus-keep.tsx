import { Storage, Text, View, mount, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, IconButton, InlineAction, ListRow, LoadMore, PaneHeader, PaneStack, QueryTable, SectionList, SelectMenu, SelectTrigger, ToolbarButton } from 'nacre-ui'
import type { SectionListHandle } from 'nacre-ui'

/** 换层、展开、变灰、加载完：一种情形一屏，前后各有一颗按钮。焦点一丢，下一次 Tab 就回到「前」 */
const kind = signal('')
void Storage.getItem('case').then((value) => kind.set(value ?? ''))
const did = signal<string[]>([])
const say = (word: string) => did.update((all) => [...all, word])
const Case = (props: { name: string; children?: JSX.Element }) => <If when={kind() === props.name}>{() => props.children}</If>

const page = signal<string | null>(null)
const topics = signal(['接待', '快捷回复'])
const expanded = signal<number | null>(null)
const rows = [{ id: 'T1' }, { id: 'T2' }, { id: 'T3' }]
const toggle = (index: number) => expanded.set(expanded() === index ? null : index)
const off = signal(false)
const names = signal(['甲', '乙', '丙'])
const items = signal(Array.from({ length: 3 }, (_, i) => ({ id: i })))
const team = signal('g0')
const teams = Array.from({ length: 12 }, (_, i) => ({ value: `g${i}`, label: `小组 ${i}` }))
const level = signal(1)

mount(() => {
  let list: SectionListHandle | undefined
  const removers = new Map<string, ViewRef>()
  let back: ViewRef | undefined
  let more: ViewRef | undefined
  return (
    <View class="flex-1 bg-background p-4 gap-3 items-start">
      <Button testID="before" onPress={() => say('前')}>前</Button>
      <Case name="pane">
        <PaneStack class="w-80 h-60" surfaceClass="bg-background" value={page()} base={
          <Each of={topics()} key={(one) => one}>{(one) => <ListRow testID={`row-${one()}`} title={one()} onPress={() => { say(`进${one()}`); page.set(one()) }} />}</Each>
        }>
          {(value) => (
            <View class="flex-1">
              <PaneHeader testID="p" title={value()} back={{ label: '返回', variant: 'icon', onPress: () => { say('返回'); page.set(null) } }} />
              <Button testID="drop" onPress={() => topics.update((all) => all.filter((one) => one !== value()))}>去掉这一项</Button>
            </View>
          )}
        </PaneStack>
      </Case>
      <Case name="expanded">
        <View class="w-150">
          <QueryTable testID="t" sizing="content" columns={[{ key: 'id', title: '编号' }]} rows={rows} expanded={expanded()} renderExpanded={(row) => <Text testID="body">{`${row.id} 的明细`}</Text>}
            rowActions={(_, index) => [{ key: 'detail', label: '明细', run: () => toggle(index) }]} />
        </View>
      </Case>
      <Case name="button"><Button testID="b" disabled={off()} onPress={() => { say('按'); off.set(true) }}>保存</Button></Case>
      <Case name="icon"><IconButton testID="b" icon="chevron-up" label="上移" disabled={off()} onPress={() => { say('按'); off.set(true) }} /></Case>
      <Case name="toolbar"><ToolbarButton testID="b" icon="chevron-up" label="上移" disabled={off()} onPress={() => { say('按'); off.set(true) }} /></Case>
      <Case name="inline"><InlineAction testID="b" disabled={off()} onPress={() => { say('按'); off.set(true) }}><Text>撤销</Text></InlineAction></Case>
      <Case name="remove">
        <Each of={names()} key={(one) => one}>
          {(one, index) => (
            <IconButton testID={`remove-${one()}`} icon="trash" label={`删除${one()}`} viewRef={(node) => removers.set(one(), node)}
              returnFocus={() => removers.get(names()[Math.min(index(), names().length - 1)] ?? '')} onPress={() => names.update((all) => all.filter((name) => name !== one()))} />
          )}
        </Each>
      </Case>
      <Case name="more">
        <View class="w-80 h-80">
          <SectionList testID="l" items={items()} handle={(handle) => { list = handle }} rowHeight={40} onOpen={(item) => say(`打开${item.id}`)} renderRow={(item) => ({ content: <Text>{`第 ${item.id} 条`}</Text> })}
            footer={<If when={items().length < 6}><LoadMore testID="more" onLoad={() => items.set(Array.from({ length: 6 }, (_, i) => ({ id: i })))} returnFocus={() => ({ focus: () => list?.focus(3) })} /></If>} />
        </View>
      </Case>
      <Case name="select">
        <SelectMenu testID="s" accessibilityLabel="小组" value={team()} onChange={team.set} options={teams}
          trigger={<SelectTrigger value={teams.find((one) => one.value === team())?.label} />} />
      </Case>
      <Case name="header">
        <PaneHeader testID="h" title={level() === 2 ? '工单' : '通话'}
          back={level() === 2 ? { label: '返回', viewRef: (node) => { back = node }, returnFocus: () => more, onPress: () => { say('返回'); level.set(1) } } : undefined}
          actions={<If when={level() === 1}><Button testID="open" viewRef={(node) => { more = node }} returnFocus={() => back} onPress={() => { say('打开'); level.set(2) }}>打开工单</Button></If>} />
      </Case>
      <Button testID="after" onPress={() => say('后')}>后</Button>
      <Text testID="did">{did().join(' ')}</Text>
    </View>
  )
})
