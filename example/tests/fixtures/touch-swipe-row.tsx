import { Text, View, mount, signal } from 'nsh'
import { SwipeRow, closeSwipeRows } from 'nacre-ui'

mount(() => {
  const log = signal<string[]>([])
  const rows = ['a', 'b']
  const hidden = signal<string[]>([])
  return (
    <View class="flex-1">
      <View testID="remove-a" role="button" onPress={() => hidden.set(['a'])}>
        <Text>移除 a</Text>
      </View>
      {rows.map((id) => (
        <If when={!hidden().includes(id)}>
        <SwipeRow
          rowKey={id}
          shift={40}
          testID={`row-${id}`}
          actions={[
            { key: 'flag', label: '标记', tone: 'brand', onPress: () => log.update((l) => [...l, `flag-${id}`]) },
            { key: 'delete', label: '删除', tone: 'destructive', onPress: () => log.update((l) => [...l, `delete-${id}`]) },
          ]}
        >
          <View testID={`body-${id}`} class="h-16 px-4 justify-center" onPress={() => log.update((l) => [...l, closeSwipeRows() ? `closed-${id}` : `open-${id}`])}>
            <Text>{`行 ${id}`}</Text>
          </View>
        </SwipeRow>
        </If>
      ))}
      <Text testID="log">{log().join(',')}</Text>
    </View>
  )
})
