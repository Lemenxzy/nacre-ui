import { Text, View, host, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, ConfirmPopover, ContextMenuHost, Dialog, FocusRegion, OverlayScope, Popover, ScrollArea, ToastHost, confirmAt, confirmDialog, confirmNear, openContextMenu } from 'nacre-ui'

/** 要等接口的确认：接口由测试应答，result 是交回的结果，focus 是焦点所在 */
const result = signal('-')
const focused = signal('-')
const outer = signal(false)
/** 换壳、重新登录时宿主会卸掉再挂上 */
const hosted = signal(true)
host.on('host', (data) => hosted.set((data as { on: boolean }).on))

// 等着的网络请求会让测试的每一步都等它结束，所以接口用宿主消息代替：收到 reply 才算有结果
const waiting: { resolve: () => void; reject: (error: Error) => void }[] = []
host.on('reply', (data) => {
  const reason = (data as { reason?: string }).reason
  const next = waiting.shift()
  if (reason === undefined) next?.resolve()
  else next?.reject(new Error(reason))
})
const calls = signal<boolean[]>([])
const request = (checked: boolean) => {
  calls.set([...calls(), checked])
  return new Promise<void>((resolve, reject) => waiting.push({ resolve, reject }))
}
const note = (value: unknown) => result.set(JSON.stringify(value))
const errorText = (error: unknown) => (error instanceof Error ? error.message : '')

function Trigger(props: { id: string; onPress: (node: ViewRef | undefined) => void; viewRef?: (node: ViewRef) => void }) {
  let node: ViewRef | undefined
  return (
    <View onFocusIn={() => focused.set(props.id)} onFocusOut={() => focused.set('-')}>
      <Button testID={props.id} viewRef={(ref) => { node = ref; props.viewRef?.(ref) }} onPress={() => props.onPress(node)}>{props.id}</Button>
    </View>
  )
}

const remove = () => void confirmDialog({ testID: 'ask', title: '删除「售后」？', description: '删除后不可恢复。', confirmLabel: '删除', destructive: true, onConfirm: request, errorText }).then(note)
// 对话框开着时，绑在应用上的快捷键仍能触发
host.on('ask-again', remove)

/** 开关：关掉要确认，打开不用 */
const on = signal(true)

/** 浮层里再放一个气泡确认（管理分类、下载记录这样的面板） */
const panel = signal(false)

/** F6 会走到的另一个区域 */
let region: ViewRef | undefined

mount(() => (
  <OverlayScope main class="flex-1 bg-background p-4 gap-3">
    <Text testID="calls" class="text-foreground">{`calls ${JSON.stringify(calls())}`}</Text>
    <Text testID="result" class="text-foreground">{`result ${result()}`}</Text>
    <Text testID="focused" class="text-foreground">{`focus ${focused()}`}</Text>
    <View class="flex-row flex-wrap gap-2">
      <Trigger id="dialog" onPress={remove} />
      <Trigger id="dialog-default" onPress={() => void confirmDialog({ testID: 'ask', title: '停用这个队列？', confirmLabel: '停用', onConfirm: request }).then(note)} />
      <Trigger
        id="dialog-three"
        onPress={() =>
          void confirmDialog({ testID: 'ask', title: '有未保存的修改', description: '离开后修改会丢失。', confirmLabel: '保存', alternative: { label: '不保存' }, onConfirm: request, errorText }).then(note)}
      />
      <Trigger
        id="dialog-check"
        onPress={() =>
          void confirmDialog({ testID: 'ask', title: '删除这条过滤规则？', confirmLabel: '删除', destructive: true, checkbox: { label: '同时将发件人移出黑名单' }, onConfirm: request, errorText }).then(note)}
      />
      <Trigger id="dialog-plain" onPress={() => void confirmDialog({ testID: 'ask', title: '离开？', checkbox: { label: '不再提示', defaultChecked: true } }).then(note)} />
      <Trigger
        id="dialog-replaced"
        onPress={() => {
          void confirmDialog({ testID: 'ask', title: '先问的', confirmLabel: '删除', onConfirm: request, errorText }).then(note)
          setTimeout(() => void confirmDialog({ testID: 'next', title: '后问的' }), 1000)
        }}
      />
      <Trigger
        id="dialog-throws"
        onPress={() =>
          void confirmDialog({ testID: 'ask', title: '删除？', onConfirm: request, errorText: () => { throw new Error('文案出错') } }).then(note)}
      />
      <ConfirmPopover testID="skipped" title="删除？" skip={() => true} onConfirm={request} trigger={{ testID: 'skip', icon: 'trash', label: '不用问' }} />
      <ConfirmPopover testID="turn-off" title="关掉？" confirmLabel="关掉" skip={() => !on()} onConfirm={(checked) => request(checked).then(() => on.set(!on()))} errorText={errorText} trigger={{ testID: 'switch', icon: 'check', label: '自动回复' }} />
      <Trigger id="in-dialog" onPress={() => outer.set(true)} />
      <Popover testID="panel" open={panel()} onOpenChange={(open) => panel.set(open)} trigger={<Button testID="panel-trigger">分类</Button>}>
        <ConfirmPopover testID="panel-pop" title="删除这个分类？" onConfirm={request} errorText={errorText} trigger={{ testID: 'panel-delete', icon: 'trash', label: '删除' }} />
      </Popover>
    </View>
    <Dialog testID="outer" open={outer()} onClose={() => outer.set(false)} title="标签">
      <Trigger id="near-inner" onPress={(node) => void confirmNear(node, { testID: 'pop', title: '删除这个标签？', onConfirm: request, errorText }).then(note)} />
      <ConfirmPopover testID="inner-pop" title="删除这个标签？" onConfirm={request} errorText={errorText} trigger={{ testID: 'inner-popover', icon: 'trash', label: '移除' }} />
      <View
        testID="inner-row"
        class="p-2 bg-muted"
        onContextMenu={(e) => {
          const at = { x: e.pagePosition.x, y: e.pagePosition.y }
          void openContextMenu([{ label: '删除标签', onSelect: () => void confirmAt(at, { testID: 'pop', title: '删除这个标签？', onConfirm: request, errorText }).then(note) }], at)
        }}
      >
        <Text class="text-foreground">右键</Text>
      </View>
    </Dialog>
    <ScrollArea testID="scroll" scrollRef={(node) => host.on('scroll', (y) => node.scrollTo({ y: y as number, animated: false }))} class="h-40 bg-card" contentClass="p-2">
      <View class="h-10" />
      <View class="flex-row gap-2 justify-end">
        <FocusRegion id="region" order={1} entry={() => () => region?.focus()}><Trigger id="region" viewRef={(node) => (region = node)} onPress={() => {}} /></FocusRegion>
        <Trigger id="at" onPress={(node) => void confirmAt({ x: 60, y: 200 }, { returnFocus: () => node, testID: 'pop', title: '删除这一条？', onConfirm: request, errorText }).then(note)} />
        <Trigger id="near" onPress={(node) => void confirmNear(node, { testID: 'pop', title: '删除这一条？', onConfirm: request, errorText }).then(note)} />
        <Trigger
          id="near-full"
          onPress={(node) =>
            void confirmNear(node, { testID: 'pop', title: '有未保存的修改', confirmLabel: '保存', destructive: false, alternative: { label: '不保存' }, checkbox: { label: '记住这次选择' }, onConfirm: request, errorText }).then(note)}
        />
        <Trigger id="near-danger" onPress={(node) => void confirmNear(node, { testID: 'pop', title: '删除这一条？', alternative: { label: '全部删除', destructive: true }, onConfirm: request, errorText }).then(note)} />
        <View onFocusIn={() => focused.set('popover')} onFocusOut={() => focused.set('-')}>
          <ConfirmPopover testID="pop" title="删除？" onConfirm={request} errorText={errorText} trigger={{ testID: 'popover', icon: 'trash', label: '删除' }} />
        </View>
        <View onFocusIn={() => focused.set('popover-legacy')} onFocusOut={() => focused.set('-')}>
          <ConfirmPopover testID="pop" title="删除？" onConfirm={request} trigger={{ testID: 'popover-legacy', icon: 'trash', label: '旧用法' }} />
        </View>
      </View>
      <View class="h-96" />
    </ScrollArea>
    {/* 点外面：桌面上点击会继续传给页面 */}
    <View testID="page" class="flex-1" onPress={() => {}} onFocusIn={() => focused.set('page')} onFocusOut={() => focused.set('-')} />
    <If when={hosted()}><ContextMenuHost /></If>
    <ToastHost />
  </OverlayScope>
))
