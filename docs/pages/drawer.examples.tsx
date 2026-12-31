import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, DescriptionItem, DescriptionList, Dialog, Drawer, DrawerHeader, EMPTY_VALUE, Presence, ScrollArea, SeparatedText, Swap, TEXT_SIZE } from 'nacre-ui'
import { tx } from '../i18n'

function Frame(props: { testID?: string; height?: number; children?: (room: () => number) => JSX.Element }) {
  const room = signal(0)
  return (
    <View testID={props.testID} class="w-full rounded-xl border border-border bg-background overflow-hidden" style={{ height: props.height ?? 320 }} onLayout={(e) => room.set(Math.floor(e.bounds.size.width))}>
      {props.children?.(room)}
    </View>
  )
}

const close = () => tx('关闭', 'Close', '閉じる', '關閉')
const callDetails = () => tx('通话详情', 'Call details', '通話の詳細', '通話詳情')
const complaint = () => tx('客诉工单', 'Complaint ticket', '苦情チケット', '客訴工單')

const calls = () => [
  [tx('陈志远', 'Alex Chen', '陳 志遠', '陳志遠'), tx('港股开户', 'Account opening', '口座開設', '港股開戶')],
  [tx('林嘉怡', 'Casey Lin', '林 嘉怡', '林嘉怡'), tx('出金未到账', 'Withdrawal not received', '出金の未着', '出金未到賬')],
  ['Michael Wong', tx('二线支持', 'Tier 2 support', '二次対応', '二線支援')],
  [tx('周可欣', 'Jamie Zhou', '周 可欣', '周可欣'), tx('资料补充', 'Missing documents', '書類の追加', '資料補充')],
]

/** 抽屉盖住的那一页：几行记录，下面放按钮 */
function Page(props: { children?: JSX.Element }) {
  return (
    <View class="p-(--space-panel) gap-2 items-start">
      {calls().map((row) => <SeparatedText class={`${TEXT_SIZE.body} text-foreground`} parts={row} />)}
      {props.children}
    </View>
  )
}

export function DrawerUsage() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  /** 抽屉里是第几条 */
  const at = signal(0)
  const refreshed = signal(false)
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <View class="flex-row items-center gap-2">
              <Button testID="demo-usage-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>{tx('打开详情', 'Open details', '詳細を開く', '打開詳情')}</Button>
              <Button testID="demo-under" onPress={() => refreshed.set(true)}>{tx('刷新列表', 'Refresh list', '一覧を更新', '重新整理列表')}</Button>
            </View>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>
              {refreshed() ? tx('刚刚更新', 'Updated just now', 'たった今更新しました', '剛剛更新') : tx('10:32 更新', 'Updated 10:32', '10:32 に更新', '10:32 更新')}
            </Text>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              // 页面一进来就开着，不抢焦点
              <Drawer width={360} minWidth={280} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger}>
                <DrawerHeader
                  testID="demo-drawer"
                  title={calls()[at()]?.[0]}
                  stepper={{
                    prevLabel: tx('上一条', 'Previous', '前へ', '上一條'),
                    nextLabel: tx('下一条', 'Next', '次へ', '下一條'),
                    onPrev: at() > 0 ? () => at.set(at() - 1) : undefined,
                    onNext: at() < calls().length - 1 ? () => at.set(at() + 1) : undefined,
                  }}
                  closeLabel={close()}
                  onClose={() => open.set(false)}
                />
                <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>{tx('客户来电询问出金进度，已转二线跟进。', 'The customer called about a withdrawal; tier 2 is following up.', '出金の進捗について入電。二次対応へ引き継ぎ済み。', '客戶來電詢問出金進度，已轉二線跟進。')}</Text>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}

/** 打开时焦点进抽屉；Esc、点外面、点关闭收起后，焦点回到「打开详情」 */
export function DrawerDismiss() {
  const open = signal(false)
  const reason = signal('')
  const confirming = signal(false)
  let trigger: ViewRef | undefined
  let endButton: ViewRef | undefined
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-dismiss-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>
              {tx('打开详情', 'Open details', '詳細を開く', '打開詳情')}
            </Button>
            <Text testID="demo-dismiss-reason" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次收起：', 'Last dismissed by: ', '前回閉じた理由：', '上次收起：')}${reason() || EMPTY_VALUE}`}</Text>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer
                testID="demo-dismiss-drawer"
                width={360}
                minWidth={280}
                room={room()}
                leave={leave}
                returnFocus={() => trigger}
                onDismiss={(why) => {
                  reason.set(why)
                  open.set(false)
                }}
              >
                <DrawerHeader testID="demo-dismiss" title={tx('会话详情', 'Chat details', 'チャット詳細', '會話詳情')} closeLabel={close()} onClose={() => open.set(false)} />
                <View class="px-(--space-panel) py-3 gap-3 items-start">
                  <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{tx('按 Esc 或点抽屉外面收起', 'Press Escape or click outside to dismiss', 'Esc キーまたは外側のクリックで閉じる', '按 Esc 或點抽屜外面收起')}</Text>
                  <Button testID="demo-dismiss-confirm" viewRef={(node) => (endButton = node)} onPress={() => confirming.set(true)}>
                    {tx('结束会话', 'End chat', 'チャットを終了', '結束會話')}
                  </Button>
                </View>
                <Dialog
                  testID="demo-dismiss-dialog"
                  open={confirming()}
                  returnFocus={() => endButton}
                  onClose={() => confirming.set(false)}
                  width="sm"
                  title={tx('结束会话？', 'End this chat?', 'チャットを終了しますか？', '結束會話？')}
                  description={tx('这时按 Esc 只关对话框，抽屉留着。', 'Escape now closes only the dialog; the drawer stays.', 'ここで Esc を押すとダイアログだけが閉じます。', '這時按 Esc 只關對話框，抽屜留著。')}
                  footer={
                    <>
                      <Button testID="demo-dismiss-cancel" onPress={() => confirming.set(false)}>{tx('取消', 'Cancel', 'キャンセル', '取消')}</Button>
                      <Button
                        testID="demo-dismiss-end"
                        variant="primary"
                        tone="destructive"
                        onPress={() => {
                          confirming.set(false)
                          open.set(false)
                        }}
                      >
                        {tx('结束会话', 'End chat', '終了する', '結束會話')}
                      </Button>
                    </>
                  }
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
  const open = signal(true)
  let trigger: ViewRef | undefined
  const sub = signal(false)
  const closeAll = () => {
    open.set(false)
    sub.set(false)
  }
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-stack-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>{tx('打开通话详情', 'Open call details', '通話の詳細を開く', '打開通話詳情')}</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer testID="demo-stack-drawer" width={360} minWidth={280} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger} level={sub() ? 2 : 1}>
                <Swap value={sub()} motion={() => (sub() ? 'forward' : 'back')} class="flex-1">
                  <If
                    when={sub()}
                    else={
                      <>
                        <DrawerHeader testID="demo-stack" title={callDetails()} closeLabel={close()} onClose={closeAll} />
                        <View class="px-(--space-panel) py-3 items-start">
                          <Button testID="demo-push" onPress={() => sub.set(true)}>{tx('打开客诉工单', 'Open the complaint ticket', '苦情チケットを開く', '打開客訴工單')}</Button>
                        </View>
                      </>
                    }
                  >
                    <DrawerHeader testID="demo-stack" title={complaint()} back={{ label: tx('返回 通话详情', 'Back to Call details', '通話の詳細に戻る', '返回 通話詳情'), onPress: () => sub.set(false) }} closeLabel={close()} onClose={closeAll} />
                    <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>{tx('出金超过 3 个工作日未到账，客户要求主管回电。', 'A withdrawal is more than 3 business days late and the customer asked for a call from a supervisor.', '出金から 3 営業日を過ぎても着金せず、責任者からの折り返しを希望。', '出金超過 3 個工作日未到賬，客戶要求主管回電。')}</Text>
                  </If>
                </Swap>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}

/** 内容比抽屉长：头部不动，正文自己滚，上下还有内容的一边淡出 */
export function DrawerLong() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  const item = (label: string, value: string) => <DescriptionItem label={label} value={value} />
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-long-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>{tx('打开工单', 'Open ticket', 'チケットを開く', '打開工單')}</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer width={360} minWidth={280} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger}>
                <DrawerHeader testID="demo-long" title={complaint()} detail="T20261101002" closeLabel={close()} onClose={() => open.set(false)} />
                <ScrollArea fade focusable accessibilityLabel={complaint()} testID="demo-long-body" class="flex-1 min-h-0" contentClass="px-(--space-panel) py-4 gap-4">
                  <DescriptionList>
                    {item(tx('客户', 'Customer', '顧客', '客戶'), tx('林嘉怡', 'Casey Lin', '林 嘉怡', '林嘉怡'))}
                    {item(tx('渠道', 'Channel', 'チャネル', '渠道'), tx('电话', 'Phone', '電話', '電話'))}
                    {item(tx('创建时间', 'Created', '作成日時', '建立時間'), '2026-11-01 10:02')}
                    {item(tx('处理人', 'Assignee', '担当者', '處理人'), tx('陈志远', 'Alex Chen', '陳 志遠', '陳志遠'))}
                    {item(tx('优先级', 'Priority', '優先度', '優先級'), tx('高', 'High', '高', '高'))}
                    {item(tx('出金金额', 'Amount', '出金額', '出金金額'), 'HKD 128,000.00')}
                  </DescriptionList>
                  <Text class={`${TEXT_SIZE.body} text-foreground`}>
                    {tx(
                      '客户 10 月 28 日提交出金，银行显示处理中，至今未到账。客户已来电两次，第一次答复次日到账，没有兑现。已核对收款账户与姓名一致，资金在 10 月 29 日离开托管行，正在向收款行查询。',
                      'The customer requested a withdrawal on October 28. The bank still shows it as processing and the money has not arrived. They have called twice; the first reply promised next-day arrival, which did not happen. The receiving account matches the customer’s name, the funds left the custodian on October 29, and we are asking the receiving bank.',
                      '10 月 28 日に出金を申請。銀行では処理中のままで、まだ着金していない。入電は 2 回目で、初回は翌日着金と案内したが着金しなかった。受取口座と名義は一致。10 月 29 日に保管銀行から送金済みで、受取銀行に照会中。',
                      '客戶 10 月 28 日提交出金，銀行顯示處理中，至今未到賬。客戶已來電兩次，第一次答覆次日到賬，沒有兌現。已核對收款賬戶與姓名一致，資金在 10 月 29 日離開託管行，正在向收款行查詢。',
                    )}
                  </Text>
                  <Text class={`${TEXT_SIZE.body} text-foreground`}>
                    {tx(
                      '客户要求主管在今天 18:00 前回电，并说明延误原因。回电前先确认收款行的回复，到账时间写进工单，再给客户发一条短信。',
                      'The customer wants a supervisor to call before 18:00 today and explain the delay. Before calling, confirm what the receiving bank says, write the arrival time into the ticket, then text the customer.',
                      '本日 18:00 までに責任者から折り返し、遅延の理由を説明してほしいとの要望。折り返し前に受取銀行の回答を確認し、着金予定をチケットに記入してから SMS を送る。',
                      '客戶要求主管在今天 18:00 前回電，並說明延誤原因。回電前先確認收款行的回覆，到賬時間寫進工單，再給客戶發一則短訊。',
                    )}
                  </Text>
                </ScrollArea>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}

export function DrawerNarrow() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  return (
    <Frame testID="demo-narrow-frame">
      {(room) => (
        <>
          <Page>
            <Button testID="demo-narrow-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>{tx('打开详情', 'Open details', '詳細を開く', '打開詳情')}</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer width={855} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger}>
                <View testID="demo-narrow-surface" class="flex-1">
                  <DrawerHeader testID="demo-narrow" title={callDetails()} closeLabel={close()} onClose={() => open.set(false)} />
                  <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>{tx('想要 855 宽，放不下就收窄，最窄 480。', 'It asks for 855, narrows when that doesn’t fit, and stops at 480.', '希望幅は 855。入らなければ狭まり、最小は 480。', '想要 855 寬，放不下就收窄，最窄 480。')}</Text>
                </View>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}

export function DrawerWidth() {
  const open = signal(true)
  let trigger: ViewRef | undefined
  const width = signal(480)
  return (
    <Frame>
      {(room) => (
        <>
          <Page>
            <Button testID="demo-width-open" viewRef={(node) => (trigger = node)} onPress={() => open.set(true)}>{tx('打开详情', 'Open details', '詳細を開く', '打開詳情')}</Button>
          </Page>
          <Presence when={open()}>
            {(_, leave) => (
              <Drawer testID="demo-width" width={width()} minWidth={280} pageMin={160} room={room()} leave={leave} autoFocus={false} returnFocus={() => trigger} onWidthChange={(w) => width.set(w)}>
                <DrawerHeader title={callDetails()} closeLabel={close()} onClose={() => open.set(false)} />
                <Text class={`px-(--space-panel) py-3 ${TEXT_SIZE.body} text-muted-foreground`}>{tx('拖左缘，或按 Tab 停到左缘再按 ← →。', 'Drag the left edge, or Tab to it and press ← →.', '左端をドラッグするか、Tab で左端に移動して ← → を押します。', '拖左緣，或按 Tab 停到左緣再按 ← →。')}</Text>
                <Text testID="demo-width-now" class={`px-(--space-panel) ${TEXT_SIZE.body} tabular-nums text-foreground`}>{tx('宽度', 'Width', '幅', '寬度')} {width()}</Text>
              </Drawer>
            )}
          </Presence>
        </>
      )}
    </Frame>
  )
}
