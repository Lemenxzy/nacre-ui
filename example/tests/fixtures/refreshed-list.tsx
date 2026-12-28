import { Text, View, keymap, mount, signal, untracked } from 'nsh'
import { Button, SectionList } from 'nacre-ui'

// 记录没有 id 字段，靠 rowKey 认；每次刷新都换成新对象
type Row = { no: string }
const make = (count: number): Row[] => Array.from({ length: count }, (_, i) => ({ no: `r${i}` }))
const fresh = (rows: Row[]) => rows.map((row) => ({ ...row }))
const rows = signal(make(40))
const opened = signal<string | null>(null)
/** 点了别的行先问一句：f8 才真换过去 */
const asking = signal(false)
const wanted = signal<string | null>(null)
/** 两份数据各有各的当前行，f7 换 */
const other = signal(false)
const cursors = [signal<number | null>(null), signal<number | null>(null)] as const
const shared = signal(false)

mount(() => {
  keymap.bind({
    f1: () => rows.set([{ no: 'new' }, ...fresh(rows())]),
    f2: () => rows.set(fresh(rows()).filter((row) => row.no !== 'r1')),
    f5: () => {
      asking.set(true)
      opened.set('r0')
    },
    f6: () => {
      shared.set(true)
      cursors[0].set(1)
      cursors[1].set(1)
    },
    f7: () => {
      other.set(!other())
      rows.set(other() ? make(4).map((row) => ({ no: `other ${row.no}` })) : make(4))
    },
    f8: () => opened.set(wanted()),
  }, { when: 'always' })
  const at = () => rows().findIndex((row) => row.no === opened())
  return (
    <View class="flex-1 bg-background p-4 gap-2">
      <Button testID="before" onPress={() => {}}>before</Button>
      <View class="h-80">
        <SectionList testID="s" items={rows()} rowKey={(row) => row.no} rowHeight={36} opened={opened() === null ? null : at()}
          active={shared() ? cursors[other() ? 1 : 0] : undefined}
          onOpen={(row) => (untracked(asking) && untracked(opened) !== null ? wanted.set(row.no) : opened.set(row.no))}
          renderRow={(row) => ({ accessibilityLabel: row.no, content: <Text>{`row ${row.no}`}</Text> })} />
      </View>
      <Text testID="opened">{opened() ?? 'none'}</Text>
      <Text testID="cursors">{cursors.map((cursor) => String(cursor())).join(' ')}</Text>
    </View>
  )
})
