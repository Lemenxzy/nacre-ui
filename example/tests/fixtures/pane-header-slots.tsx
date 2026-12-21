import { Text, View, mount, signal } from 'nsh'
import { PaneHeader } from 'nacre-ui'

// 每个插槽只建一次：插槽是 getter，判空和渲染各读一次就会建两份（订阅、effect 翻倍）
const made = signal<Record<string, number>>({})
function Probe(props: { name: string }) {
  made.set({ ...made(), [props.name]: (made()[props.name] ?? 0) + 1 })
  return <Text>{props.name}</Text>
}

mount(() => (
  <View class="flex-1 p-4 gap-4 bg-background">
    <PaneHeader title="t" detail={<Probe name="detail" />} actions={<Probe name="actions" />} />
    <PaneHeader><Probe name="children" /></PaneHeader>
    <PaneHeader title="f" detail={() => <Probe name="fn-detail" />} />
    <PaneHeader title="hidden" detail={<Probe name="hidden-detail" />}><Text>自定义标题区</Text></PaneHeader>
    <Text testID="made">{JSON.stringify(made())}</Text>
  </View>
))
