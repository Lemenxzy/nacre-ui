import { Text, View, host, mount, signal } from 'nsh'
import { ConfirmPopover, ContextMenuHost, OverlayScope, ScrollArea } from 'nacre-ui'

/** 滚动区里一长列，确认气泡直接是这一列的一项，上面的内容已经滚出画面。接口由测试应答（宿主消息 reply，带 reason 就是失败）。`scope` 为 false 时窗口的根不包 OverlayScope */
const calls = signal(0)
let answer: { resolve: () => void; reject: (error: Error) => void } | undefined
host.on('reply', (data) => {
  const { reason } = data as { reason?: string }
  if (reason) answer?.reject(new Error(reason))
  else answer?.resolve()
})
const request = () => {
  calls.set(calls() + 1)
  return new Promise<void>((resolve, reject) => { answer = { resolve, reject } })
}

const Page = () => (
  <>
    <Text testID="calls" class="text-foreground">{`calls ${calls()}`}</Text>
    <ScrollArea testID="scroll" scrollRef={(node) => host.on('scroll', (y) => node.scrollTo({ y: y as number, animated: false }))} class="flex-1 min-h-0" contentClass="p-4 gap-2 items-start">
      <View class="w-full h-[640px] bg-muted" />
      <ConfirmPopover testID="pop" title="删除？" onConfirm={request} errorText={(error) => (error as Error).message} trigger={{ testID: 'delete', icon: 'trash', label: '删除' }} />
      <View class="w-full h-[640px] bg-muted" />
    </ScrollArea>
    <ContextMenuHost />
  </>
)

mount(() =>
  host.params.scope === false
    ? <View class="flex-1 bg-background"><Page /></View>
    : <OverlayScope main class="flex-1 bg-background"><Page /></OverlayScope>)
