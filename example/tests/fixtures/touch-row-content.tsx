import { Text, View, mount, signal } from 'nsh'
import { TouchGroup, TouchRow, touchSeparator } from 'nacre-ui'

// TouchRow 的 content：插槽建几次、只读行的读屏名、外层画线时的缩进
const made = signal<Record<string, number>>({})
function Probe(props: { name: string }) {
  made.set({ ...made(), [props.name]: (made()[props.name] ?? 0) + 1 })
  return <Text>{props.name}</Text>
}

const ready = signal(false)

mount(() => (
  <View class="flex-1 py-4 gap-4 bg-plane">
    <TouchGroup>
      <TouchRow testID="direct" label="直接放在分组里" onPress={() => {}} />
      <View class={touchSeparator()}>
        <TouchRow testID="wrapped" separatorByParent label="外层画线" onPress={() => {}} />
      </View>
      <TouchRow testID="readonly" accessibilityLabel="已锁定的小记" content={<Text>小记内容</Text>} />
      <TouchRow testID="probe" content={<Probe name="content" />} />
      <TouchRow testID="fallback" label="Placeholder" description="Loading" onPress={() => {}} content={<Text>First</Text>} />
      <TouchRow testID="cond" label="加载中" onPress={() => {}} content={ready() && <Text>已就绪</Text>} />
    </TouchGroup>
    <Text testID="made">{JSON.stringify(made())}</Text>
  </View>
))
