import { Text, View, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, QueryTable } from 'nacre-ui'
import type { QuerySort } from 'nacre-ui'

function TableFocus() {
  const sort = signal<QuerySort | null>(null)
  const page = signal(1)
  const opened = signal<string[]>([])
  let afterTable: ViewRef | undefined
  return (
    <View class="flex-1">
      <QueryTable testID="sample" arrowKeys="page"
        columns={[{ key: 'customer', title: '客户', sortable: true }]} rows={[{ customer: '林嘉怡' }, { customer: '陈子安' }]}
        sort={sort()} onSortChange={(next) => sort.set(next)}
        onOpen={(row) => opened.update((list) => [...list, row.customer])}
        pager={{ page: page(), pageSize: 2, total: 6, onPage: (next) => page.set(next) }}
      />
      <Text testID="opened">{opened().join('、')}</Text>
      <Button testID="after-table" viewRef={(node) => { afterTable = node }} onPress={() => afterTable?.focus()}>完成</Button>
    </View>
  )
}

mount(TableFocus)
