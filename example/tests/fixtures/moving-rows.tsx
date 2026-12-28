import { Text, View, keymap, mount, signal } from 'nsh'
import { QueryTable, SectionList, TextField, createTableState } from 'nacre-ui'

type Row = { id: string; n?: number }
/** 上面一个列表、下面一张表，各有各的数据和当前行。F 键模拟后台刷新，不挪焦点 */
const refresh = {
  // 上面来了一条新的
  f1: (old: Row[]) => [{ id: 'new' }, ...old],
  // 第一条被别人处理掉了
  f2: (old: Row[]) => old.slice(1),
  // b 没了
  f3: (old: Row[]) => old.filter((row) => row.id !== 'b'),
  // 最后一条没了
  f4: (old: Row[]) => old.slice(0, -1),
  // 整份换掉
  f5: () => [{ id: 'x' }, { id: 'y' }, { id: 'z' }],
  // 同样几条，都是新对象，倒过来排
  f6: (old: Row[]) => old.map((row) => ({ ...row })).reverse(),
  // 换成两条 id 一样的（数据本来不该这样，来了也不能打开别人）
  f7: () => [{ id: 'a', n: 1 }, { id: 'a', n: 2 }, { id: 'c' }],
  // 还是那几个对象，前两条对调
  f8: (old: Row[]) => [old[1]!, old[0]!, ...old.slice(2)],
}
const start = (): Row[] => [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
const kind = signal<'list' | 'table'>('list')
const scope = signal<'page' | 'focus'>('page')
const rows = signal(start())
const opened = signal('none')
/** 焦点在不在旁边那个输入框里 */
const away = signal('不在')
const state = createTableState()
const name = (row: Row) => `${row.id}${row.n ?? ''}`
const open = (row: Row) => opened.set(name(row))

mount(() => {
  keymap.bind({
    f9: () => { kind.set('table'); rows.set(start()); state.active.set(null) },
    f10: () => scope.set('focus'),
    ...Object.fromEntries(Object.entries(refresh).map(([key, change]) => [key, () => rows.set(change(rows()))])),
  }, { when: 'always' })
  return (
    <View class="flex-1 bg-background p-4 gap-2">
      <Text testID="names" accessibilityLabel={rows().map(name).join(' ')}>{rows().map(name).join(' ')}</Text>
      <Text testID="opened" accessibilityLabel={opened()}>{opened()}</Text>
      <TextField testID="elsewhere" accessibilityLabel={away()} value="" onChange={() => {}} onFocus={() => away.set('在')} onBlur={() => away.set('不在')} />
      <View class="h-60">
        <If when={kind() === 'list'} else={
          <QueryTable testID="table" state={state} rows={rows()} rowKey={(row: Row) => row.id} arrowKeys={scope()}
            columns={[{ key: 'id', title: '名字', width: 200, render: (row: Row) => <Text>{`cell ${name(row)}`}</Text> }]} onOpen={open} />
        }>
          <SectionList testID="list" active={state.active} items={rows()} rowHeight={36} keyScope={scope()} onOpen={open}
            renderRow={(row) => ({ accessibilityLabel: name(row), content: <Text>{`row ${name(row)}`}</Text> })} />
        </If>
      </View>
    </View>
  )
})
