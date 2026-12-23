import { Text, View, mount } from 'nsh'
import { IconButton, QueryTable, SectionList } from 'nacre-ui'
import type { RowAction } from 'nacre-ui'

/** 行尾操作的两种常驻：表格各行个数一致（strict），列表的操作一直显示（revealActions） */
type Item = { id: string; name: string; actions: string[] }
const ITEMS: Item[] = [
  { id: '1', name: '三个操作', actions: ['edit', 'toggle', 'delete'] },
  { id: '2', name: '两个操作', actions: ['edit', 'delete'] },
  { id: '3', name: '一个操作', actions: ['edit'] },
]
const actionsOf = (item: Item): RowAction[] => item.actions.map((key) => ({ key, label: key, run: () => {} }))

function Rows(props: { id: string; reveal?: 'always' }) {
  return (
    <View style={{ height: 180 }}>
      <SectionList
        testID={props.id}
        items={ITEMS}
        rowHeight={52}
        renderRow={(item) => ({
          content: <Text testID={`${props.id}-text-${item.id}`} class="text-foreground">{item.name}</Text>,
          revealActions: props.reveal,
          actions: <IconButton icon="more" label={item.name} testID={`${props.id}-more-${item.id}`} />,
        })}
      />
    </View>
  )
}

mount(() => (
  <View class="flex-1 bg-background">
    <View style={{ height: 180 }}>
      <QueryTable testID="strict" columns={[{ key: 'name', title: '名称' }]} rows={ITEMS} rowActions={actionsOf} inlineActions={1} actionsOverflow="strict" />
    </View>
    <Rows id="always" reveal="always" />
    <Rows id="hover" />
  </View>
))
