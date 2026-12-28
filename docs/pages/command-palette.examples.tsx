import { Text, View, cleanup, computed, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { CommandPalette, CommandTrigger, TEXT_SIZE, SeparatedText, EMPTY_VALUE } from 'nacre-ui'
import type { CommandPaletteItem } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

const COMMANDS = (): CommandPaletteItem[] => [
  { id: 'go.chat', label: tx('会话', 'Chats', 'チャット', '會話'), group: tx('跳页', 'Go to', '移動', '跳頁'), shortcut: 'mod+1' },
  { id: 'go.dashboard', label: tx('工作看板', 'Dashboard', 'ダッシュボード', '工作看板'), group: tx('跳页', 'Go to', '移動', '跳頁'), shortcut: 'mod+2' },
  { id: 'cmd.status', label: tx('切换在线状态', 'Change status', 'ステータスを変更', '切換在線狀態'), group: tx('命令', 'Commands', 'コマンド', '命令'), keywords: ['online', 'status'], shortcut: 'mod+shift+s' },
  { id: 'cmd.refresh', label: tx('刷新会话列表', 'Refresh chat list', 'チャット一覧を更新', '重新整理會話列表'), group: tx('命令', 'Commands', 'コマンド', '命令'), keywords: ['reload'] },
  { id: 'cmd.export', label: tx('导出记录（无权限）', 'Export history (no permission)', '履歴をエクスポート（権限なし）', '匯出記錄（無權限）'), group: tx('命令', 'Commands', 'コマンド', '命令'), disabled: true },
]

export function CommandPaletteUsage() {
  const open = signal(false)
  const last = signal('')
  let trigger: ViewRef | undefined
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <CommandTrigger
        testID="demo-cmdp-trigger"
        label={tx('全局搜索', 'Search', '検索', '全域搜尋')}
        shortcut="mod+k"
        expanded={open()}
        viewRef={(node) => (trigger = node)}
        onPress={() => open.set(true)}
      />
      <Text testID="demo-cmdp-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次执行：', 'Last run: ', '前回の実行：', '上次執行：')}${last() || EMPTY_VALUE}`}</Text>
      <CommandPalette
        testID="demo-cmdp"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        placeholder={tx('搜索会话、命令…', 'Search chats and commands…', 'チャットやコマンドを検索…', '搜尋會話、命令…')}
        accessibilityLabel={tx('命令面板', 'Command palette', 'コマンドパレット', '命令面板')}
        items={COMMANDS()}
        onSelect={(item) => last.set(item.id)}
      />
    </View>
  )
}

/** 搜索词受控：按词向「会话」来源要结果（真实场景是各模块登记的来源），与固定命令拼在一起 */
export function CommandPaletteQuery() {
  const open = signal(false)
  const query = signal('')
  const last = signal('')
  let trigger: ViewRef | undefined
  const chats = [
    { id: 'C001', name: tx('林嘉怡', 'Lin Jiayi', 'リン・ジャイー', '林嘉怡') },
    { id: 'C002', name: tx('陈智源', 'Chen Zhiyuan', 'チェン・ジーユエン', '陳智源') },
  ]
  const items = computed<CommandPaletteItem[]>(() => {
    const q = query().trim().toLowerCase()
    const hits = q ? chats.filter((chat) => `${chat.name} ${chat.id}`.toLowerCase().includes(q)).map((chat) => ({ id: chat.id, label: chat.name, group: tx('会话', 'Chats', 'チャット', '會話') })) : []
    return [...hits, ...COMMANDS().filter((item) => [item.label, ...(item.keywords ?? [])].some((text) => text.toLowerCase().includes(q)))]
  })
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <CommandTrigger testID="demo-cmdp-query-trigger" label={tx('搜索会话', 'Search chats', 'チャットを検索', '搜尋會話')} expanded={open()} viewRef={(node) => (trigger = node)} onPress={() => open.set(true)} width={200} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次执行：', 'Last run: ', '前回の実行：', '上次執行：')}${last() || EMPTY_VALUE}`}</Text>
      <CommandPalette
        testID="demo-cmdp-query"
        open={open()}
        onClose={() => {
          open.set(false)
          query.set('')
        }}
        returnFocus={() => trigger}
        query={query()}
        onQueryChange={(q) => query.set(q)}
        items={items()}
        shouldFilter={false}
        renderPreview={(item) => chats.some((chat) => chat.id === item.id) ? <SeparatedText class={`p-3 ${TEXT_SIZE.body} text-popover-foreground`} parts={[item.label, item.id]} /> : null}
        placeholder={tx('输入姓名或编号', 'Type a name or ID', '名前または番号を入力', '輸入姓名或編號')}
        accessibilityLabel={tx('搜索会话', 'Search chats', 'チャットを検索', '搜尋會話')}
        emptyText={tx('没有这个客户的会话', 'No chats with this customer', 'この顧客のチャットはありません', '沒有這個客戶的會話')}
        onSelect={(item) => last.set(item.id)}
      />
    </View>
  )
}

/** 命令多到列表要滚：行尾的快捷键给覆盖式滚动条让位，不被压住 */
export function CommandPaletteLong() {
  const open = signal(false)
  const last = signal('')
  let trigger: ViewRef | undefined
  const items: CommandPaletteItem[] = Array.from({ length: 18 }, (_, i) => ({
    id: `cmd.${i + 1}`,
    label: `${tx('命令', 'Command', 'コマンド', '命令')} ${i + 1}`,
    group: i < 9 ? tx('常用', 'Frequent', 'よく使う', '常用') : tx('更多', 'More', 'その他', '更多'),
    shortcut: i < 9 ? `mod+shift+${i + 1}` : `mod+alt+${i - 8}`,
  }))
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <CommandTrigger testID="demo-cmdp-long-trigger" label={tx('全部命令', 'All commands', 'すべてのコマンド', '全部命令')} expanded={open()} viewRef={(node) => (trigger = node)} onPress={() => open.set(true)} width={200} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次执行：', 'Last run: ', '前回の実行：', '上次執行：')}${last() || EMPTY_VALUE}`}</Text>
      <CommandPalette
        testID="demo-cmdp-long"
        open={open()}
        onClose={() => open.set(false)}
        returnFocus={() => trigger}
        items={items}
        placeholder={tx('搜索命令…', 'Search commands…', 'コマンドを検索…', '搜尋命令…')}
        accessibilityLabel={tx('全部命令', 'All commands', 'すべてのコマンド', '全部命令')}
        onSelect={(item) => last.set(item.id)}
      />
    </View>
  )
}

/** 结果由服务端给：等的时候搜索框末尾转圈，上一次的结果先留着；第一次搜还没有结果时，列表的位置写「加载中…」 */
export function CommandPaletteLoading() {
  const open = signal(false)
  const loading = signal(false)
  const query = signal('')
  const last = signal('')
  const found = signal<CommandPaletteItem[]>([])
  let trigger: ViewRef | undefined
  const customers = () => [
    { id: 'C001', label: tx('林嘉怡', 'Casey Lin', '林 嘉怡', '林嘉怡') },
    { id: 'C002', label: tx('陈智源', 'Alex Chen', '陳 智源', '陳智源') },
    { id: 'C003', label: tx('周子涵', 'Jamie Zhou', '周 子涵', '周子涵') },
  ]
  let timer: ReturnType<typeof setTimeout> | undefined
  cleanup(() => clearTimeout(timer))
  const search = (text: string) => {
    query.set(text)
    clearTimeout(timer)
    const q = text.trim().toLowerCase()
    if (!q) {
      loading.set(false)
      found.set([])
      return
    }
    loading.set(true)
    timer = setTimeout(() => {
      found.set(customers().filter((one) => `${one.id} ${one.label}`.toLowerCase().includes(q)))
      loading.set(false)
    }, 1200)
  }
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <CommandTrigger testID="demo-cmdp-loading-trigger" label={tx('搜索客户', 'Search customers', '顧客を検索', '搜尋客戶')} expanded={open()} viewRef={(node) => (trigger = node)} onPress={() => open.set(true)} width={200} />
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('上次打开：', 'Last opened: ', '前回開いた項目：', '上次開啟：')}${last() || EMPTY_VALUE}`}</Text>
      <CommandPalette
        testID="demo-cmdp-loading"
        open={open()}
        onClose={() => {
          open.set(false)
          search('')
        }}
        returnFocus={() => trigger}
        query={query()}
        onQueryChange={search}
        items={found()}
        shouldFilter={false}
        loading={loading()}
        placeholder={tx('输入客户编号，如 C00', 'Type a customer ID, such as C00', '顧客番号を入力（例：C00）', '輸入客戶編號，如 C00')}
        accessibilityLabel={tx('搜索客户', 'Search customers', '顧客を検索', '搜尋客戶')}
        emptyText={query().trim() ? tx('没有这个客户', 'No such customer', '該当する顧客はいません', '沒有這個客戶') : tx('输入编号或姓名开始搜索', 'Type an ID or name to search', '番号または名前を入力して検索', '輸入編號或姓名開始搜尋')}
        onSelect={(item) => last.set(item.label)}
      />
    </View>
  )
}

/** 入口的每种状态。悬停、按下、焦点把指针放上去、按住、按 Tab 看 */
export function CommandTriggerTable() {
  const label = () => tx('全局搜索', 'Search', '検索', '全域搜尋')
  const long = () => tx('搜索会话、客户、工单和知识库', 'Search chats, customers, tickets and articles', 'チャット、顧客、チケット、記事を検索', '搜尋會話、客戶、工單和知識庫')
  const noop = () => {}
  return (
    <StateGrid
      testID="cmdp-trigger-table"
      columns={[tx('平常', 'Default', '通常', '平常'), tx('打开', 'Open', '展開', '開啟'), tx('禁用', 'Disabled', '無効', '停用'), tx('放不下', 'Truncated', '省略', '放不下')]}
      labelWidth={92}
      cellWidth={212}
      rows={[
        {
          label: 'shortcut',
          cells: [
            () => <CommandTrigger width={200} label={label()} shortcut="mod+k" onPress={noop} />,
            () => <CommandTrigger width={200} label={label()} shortcut="mod+k" expanded onPress={noop} />,
            () => <CommandTrigger testID="cmdp-trigger-disabled" width={200} label={label()} shortcut="mod+k" disabled onPress={noop} />,
            () => <CommandTrigger width={200} label={long()} shortcut="mod+k" onPress={noop} />,
          ],
        },
        {
          label: tx('没有快捷键', 'No shortcut', 'ショートカットなし', '沒有快捷鍵'),
          cells: [
            () => <CommandTrigger width={200} label={label()} onPress={noop} />,
            () => <CommandTrigger width={200} label={label()} expanded onPress={noop} />,
            () => <CommandTrigger width={200} label={label()} disabled onPress={noop} />,
            () => <CommandTrigger width={200} label={long()} onPress={noop} />,
          ],
        },
      ]}
    />
  )
}
