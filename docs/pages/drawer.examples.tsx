import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, Dialog, Drawer, DrawerHeader, Presence, TEXT_SIZE, SeparatedText, EMPTY_VALUE } from 'nacre-ui'
import { tx } from '../i18n'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

function FakeTable(props: { onPress?: () => void }) {
  return (
    <View class="p-3 gap-2">
      {[['陈志远', '港股开户'], ['林嘉怡', '出金未到账'], ['Michael Wong', '二线支持'], ['周可欣', '资料补充']].map((row) => (
        <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />
      ))}
      <If when={props.onPress}>
        {(press) => (
          <Button testID="demo-under" size="sm" variant="secondary" class="self-start" onPress={() => press()()}>
            页面上的按钮
          </Button>
        )}
      </If>
    </View>
  )
}

export function DrawerUsage() {
  const open = signal(true)
  const n = signal(1)
  const hit = signal(false)
  return (
    <Frame>
      {(room) => (
        <>
          <FakeTable onPress={() => hit.set(true)} />
          <If when={hit()}>
            <Text class={`px-3 ${TEXT_SIZE.small} text-muted-foreground`}>点到了页面</Text>
          </If>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer width={360} minWidth={280} room={room()} leave={leave}>
                <DrawerHeader
                  testID="demo-drawer"
                  title={`第 ${n()} 条`}
                  stepper={{ prevLabel: '上一条', nextLabel: '下一条', onPrev: n() > 1 ? () => n.set(n() - 1) : undefined, onNext: () => n.set(n() + 1) }}
                  closeLabel="关闭"
                  onClose={() => open.set(false)}
                />
                <Text class={`p-3 ${TEXT_SIZE.body} text-muted-foreground`}>详情内容</Text>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}

export function DrawerDismiss() {
  const open = signal(true)
  const reason = signal('')
  const confirming = signal(false)
  return (
    <Frame>
      {(room) => (
        <>
          <View class="p-3 gap-2 items-start">
            <Button testID="demo-dismiss-open" size="sm" variant="secondary" onPress={() => open.set(true)}>
              {tx('打开详情', 'Open details', '詳細を開く', '打開詳情')}
            </Button>
            <Text testID="demo-dismiss-reason" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次收起：', 'Last dismissed by: ', '前回閉じた理由：', '上次收起：')}${reason() || EMPTY_VALUE}`}</Text>
          </View>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer
                width={360}
                minWidth={280}
                room={room()}
                leave={leave}
                onDismiss={(why) => {
                  reason.set(why)
                  open.set(false)
                }}
              >
                <DrawerHeader testID="demo-dismiss" title={tx('会话详情', 'Chat details', 'チャット詳細', '會話詳情')} closeLabel={tx('关闭', 'Close', '閉じる', '關閉')} onClose={() => open.set(false)} />
                <View class="p-3 gap-2 items-start">
                  <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{tx('Esc 或点抽屉外面收起', 'Escape or a press outside dismisses it', 'Esc か外側のクリックで閉じる', 'Esc 或點抽屜外面收起')}</Text>
                  <Button testID="demo-dismiss-confirm" size="sm" variant="secondary" onPress={() => confirming.set(true)}>
                    {tx('结束会话', 'End chat', 'チャットを終了', '結束會話')}
                  </Button>
                </View>
                <Dialog
                  testID="demo-dismiss-dialog"
                  open={confirming()}
                  onClose={() => confirming.set(false)}
                  width="sm"
                  title={tx('结束会话？', 'End this chat?', 'チャットを終了しますか？', '結束會話？')}
                  description={tx('这时按 Esc 只关对话框，抽屉留着', 'Escape now closes only the dialog; the drawer stays', 'ここで Esc を押すとダイアログだけが閉じ、ドロワーは残る', '這時按 Esc 只關對話框，抽屜留著')}
                />
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}

export function DrawerStack() {
  const sub = signal(false)
  return (
    <Frame>
      {(room) => (
        <>
          <FakeTable />
          <Drawer width={360} minWidth={280} room={room()}>
            <If
              when={sub()}
              else={
                <View class="flex-1">
                  <DrawerHeader testID="demo-stack" title={tx('通话详情', 'Call details', '通話詳細', '通話詳情')} closeLabel={tx('关闭', 'Close', '閉じる', '關閉')} onClose={() => {}} />
                  <Button testID="demo-push" size="sm" variant="secondary" class="m-3 self-start" onPress={() => sub.set(true)}>
                    {tx('打开客诉工单', 'Open complaint ticket', '苦情チケットを開く', '打開客訴工單')}
                  </Button>
                </View>
              }
            >
              <View class="flex-1">
                <DrawerHeader testID="demo-stack" title={tx('客诉工单', 'Complaint ticket', '苦情チケット', '客訴工單')} back={{ label: tx('返回 通话详情', 'Back to Call details', '通話詳細に戻る', '返回 通話詳情'), onPress: () => sub.set(false) }} closeLabel={tx('关闭', 'Close', '閉じる', '關閉')} onClose={() => sub.set(false)} />
                <Text class={`p-3 ${TEXT_SIZE.body} text-muted-foreground`}>{tx('第 2 层盖住第 1 层，同宽', 'The second level covers the first at the same width', '2 層目が同じ幅で 1 層目を覆う', '第 2 層蓋住第 1 層，同寬')}</Text>
              </View>
            </If>
          </Drawer>
        </>
      )}
    </Frame>
  )
}

export function DrawerNarrow() {
  return (
    <Frame testID="demo-narrow-frame">
      {(room) => (
        <>
          <FakeTable />
          <Drawer width={855} room={room()}>
            <View testID="demo-narrow-surface" class="flex-1">
              <DrawerHeader title="容器放不下时最小 480" closeLabel="关闭" onClose={() => {}} />
            </View>
          </Drawer>
        </>
      )}
    </Frame>
  )
}

export function DrawerWidth() {
  const width = signal(480)
  return (
    <Frame>
      {(room) => (
        <>
          <FakeTable />
          <Drawer testID="demo-width" width={width()} minWidth={280} pageMin={160} room={room()} handleAccessibilityLabel="调整宽度" onWidthChange={(w) => width.set(w)}>
            <DrawerHeader title={`宽 ${width()}`} closeLabel="关闭" onClose={() => {}} />
          </Drawer>
        </>
      )}
    </Frame>
  )
}
