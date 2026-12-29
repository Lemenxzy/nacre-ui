import { Text, View, mount, signal } from 'nsh'
import { Button, Dialog, Drawer, Field, FixedTextField, Popover, TextField } from 'nacre-ui'
import type { FixedTextValue } from 'nacre-ui'

/** 固定文字输入框夹在普通输入框之间；另放一份在对话框、抽屉、气泡里 */
const value = signal<FixedTextValue>({ before: '您可以点击 ', after: ' 联系客服' })
const other = signal<FixedTextValue>({ before: '', after: '' })
const tiny = signal<FixedTextValue>({ before: 'A', after: '' })
const fixedText = signal('转人工')
const submitted = signal('')
const disabled = signal(false)
const dialog = signal(false)
const drawer = signal(false)
/** 抽屉此刻关不掉 */
const stuck = signal(false)
const popover = signal(false)
/** 抽屉里再开对话框；locked 时对话框不能随手关 */
const nested = signal(false)
const locked = signal(false)
const show = (v: FixedTextValue) => `${v.before}|${v.after}`
const inside = (testID: string) => <FixedTextField testID={testID} fixedText="转人工" accessibilityLabel={testID} />

mount(() => (
  <View class="flex-1 bg-background">
    <View class="gap-3 p-4" style={{ width: 360 }}>
      <TextField testID="before" accessibilityLabel="上一项" />
      <Field label="引导语" description="会显示在回答下面" required>
        <FixedTextField testID="field" fixedText={fixedText()} value={value()} onChange={value.set} maxLength={20} counter counterWarnAt={18} disabled={disabled()} onSubmit={(v) => submitted.set(show(v))} />
      </Field>
      <FixedTextField testID="empty" fixedText="转人工" accessibilityLabel="还没写" placeholder="在前后写" value={other()} onChange={other.set} />
      <FixedTextField testID="readonly" fixedText="转人工" accessibilityLabel="只读" readOnly defaultValue={{ before: '点击 ', after: ' 联系' }} />
      <FixedTextField testID="disabled" fixedText="转人工" accessibilityLabel="禁用" disabled defaultValue={{ before: '点击 ', after: ' 联系' }} />
      <TextField testID="after" accessibilityLabel="下一项" />
      <FixedTextField testID="tiny" fixedText="转人工" accessibilityLabel="只收一个字" maxLength={1} value={tiny()} onChange={tiny.set} />
      <Text testID="value">{show(value())}</Text>
      <Text testID="other">{show(other())}</Text>
      <Text testID="tiny-value">{show(tiny())}</Text>
      <Text testID="submitted">{submitted()}</Text>
      <Text testID="popover-state">{popover() ? '开着' : '收着'}</Text>
      <View class="flex-row flex-wrap gap-2">
        <Button testID="set" onPress={() => value.set({ before: '外部', after: '改值' })}>外部改值</Button>
        <Button testID="set-long" onPress={() => value.set({ before: '一二三四五六七八九十一二三四五六七八九十', after: '多出来' })}>外部超长</Button>
        <Button testID="locale" onPress={() => fixedText.set('Live agent')}>换语言</Button>
        <Button testID="toggle" onPress={() => disabled.set(!disabled())}>切换禁用</Button>
        <Button testID="open-dialog" onPress={() => dialog.set(true)}>对话框</Button>
        <Button testID="open-locked" onPress={() => (locked.set(true), dialog.set(true))}>不可关闭的对话框</Button>
        <Button testID="open-drawer" onPress={() => drawer.set(true)}>抽屉</Button>
        <Popover open={popover()} onOpenChange={popover.set} accessibilityLabel="气泡" surface="card" trigger={({ ref }) => <Button testID="open-popover" viewRef={ref}>气泡</Button>}>
          <View style={{ width: 200 }}>{inside('in-popover')}</View>
        </Popover>
      </View>
    </View>
    <Dialog open={dialog()} onClose={() => dialog.set(false)} title="改引导语" dismissible={!locked()} header={inside('in-header')} footer={inside('in-footer')}>{inside('in-dialog')}</Dialog>
    <If when={drawer()}>
      <Drawer width={240} room={640} onDismiss={stuck() ? undefined : () => drawer.set(false)}><View class="p-4 gap-3">{inside('in-drawer')}<Button testID="toggle-stuck" onPress={() => stuck.set(!stuck())}>能不能关</Button><Button testID="open-nested" onPress={() => nested.set(true)}>抽屉里的对话框</Button></View></Drawer>
    </If>
    <Dialog open={nested()} onClose={() => nested.set(false)} title="抽屉里的对话框" header={inside('in-nested')}>{null}</Dialog>
  </View>
))
