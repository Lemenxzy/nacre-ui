import { Text, View, mount, signal } from 'nsh'
import { Button, TextField } from 'nacre-ui'

/** 表单的值一开始没有，重置后又变回没有；最后一个从头到尾不给 value */
const name = signal<string | undefined>(undefined)
const notes = signal<string | undefined>(undefined)

mount(() => (
  <View class="flex-1 bg-background gap-3 p-4" style={{ width: 360 }}>
    <TextField testID="name" accessibilityLabel="姓名" value={name()} onChange={name.set} maxLength={12} counter />
    <TextField testID="notes" accessibilityLabel="备注" multiline value={notes()} onChange={notes.set} />
    <TextField testID="own" accessibilityLabel="自己记着" />
    <Text testID="name-value">{name() ?? '没有'}</Text>
    <Text testID="notes-value">{notes() ?? '没有'}</Text>
    <Button testID="reset" onPress={() => { name.set(undefined); notes.set(undefined) }}>重置</Button>
  </View>
))
