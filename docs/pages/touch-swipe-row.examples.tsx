import { Text, View, signal } from 'nsh'
import { Avatar, SwipeRow, TEXT_SIZE, closeSwipeRows, SeparatedText, joinText } from 'nacre-ui'
import { tx } from '../i18n'

export function SwipeRowUsage() {
  const people = signal([
    { id: 'a', name: 'Amy Chen', note: tx('周五前回电', 'Call back by Friday', '金曜までに折り返し', '週五前回電') },
    { id: 'b', name: 'Ben Ito', note: tx('资料已补交', 'Documents submitted', '書類提出済み', '資料已補交') },
    { id: 'c', name: 'Cara Lin', note: tx('等待确认', 'Waiting for confirmation', '確認待ち', '等待確認') },
  ])
  const flagged = signal<string[]>([])
  return (
    <View class="bg-card rounded-xl overflow-hidden">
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
          <View testID={`swipe-row-${person.id}`} role="button" accessibilityLabel={joinText([person.name, flagged().includes(person.id) ? tx('已标记', 'Flagged', 'フラグ付き', '已標記') : null, person.note])}
            class="h-16 px-4 flex-row items-center gap-3" onPress={() => closeSwipeRows()}>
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

export function SwipeRowOpen() {
  const noop = () => {}
  const row = (id: string, name: string, note: string) => (
    <View testID={`swipe-body-${id}`} role="button" accessibilityLabel={joinText([name, note])} class="h-16 px-4 flex-row items-center gap-3" onPress={() => closeSwipeRows()}>
      <Avatar name={name} />
      <View class="flex-1 min-w-0">
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{name}</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{note}</Text>
      </View>
    </View>
  )
  const actions = (locked: boolean) => [
    { key: 'more', label: tx('更多', 'More', 'その他', '更多'), onPress: noop },
    { key: 'pending', label: tx('待办', 'To do', '要対応', '待辦'), tone: 'brand' as const, onPress: noop },
    { key: 'end', label: tx('结束', 'End', '終了', '結束'), tone: 'destructive' as const, disabled: locked, onPress: noop },
  ]
  return (
    <View class="bg-card rounded-xl overflow-hidden">
      <SwipeRow rowKey="open" testID="swipe-open" defaultOpen shift={64} actions={actions(false)}>
        {row('open', tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源'), tx('入金还没到账', 'Deposit not received', '入金が未反映', '入金還沒到賬'))}
      </SwipeRow>
      <SwipeRow rowKey="locked" testID="swipe-locked" shift={64} actions={actions(true)}>
        {row('locked', tx('周可欣', 'Zhou Kexin', 'ジョウ・カーシン', '周可欣'), tx('由二线支持接待，不能结束', 'Handled by tier 2, can’t be ended here', '二次サポートが対応中のため終了できません', '由二線支援接待，不能結束'))}
      </SwipeRow>
    </View>
  )
}
