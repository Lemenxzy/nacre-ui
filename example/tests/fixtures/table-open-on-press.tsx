import { Text, View, mount, signal } from 'nsh'
import { QueryTable } from 'nacre-ui'

function TableOpenOnPress() {
  const opened = signal<string[]>([])
  return (
    <View class="flex-1">
      <QueryTable testID="sample" arrowKeys="page"
        columns={[{ key: 'customer', title: '客户' }]} rows={[{ customer: '林嘉怡' }, { customer: '陈子安' }]}
        onOpen={(row) => opened.update((list) => [...list, row.customer])}
        openOnPress={false}
      />
      <Text testID="opened">{opened().join('、')}</Text>
    </View>
  )
}

mount(TableOpenOnPress)
