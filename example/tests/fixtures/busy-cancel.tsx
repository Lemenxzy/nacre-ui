import { Text, View, host, mount, signal } from 'nsh'
import { Button, ConfirmPopover, MediaButton, Popover, TOUCH, TouchComposer } from 'nacre-ui'

// 动作做到一半：不会再跑第二遍。确认气泡等到有结果才收，手机输入卡片的取消照常能用
mount(() => {
  const runs = signal(0)
  const sends = signal(0)
  const cancels = signal(0)
  const sending = signal(false)
  const presses = signal(0)
  const small = signal(false)
  let finish: (() => void) | undefined
  host.on('finish', () => finish?.())
  return (
    <View class="flex-1 items-start gap-3 p-4 bg-background">
      <Text class="text-foreground">{`删除 ${runs()} 次`}</Text>
      <ConfirmPopover testID="confirm" title="删除这条备注？" trigger={{ icon: 'trash', label: '删除备注', testID: 'confirm-trigger' }}
        onConfirm={() => { runs.update((n) => n + 1); return new Promise<void>((resolve) => { finish = resolve }) }} />
      <Text class="text-foreground">{`按图 ${presses()} 次`}</Text>
      <MediaButton testID="media" accessibilityLabel="回执.png" loading width={64} height={64} onPress={() => presses.update((n) => n + 1)}><View /></MediaButton>
      <Popover testID="small" open={small()} onOpenChange={(open) => small.set(open)} trigger={<Button testID="small-trigger">筛选</Button>}>
        <View class="gap-2">
          <Button testID="small-first">甲</Button>
          <Button testID="small-last">乙</Button>
        </View>
      </Popover>
      <Button testID="after">后面的按钮</Button>
      <If when={TOUCH}>
        <Text class="text-foreground">{`发送 ${sends()} 次，取消 ${cancels()} 次`}</Text>
        <TouchComposer testID="note" label="小记" expanded submitLabel="保存" cancelLabel="取消" value="已核实" canSubmit loading={sending()}
          onChange={() => {}} onCancel={() => { cancels.update((n) => n + 1); sending.set(false) }} onSubmit={() => { sends.update((n) => n + 1); sending.set(true) }} />
      </If>
    </View>
  )
})
