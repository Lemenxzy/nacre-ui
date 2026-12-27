import { Text, View, host, mount, signal, untracked } from 'nsh'
import { Button, Dialog, Field, FixedTextField, TextField } from 'nacre-ui'
import type { FixedTextValue } from 'nacre-ui'

/** 固定文字输入框反复禁用、恢复。在「备注」里打 1 禁用、打 2 恢复，焦点一直留在备注里；在输入框里按回车，禁用正在编辑的自己 */
const value = signal<FixedTextValue>(host.params.empty ? { before: '', after: '' } : { before: 'A', after: 'B' })
const note = signal('')
const disabled = signal(host.params.disabled === true)
/** 得到、失去焦点各报了几次 */
const focus = signal('')
const report = (event: string) => focus.set(untracked(focus) + event)
const dialog = signal(false)

mount(() => (
  <View class="flex-1 gap-3 bg-background p-4">
    <Field label="引导语" description="会显示在回答下面" required>
      <FixedTextField testID="field" fixedText="转人工" placeholder="在前后写" autoFocus value={value()} onChange={value.set} disabled={disabled()} onSubmit={() => disabled.set(true)} onFocus={() => report('得')} onBlur={() => report('失')} />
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
    <Text testID="focus">{focus()}</Text>
    <Button testID="toggle" onPress={() => disabled.set(!disabled())}>切换禁用</Button>
    <Button testID="set" onPress={() => value.set({ before: '外', after: '部' })}>外部改值</Button>
    <Button testID="open-dialog" onPress={() => dialog.set(true)}>对话框</Button>
    <Dialog open={dialog()} onClose={() => dialog.set(false)} title="改引导语">
      <FixedTextField testID="in-dialog" fixedText="转人工" accessibilityLabel="对话框里" onFocus={() => report('进')} onBlur={() => report('出')} />
    </Dialog>
  </View>
))
