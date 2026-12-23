import { Text, View, host, mount, signal } from 'nsh'
import { Button, Field, FixedTextField, TextField } from 'nacre-ui'
import type { FixedTextValue } from 'nacre-ui'

/** 固定文字输入框反复禁用、恢复。在「备注」里打 1 禁用、打 2 恢复，焦点一直留在备注里 */
const value = signal<FixedTextValue>(host.params.empty ? { before: '', after: '' } : { before: 'A', after: 'B' })
const note = signal('')
const disabled = signal(host.params.disabled === true)

mount(() => (
  <View class="flex-1 gap-3 bg-background p-4">
    <Field label="引导语" description="会显示在回答下面" required>
      <FixedTextField testID="field" fixedText="转人工" placeholder="在前后写" autoFocus value={value()} onChange={value.set} disabled={disabled()} />
    </Field>
    <TextField
      testID="note"
      accessibilityLabel="备注"
      value={note()}
      onChange={(next) => {
        note.set(next)
        if (next.endsWith('1')) disabled.set(true)
        if (next.endsWith('2')) disabled.set(false)
      }}
    />
    <Text testID="value">{`${value().before}|${value().after}`}</Text>
    <Button testID="toggle" onPress={() => disabled.set(!disabled())}>切换禁用</Button>
    <Button testID="set" onPress={() => value.set({ before: '外', after: '部' })}>外部改值</Button>
  </View>
))
