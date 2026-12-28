import { Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { CheckRow, Dialog, TextField, setUiLocale } from 'nacre-ui'

setUiLocale('zh-CN')
/** 页面自己包一层的对话框：上面多一句说明，正文原样转手 */
function FormDialog(props: { note?: string; children?: JSX.Element }) {
  return (
    <Dialog open title="新建工单" onClose={() => {}}>
      <If when={true}>
        <If when={props.note}>{(note) => <Text>{note()}</Text>}</If>
        {props.children}
      </If>
    </Dialog>
  )
}

const made = signal(0)
const title = signal('')
const urgent = signal(false)

/** 建一次数一次 */
function Counted() {
  made.set(made() + 1)
  return <Text testID="made">{`第 ${made()} 份`}</Text>
}

mount(() => (
  <View class="flex-1 bg-background">
    <FormDialog note={urgent() ? '加急的工单 30 分钟内要有人接' : undefined}>
      <Counted />
      <TextField testID="title" accessibilityLabel="标题" value={title()} onChange={(value) => title.set(value)} />
      <If when={title().length > 0}><Text testID="count">{`${title().length} 个字`}</Text></If>
      <CheckRow testID="urgent" label="加急" checked={urgent()} onChange={(on) => urgent.set(on)} />
    </FormDialog>
  </View>
))
