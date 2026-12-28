// 自己拼的危险确认：「取消」给了 autoFocus。带输入框的那个，先进输入框
import { Text, View, mount, signal } from 'nsh'
import { Button, Dialog, TextField } from 'nacre-ui'

const open = signal<string | null>(null)
const log = signal('none')
const close = (word: string) => {
  log.set(word)
  open.set(null)
}

const Ask = (props: { id: string; field?: boolean }) => (
  <Dialog
    testID={props.id}
    open={open() === props.id}
    onClose={() => close('closed')}
    role="alertdialog"
    title="删除队列"
    footer={
      <>
        <Button testID={`${props.id}-cancel`} autoFocus onPress={() => close('cancelled')}>取消</Button>
        <Button testID={`${props.id}-confirm`} variant="primary" tone="destructive" onPress={() => close('deleted')}>删除</Button>
      </>
    }
  >
    {props.field ? <TextField value="" onChange={() => {}} onFocus={() => log.set('field')} accessibilityLabel="原因" /> : undefined}
  </Dialog>
)

mount(() => (
  <View class="flex-1 bg-background p-4 gap-2 items-start">
    <Text class="text-foreground">{`log ${log()}`}</Text>
    <Button testID="open-plain" onPress={() => open.set('plain')}>打开</Button>
    <Button testID="open-field" onPress={() => open.set('field')}>带输入框</Button>
    <Ask id="plain" />
    <Ask id="field" field />
  </View>
))
