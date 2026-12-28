import { Text, View, mount, signal } from 'nsh'
import { Dialog, Drawer, DrawerHeader } from 'nacre-ui'

/** 浮层的插槽也只该建一次：建两份时，里面的输入框、订阅都多一份看不见的 */
const counts = signal<Record<string, number>>({})
const heading = signal(false)

function Probe(props: { name: string }) {
  counts.set({ ...counts(), [props.name]: (counts()[props.name] ?? 0) + 1 })
  return <Text>{props.name}</Text>
}

mount(() => (
  <View class="flex-1 bg-background">
    <Text testID="counts">{JSON.stringify(counts())}</Text>
    <Drawer width={320} minWidth={280} room={800} autoFocus={false}>
      <DrawerHeader title="drawer" closeLabel="close" actions={<Probe name="drawer-actions" />} onClose={() => {}} />
      <Probe name="drawer-body" />
    </Drawer>
    <Dialog open={!heading()} title="dialog" onClose={() => heading.set(true)} footer={<Probe name="dialog-footer" />}><Probe name="dialog-body" /></Dialog>
    <Dialog open={heading()} title="dialog" onClose={() => {}} header={<Probe name="dialog-header" />} />
  </View>
))
