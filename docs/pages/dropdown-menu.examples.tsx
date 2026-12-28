import { signal, Text, token, View } from 'nsh'
import { Button, confirmAt, ContextMenuHost, DropdownMenu, IconButton, LongPressMenu, MenuContent, openContextMenu, OverlayScope, Popover, PresenceDot, Switch, TEXT_SIZE, TOUCH, EMPTY_VALUE } from 'nacre-ui'
import type { PresenceKind } from 'nacre-ui'
import { tx } from '../i18n'

export function DropdownMenuUsage() {
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        align="start"
        trigger={(open) => <IconButton icon="more" label={tx('行操作', 'Row actions', '行の操作', '行操作')} pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
        items={() => [
          { label: tx('查看', 'View', '表示', '查看'), onSelect: () => last.set(tx('查看', 'View', '表示', '查看')) },
          { label: tx('分配…', 'Assign…', '割り当て…', '分配…'), onSelect: () => last.set(tx('分配', 'Assign', '割り当て', '分配')) },
          { label: tx('复制链接', 'Copy link', 'リンクをコピー', '複製連結'), onSelect: () => last.set(tx('复制链接', 'Copy link', 'リンクをコピー', '複製連結')) },
          { label: tx('归档', 'Archive', 'アーカイブ', '封存'), onSelect: () => last.set(tx('归档', 'Archive', 'アーカイブ', '封存')) },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次操作：', 'Last action: ', '前回の操作：', '上次操作：')}${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}

export function DropdownMenuEntries() {
  const last = signal('')
  const pinned = signal(true)
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        align="start"
        trigger={(open) => (
          <Button variant="outline" icon="more" trailingIcon="chevron-down" expanded={open()} pressed={open()} tooltip={open() ? null : undefined}>
            {tx('操作', 'Actions', '操作', '操作')}
          </Button>
        )}
        items={() => [
          { type: 'heading', label: tx('会话', 'Chat', 'チャット', '會話') },
          { label: tx('复制链接', 'Copy link', 'リンクをコピー', '複製連結'), icon: 'copy', shortcut: '⌘C', onSelect: () => last.set(tx('复制链接', 'Copy link', 'リンクをコピー', '複製連結')) },
          { label: tx('导出…', 'Export…', 'エクスポート…', '匯出…'), icon: 'export', shortcut: '⇧⌘E', onSelect: () => last.set(tx('导出', 'Export', 'エクスポート', '匯出')) },
          { label: tx('置顶', 'Pin', 'ピン留め', '置頂'), checked: pinned(), onSelect: () => pinned.update((v) => !v) },
          { label: tx('转接（无权限）', 'Transfer (no permission)', '転送（権限なし）', '轉接（無權限）'), icon: 'reply', disabled: true },
          { type: 'separator' },
          { label: tx('删除会话', 'Delete chat', 'チャットを削除', '刪除會話'), icon: 'trash', destructive: true, onSelect: () => last.set(tx('删除', 'Delete', '削除', '刪除')) },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('选了：', 'Selected: ', '選択：', '選了：')}${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}

export function DropdownMenuReason() {
  const last = signal('')
  const name = tx('使用指南', 'User guide', '使い方ガイド', '使用指南')
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        testID="demo-reason-menu"
        align="start"
        trigger={(open) => (
          <Button testID="demo-reason-trigger" variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            {tx('看板操作', 'Dashboard actions', 'ダッシュボードの操作', '看板操作')}
          </Button>
        )}
        items={() => [
          { label: tx('推送', 'Push', '配信', '推送'), icon: 'send', disabled: true, disabledReason: tx('没有推送权限', 'You can’t push this dashboard', '配信する権限がありません', '沒有推送權限'), onSelect: () => {} },
          { label: tx('编辑', 'Edit', '編集', '編輯'), icon: 'pencil', disabled: true, disabledReason: tx('张敏正在编辑，等保存后才能修改', 'Zhang Min is editing. You can edit once it’s saved.', '張敏さんが編集中です。保存されるまで編集できません', '張敏正在編輯，等保存後才能修改'), onSelect: () => {} },
          { type: 'separator' },
          { label: name, icon: 'file', external: true, onSelect: () => last.set(name) },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('选了：', 'Selected: ', '選択：', '選了：')}${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}

export function DropdownMenuSubmenu() {
  const preview = signal(true)
  const sort = signal('time')
  const SORTS = [
    { value: 'time', label: () => tx('时间', 'Time', '時間', '時間') },
    { value: 'name', label: () => tx('名称', 'Name', '名前', '名稱') },
    { value: 'size', label: () => tx('大小', 'Size', 'サイズ', '大小') },
  ]
  return (
    <View class="flex-row items-center gap-3">
      <DropdownMenu
        testID="view-menu"
        align="start"
        trigger={(open) => (
          <Button variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            {tx('视图', 'View', '表示', '檢視')}
          </Button>
        )}
        items={() => [
          { label: tx('显示预览', 'Show preview', 'プレビューを表示', '顯示預覽'), checked: preview(), onSelect: () => preview.update((v) => !v) },
          {
            label: tx('排序方式', 'Sort by', '並べ替え', '排序方式'),
            checked: true,
            submenu: SORTS.map((option) => ({ label: option.label(), checked: sort() === option.value, onSelect: () => sort.set(option.value) })),
          },
          { label: tx('分组方式（列表视图可用）', 'Group by (list view only)', 'グループ化（リスト表示のみ）', '分組方式（列表檢視可用）'), disabled: true, submenu: [] },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('排序：', 'Sort: ', '並べ替え：', '排序：')}${SORTS.find((option) => option.value === sort())?.label() ?? ''}`}</Text>
    </View>
  )
}

export function DropdownMenuConditional() {
  const canTransfer = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <DropdownMenu
        testID="demo-conditional-menu"
        align="start"
        trigger={(open) => (
          <Button testID="demo-conditional-trigger" variant="outline" trailingIcon="chevron-down" expanded={open()} pressed={open()}>
            {tx('会话操作', 'Chat actions', 'チャットの操作', '會話操作')}
          </Button>
        )}
        items={() => [
          { testID: 'demo-conditional-follow', label: tx('标记为待跟进', 'Mark for follow-up', 'フォローアップに設定', '標記為待跟進'), icon: 'star', onSelect: () => {} },
          canTransfer() && { testID: 'demo-conditional-transfer', label: tx('转接给其他坐席…', 'Transfer to another agent…', '他のエージェントに転送…', '轉接給其他坐席…'), icon: 'reply', onSelect: () => {} },
          { type: 'separator' },
          { testID: 'demo-conditional-end', label: tx('结束会话', 'End chat', 'チャットを終了', '結束會話'), icon: 'close', destructive: true, onSelect: () => {} },
        ]}
      />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('有转接权限', 'Can transfer', '転送権限あり', '有轉接權限')}</Text>
      <Switch testID="demo-conditional-switch" checked={canTransfer()} onChange={(next) => canTransfer.set(next)} accessibilityLabel={tx('有转接权限', 'Can transfer', '転送権限あり', '有轉接權限')} />
    </View>
  )
}

const PRESENCES: readonly { value: string; kind: PresenceKind; label: () => string }[] = [
  { value: 'online', kind: 'online', label: () => tx('在线', 'Online', 'オンライン', '在線') },
  { value: 'break', kind: 'break', label: () => tx('小休', 'On break', '休憩中', '小休') },
  { value: 'offline', kind: 'offline', label: () => tx('挂起', 'Away', '離席', '掛起') },
]

export function DropdownMenuValue() {
  const value = signal('break')
  const current = () => PRESENCES.find((p) => p.value === value()) ?? PRESENCES[0]
  return (
    <DropdownMenu
      testID="demo-dropdown-value"
      selectLike
      items={() => [
        { type: 'heading', label: tx('接待状态', 'Status', '受付状態', '接待狀態') },
        ...PRESENCES.map((p) => ({ label: p.label(), leading: <PresenceDot kind={p.kind} />, checked: value() === p.value, onSelect: () => value.set(p.value) })),
      ]}
      trigger={(open) => (
        <Button
          variant="ghost"
          pressed={open()}
          expanded={open()}
          icon={() => <PresenceDot kind={current().kind} />}
          trailingIcon="chevron-down"
          accessibilityLabel={`${tx('接待状态：', 'Status: ', '受付状態：', '接待狀態：')}${current().label()}`}
        >
          {current().label()}
        </Button>
      )}
    />
  )
}

/** 20 个队列，其中一个的名字很长 */
const QUEUES: readonly (() => string)[] = [
  () => tx('开户咨询', 'Account opening', '口座開設', '開戶查詢'),
  () => tx('身份核验', 'Identity checks', '本人確認', '身分核驗'),
  () => tx('跨境汇款到账时间查询（含节假日顺延与中转行扣费说明）', 'Cross-border transfer arrival times (including holiday delays and bank fees)', '海外送金の着金時期のお問い合わせ（祝日の遅延と中継銀行の手数料を含む）', '跨境匯款到賬時間查詢（含假期順延與中轉行收費說明）'),
  () => tx('入金', 'Deposits', '入金', '入金'),
  () => tx('出金', 'Withdrawals', '出金', '出金'),
  () => tx('换汇', 'Currency exchange', '両替', '換匯'),
  () => tx('股票', 'Stocks', '株式', '股票'),
  () => tx('基金', 'Funds', '投資信託', '基金'),
  () => tx('期权', 'Options', 'オプション', '期權'),
  () => tx('债券', 'Bonds', '債券', '債券'),
  () => tx('新股', 'IPOs', '新規公開株', '新股'),
  () => tx('融资', 'Margin', '信用取引', '孖展'),
  () => tx('行情', 'Market data', '相場情報', '行情'),
  () => tx('结单', 'Statements', '取引明細', '結單'),
  () => tx('税务', 'Tax', '税務', '稅務'),
  () => tx('活动', 'Promotions', 'キャンペーン', '活動'),
  () => tx('登录', 'Sign-in', 'ログイン', '登入'),
  () => tx('故障', 'App issues', '不具合', '故障'),
  () => tx('投诉', 'Complaints', '苦情', '投訴'),
  () => tx('其他', 'Other', 'その他', '其他'),
]

export function DropdownMenuLong() {
  const open = signal(false)
  const queue = signal('16')
  const items = () => QUEUES.map((label, i) => ({ label: label(), checked: queue() === String(i), onSelect: () => queue.set(String(i)) }))
  const target = () => (
    <View class="w-64 px-4 py-3 rounded-xl bg-card border border-border">
      <Text class={`${TEXT_SIZE.body} text-foreground`}>{TOUCH ? tx('长按转接到队列', 'Long-press to transfer', '長押しして転送', '長按轉接到隊列') : tx('右键转接到队列', 'Right-click to transfer', '右クリックして転送', '右鍵轉接到隊列')}</Text>
    </View>
  )
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-3">
        <DropdownMenu
          testID="demo-long-dropdown"
          align="start"
          items={items}
          trigger={(shown) => (
            <Button testID="demo-long-dropdown-trigger" variant="outline" trailingIcon="chevron-down" expanded={shown()} pressed={shown()}>
              {tx('转接到队列', 'Transfer to queue', 'キューに転送', '轉接到隊列')}
            </Button>
          )}
        />
        <Popover
          open={open()}
          onOpenChange={(next) => open.set(next)}
          flush
          trigger={({ open: shown, ref }) => (
            <IconButton testID="demo-long-content-trigger" icon="list" label={tx('选择队列', 'Choose a queue', 'キューを選択', '選擇隊列')} pressed={shown()} expanded={shown()} tooltip={shown() ? null : undefined} viewRef={ref} />
          )}
        >
          <MenuContent
            testID="demo-long-content"
            width={220}
            value={queue()}
            entries={QUEUES.map((label, i) => ({ label: label(), value: String(i) }))}
            onSelect={(item) => item.value && queue.set(item.value)}
            onClose={() => open.set(false)}
          />
        </Popover>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('当前队列：', 'Queue: ', '現在のキュー：', '目前隊列：')}${QUEUES[Number(queue())]()}`}</Text>
      </View>
      {TOUCH
        ? <LongPressMenu testID="demo-long-press" items={items}>{target()}</LongPressMenu>
        : <View testID="demo-long-context" onContextMenu={(e) => void openContextMenu(items(), e.pagePosition)}>{target()}</View>}
    </View>
  )
}

export function DropdownMenuHover() {
  return (
    <DropdownMenu
      openOnHover
      align="start"
      trigger={(open) => <IconButton icon="more" label={tx('更多操作', 'More actions', 'その他の操作', '更多操作')} pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />}
      items={() => [
        { label: tx('查看详情', 'View details', '詳細を表示', '查看詳情'), icon: 'eye', onSelect: () => {} },
        { label: tx('复制工单号', 'Copy ticket number', 'チケット番号をコピー', '複製工單號'), icon: 'copy', onSelect: () => {} },
        { label: tx('完结', 'Close', '完了', '完結'), icon: 'check', onSelect: () => {} },
      ]}
    />
  )
}

export function DropdownMenuLongPress() {
  const last = signal('')
  return (
    <View class="gap-2">
      <LongPressMenu
        testID="long-press-demo"
        items={() => [
          { label: tx('复制', 'Copy', 'コピー', '複製'), icon: 'copy', onSelect: () => last.set(tx('复制', 'Copy', 'コピー', '複製')) },
          { label: tx('删除', 'Delete', '削除', '刪除'), icon: 'trash', destructive: true, onSelect: () => last.set(tx('删除', 'Delete', '削除', '刪除')) },
        ]}
      >
        <View class="w-64 px-4 py-3 rounded-xl bg-card border border-border">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('长按这张卡片', 'Long-press this card', 'このカードを長押し', '長按這張卡片')}</Text>
        </View>
      </LongPressMenu>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次操作：', 'Last action: ', '前回の操作：', '上次操作：')}${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}

export function ContextMenuUsage() {
  const last = signal('')
  return (
    <View class="gap-2">
      <View
        testID="demo-context-target"
        class="w-64 px-4 py-3 rounded-xl bg-card border border-border"
        onContextMenu={(e) => {
          const at = e.pagePosition
          void openContextMenu(
            [
              { label: tx('复制会话编号', 'Copy chat ID', 'チャット ID をコピー', '複製會話編號'), icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('copy') },
              { label: tx('标记为待办', 'Mark as to-do', 'ToDo にする', '標記為待辦'), icon: 'clipboard-list', onSelect: () => last.set('todo') },
              { type: 'separator' },
              {
                label: tx('删除…', 'Delete…', '削除…', '刪除…'),
                icon: 'trash',
                destructive: true,
                onSelect: () => {
                  void confirmAt(at, { title: tx('确认删除此会话吗？', 'Delete this chat?', 'このチャットを削除しますか？', '確認刪除此會話嗎？') }).then((ok) => last.set(ok ? 'deleted' : 'kept'))
                },
              },
            ],
            at,
          )
        }}
      >
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('在这张卡片上右键', 'Right-click this card', 'このカードを右クリック', '在這張卡片上右鍵')}</Text>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次操作：', 'Last action: ', '前回の操作：', '上次操作：')}${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}

export function ContextMenuHostUsage() {
  const last = signal('')
  return (
    <OverlayScope class="self-stretch gap-2">
      <View
        testID="demo-host-target"
        class="w-64 px-4 py-3 rounded-xl bg-card border border-border"
        onContextMenu={(e) =>
          void openContextMenu(
            [
              { label: tx('复制工单号', 'Copy ticket number', 'チケット番号をコピー', '複製工單號'), icon: 'copy', onSelect: () => last.set(tx('复制工单号', 'Copy ticket number', 'チケット番号をコピー', '複製工單號')) },
              { label: tx('在新窗口打开', 'Open in new window', '新しいウインドウで開く', '在新視窗開啟'), icon: 'external-link', onSelect: () => last.set(tx('在新窗口打开', 'Open in new window', '新しいウインドウで開く', '在新視窗開啟')) },
            ],
            e.pagePosition,
          )
        }
      >
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('这一块当作一个窗口，在这里右键', 'This block stands in for a window: right-click here', 'この枠をウインドウに見立てています。ここを右クリック', '這一塊當作一個視窗，在這裡按右鍵')}</Text>
      </View>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次操作：', 'Last action: ', '前回の操作：', '上次操作：')}${last() || EMPTY_VALUE}`}</Text>
      <ContextMenuHost />
    </OverlayScope>
  )
}

const APPEARANCES = [
  { value: 'system', icon: 'monitor', label: () => tx('跟随系统', 'System', 'システムに合わせる', '跟隨系統') },
  { value: 'light', icon: 'sun', label: () => tx('浅色', 'Light', 'ライト', '淺色') },
  { value: 'dark', icon: 'moon', label: () => tx('深色', 'Dark', 'ダーク', '深色') },
] as const

export function MenuContentUsage() {
  const open = signal(false)
  const last = signal('')
  return (
    <View class="flex-row items-center gap-3">
      <Popover
        open={open()}
        onOpenChange={(next) => open.set(next)}
        flush
        trigger={({ open, ref }) => (
          <IconButton testID="demo-menuc-trigger" icon="more" label={tx('更多操作', 'More actions', 'その他の操作', '更多操作')} pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
        )}
      >
        <MenuContent
          testID="demo-menuc"
          width={220}
          onClose={() => open.set(false)}
          onSelect={(item) => last.set(item.label ?? '')}
          entries={[
            { type: 'heading', label: tx('会话', 'Chat', 'チャット', '會話') },
            { label: tx('标记待处理', 'Mark as pending', '保留にする', '標記待處理'), icon: 'history', shortcut: '⌘P' },
            { label: tx('转接…', 'Transfer…', '転送…', '轉接…'), icon: 'reply' },
            { label: tx('导出记录…（无权限）', 'Export history… (no permission)', '履歴をエクスポート…（権限なし）', '匯出記錄…（無權限）'), icon: 'download', disabled: true },
            { type: 'separator' },
            { testID: 'demo-menuc-end', label: tx('结束会话', 'End chat', 'チャットを終了', '結束會話'), icon: 'close', destructive: true },
          ]}
        />
      </Popover>
      <Text testID="demo-menuc-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次选择：', 'Last chosen: ', '前回の選択：', '上次選擇：')}${last() || EMPTY_VALUE}`}</Text>
    </View>
  )
}

export function MenuContentCheckable() {
  const open = signal(false)
  const appearance = signal<string>('system')
  const skin = signal<string>('teal')
  const icon = () => APPEARANCES.find((a) => a.value === appearance())?.icon ?? 'monitor'
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-theme-trigger" icon={icon()} label={tx('外观', 'Appearance', '外観', '外觀')} pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-theme"
        width={220}
        closeOnSelect={false}
        entries={[
          ...APPEARANCES.map((a) => ({ label: a.label(), icon: a.icon, checked: appearance() === a.value, onSelect: () => appearance.set(a.value) })),
          { type: 'separator' },
          { type: 'heading', label: tx('主题色', 'Accent', 'アクセント', '主題色') },
          { label: tx('青', 'Teal', 'ティール', '青'), swatch: '#00a3a3', checked: skin() === 'teal', onSelect: () => skin.set('teal') },
          { label: tx('中性', 'Neutral', 'ニュートラル', '中性'), swatch: token('foreground') as string, checked: skin() === 'neutral', onSelect: () => skin.set('neutral') },
        ]}
      />
    </Popover>
  )
}

export function MenuContentValue() {
  const open = signal(false)
  const sort = signal('latest')
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      align="start"
      flush
      trigger={({ open, ref }) => (
        <IconButton testID="demo-menuc-sort-trigger" icon="filter" label={tx('排序', 'Sort', '並べ替え', '排序')} pressed={open()} expanded={open()} tooltip={open() ? null : undefined} viewRef={ref} />
      )}
    >
      <MenuContent
        testID="demo-menuc-sort"
        width={200}
        value={sort()}
        onSelect={(item) => item.value && sort.set(item.value)}
        onClose={() => open.set(false)}
        entries={[
          { label: tx('最新消息在前', 'Newest first', '新しい順', '最新訊息在前'), value: 'latest' },
          { label: tx('等待最久在前', 'Longest wait first', '待ち時間の長い順', '等待最久在前'), value: 'waiting' },
          { label: tx('未读在前', 'Unread first', '未読を先に', '未讀在前'), value: 'unread' },
        ]}
      />
    </Popover>
  )
}
