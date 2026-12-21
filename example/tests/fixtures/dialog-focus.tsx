import { Text, View, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Dialog, TextField } from 'nacre-ui'
const log = signal<string[]>([])
const open = signal(false)
const mark = (name: string) => () => log.update((l) => [...l, name])
let trigger: ViewRef | undefined
mount(() => (
  <View class="p-6 gap-3 flex-1 bg-background">
    <View testID="t" role="button" ref={(n) => (trigger = n)} onFocus={mark('trigger')} onPress={() => open.set(true)} class="p-2 bg-muted self-start"><Text>open</Text></View>
    <View role="button" onFocus={mark('page-after')} onPress={() => {}} class="p-2 bg-muted self-start"><Text>page</Text></View>
    <Text testID="log" accessibilityLabel={log().join(",")}>{log().join(",") || "-"}</Text>
    <Dialog open={open()} onClose={() => open.set(false)} title="T" returnFocus={() => trigger} testID="d">
      <TextField testID="field" multiline accessibilityLabel="原因" onFocus={mark('field')} />
      <View role="button" onFocus={mark('a')} onPress={() => {}} class="p-2 bg-muted"><Text>A</Text></View>
      <View role="button" onFocus={mark('b')} onPress={() => {}} class="p-2 bg-muted"><Text>B</Text></View>
    </Dialog>
  </View>
))
