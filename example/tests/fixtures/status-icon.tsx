import { Text, View, mount, signal } from 'nsh'
import {
  Alert, Button, Dialog, Drawer, Field, FixedTextField, FormGroup, FormRow, Popover, RetryRow, SearchField, SelectTrigger, StatusIcon, StatusText, TextField, TimeField,
} from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'

/** 状态图标、一句状态，以及字段报错时里面的控件跟不跟着变红。左边一列写明 invalid，当对照 */
const error = signal<string | null>('请填写原因')
const pop = signal(false)
const dialog = signal(false)
const drawer = signal(false)
const noop = () => {}

mount(() => (
  <View testID="page" class="flex-1 gap-3 p-6 items-start bg-background">
    <View class="flex-row gap-3">
      <StatusIcon testID="icon-alone" tone="destructive" label="发送失败" />
      <View class="flex-row items-center gap-1" testID="icon-beside">
        <StatusIcon tone="warning" />
        <Text class="text-small text-foreground">排队超过 5 分钟</Text>
      </View>
      <StatusText testID="status-long" tone="destructive" class="w-32">附件超过 20 MB，对方可能收不到，请换小一点的文件</StatusText>
      <StatusText testID="status-short" tone="success" size="xs">已连接</StatusText>
      <View class="w-60 gap-1">
        {(['neutral', 'info', 'success', 'warning', 'destructive'] as const).map((tone) => <Alert testID={`alert-${tone}`} tone={tone} size="sm">工单同步</Alert>)}
      </View>
    </View>
    <View class="w-60 gap-2">
      <TextField testID="ref-wrong" accessibilityLabel="对照：出错" invalid />
      <TextField testID="ref-fine" accessibilityLabel="对照：正常" />
      <SelectTrigger testID="ref-select-wrong" accessibilityLabel="对照：出错" value="一" invalid />
      <Field label="原因" error={error()} errorTestID="error">
        <View class="gap-2">
          <TextField testID="text" />
          <TextField testID="text-fine" accessibilityLabel="备注" invalid={false} />
          <FixedTextField testID="fixed" fixedText="转人工" />
          <SearchField testID="search" value="" onChange={noop} />
          <TimeField testID="time" value="09:00" onChange={noop} />
          <ComposerFrame testID="composer" value="" onChange={noop} />
          <SelectTrigger testID="select" accessibilityLabel="分类" value="一" />
          <Popover testID="pop" open={pop()} onOpenChange={pop.set} trigger={<Button testID="pop-open">更多</Button>}>
            <TextField testID="pop-text" accessibilityLabel="面板里的" />
          </Popover>
          <Button testID="dialog-open" onPress={() => dialog.set(true)}>新建</Button>
          <Dialog testID="dialog" open={dialog()} onClose={() => dialog.set(false)} title="新建分类">
            <TextField testID="dialog-text" accessibilityLabel="对话框里的" />
          </Dialog>
          <Button testID="drawer-open" onPress={() => drawer.set(true)}>详情</Button>
          <If when={drawer()}>
            <Drawer testID="drawer" width={300} onDismiss={() => drawer.set(false)}>
              <TextField testID="drawer-text" accessibilityLabel="抽屉里的" />
            </Drawer>
          </If>
        </View>
      </Field>
      <Button testID="fix" onPress={() => error.set(null)}>改对</Button>
    </View>
    <FormGroup>
      <FormRow label="回复时限" error="最少 1 分钟" trailing={<TextField testID="row-text" class="w-24" />} />
    </FormGroup>
    <RetryRow testID="retry" message="客户资料没有加载出来" onRetry={noop} />
  </View>
))
