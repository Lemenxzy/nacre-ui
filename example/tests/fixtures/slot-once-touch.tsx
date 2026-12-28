import { Text, View, mount, signal } from 'nsh'
import { Button, DropdownMenu, LongPressMenu } from 'nacre-ui'

/** 手机上的菜单：触发器、被长按的内容也只该建一份 */
const counts = signal<Record<string, number>>({})

function Probe(props: { name: string }) {
  counts.set({ ...counts(), [props.name]: (counts()[props.name] ?? 0) + 1 })
  return <Text>{props.name}</Text>
}

mount(() => (
  <View class="p-4 gap-4 flex-1 bg-background">
    <DropdownMenu items={() => []} trigger={<Button><Probe name="trigger" /></Button>} />
    <LongPressMenu items={() => []}><Probe name="content" /></LongPressMenu>
    <Text testID="counts">{JSON.stringify(counts())}</Text>
  </View>
))
