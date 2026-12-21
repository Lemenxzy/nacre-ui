import { Text, View, signal } from 'nsh'
import { Avatar, SwipeRow, TEXT_SIZE, closeSwipeRows, SeparatedText } from 'nacre-ui'
import { tx } from '../i18n'

export function SwipeRowUsage() {
  const people = signal([
    { id: 'a', name: 'Amy Chen', note: tx('周五前回电', 'Call back by Friday', '金曜までに折り返し', '週五前回電') },
    { id: 'b', name: 'Ben Ito', note: tx('资料已补交', 'Documents submitted', '書類提出済み', '資料已補交') },
    { id: 'c', name: 'Cara Lin', note: tx('等待确认', 'Waiting for confirmation', '確認待ち', '等待確認') },
  ])
  const flagged = signal<string[]>([])
  return (
    <View class="bg-card">
      {people().map((person) => (
        <SwipeRow
          rowKey={person.id}
          shift={64}
          testID={`swipe-${person.id}`}
          actions={[
            { key: 'flag', label: flagged().includes(person.id) ? tx('取消标记', 'Unflag', '解除', '取消標記') : tx('标记', 'Flag', 'フラグ', '標記'), tone: 'brand', onPress: () => flagged.update((ids) => (ids.includes(person.id) ? ids.filter((id) => id !== person.id) : [...ids, person.id])) },
            { key: 'delete', label: tx('删除', 'Delete', '削除', '刪除'), tone: 'destructive', onPress: () => people.update((list) => list.filter((p) => p.id !== person.id)) },
          ]}
        >
          <View testID={`swipe-row-${person.id}`} class="h-16 px-4 flex-row items-center gap-3" onPress={() => closeSwipeRows()}>
            <Avatar name={person.name} />
            <View class="flex-1 min-w-0">
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{person.name}</Text>
              <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground`} parts={[flagged().includes(person.id) ? tx('已标记', 'Flagged', 'フラグ付き', '已標記') : null, person.note]} />
            </View>
          </View>
        </SwipeRow>
      ))}
    </View>
  )
}
