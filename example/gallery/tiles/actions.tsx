import { Text, View } from 'nsh'
import { Avatar, Button, Card, FormGroup, FormRow, Icon, IconButton, Kbd, ListRow, OVERLAY_CLASS, Switch, TEXT_SIZE, Tag, ToolbarButton, overlayStyle } from 'nacre-ui'
import { tx } from '../../../docs/i18n'
import { uiText } from '../../../text'
import { customers, seed } from './cast'
import { TileDialog, TileMenu } from './overlay'
import type { MenuLine } from './overlay'
import { typed } from './scene'
import type { TileScene } from './scene'

/** 按下「解决工单」，等接口，工单变成已解决 */
export const button: TileScene = {
  steps: [1600, 1300, 2100], poster: 0,
  render: (step) => (
    <Card variant="tile" size="sm" class="w-76">
      <View class="flex-row items-center gap-2">
        <Text class={`flex-1 truncate ${TEXT_SIZE.title} font-semibold text-foreground`}>{tx('出金未到账', 'Withdrawal not received', '出金が未着', '出金未到賬')}</Text>
        <Tag variant="soft" tone={step() === 2 ? 'success' : 'warning'} label={step() === 2 ? tx('已解决', 'Solved', '解決済み', '已解決') : tx('处理中', 'Open', '対応中', '處理中')} />
      </View>
      <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{tx('银行已确认入账，客户收到短信。', 'The bank confirmed the credit and the customer got a text.', '銀行で着金を確認済み。お客様にも通知が届きました。', '銀行已確認入賬，客戶收到短訊。')}</Text>
      <View class="flex-row justify-end gap-2 pt-1">
        <Button size="md">{tx('转交', 'Hand over', '引き継ぐ', '轉交')}</Button>
        <Button size="md" variant="primary" loading={step() === 1} icon={step() === 2 ? 'check' : undefined}>
          {step() === 2 ? tx('已解决', 'Solved', '解決済み', '已解決') : tx('解决工单', 'Solve ticket', '解決にする', '解決工單')}
        </Button>
      </View>
    </Card>
  ),
}

/** 接待设置：打开夜间 AI 接待，再关掉提示音，依次还原 */
export const switchTile: TileScene = {
  steps: [1500, 1700, 1700, 1500], poster: 1,
  render: (step) => {
    const night = () => step() === 1 || step() === 2
    const sound = () => step() < 2
    const row = (label: string, checked: () => boolean, description?: string) => (
      <FormRow label={label} description={description} trailing={<Switch checked={checked()} onChange={() => {}} accessibilityLabel={label} />} />
    )
    return (
      <View class="w-76">
        <FormGroup>
          {row(tx('自动接入新会话', 'Accept new chats', '新規チャットを自動受付', '自動接入新會話'), () => true)}
          {row(tx('夜间由 AI 接待', 'AI answers at night', '夜間は AI が対応', '夜間由 AI 接待'), night, tx('22:00 到次日 08:00', '10 pm to 8 am', '22:00〜翌 8:00', '22:00 至翌日 08:00'))}
          {row(tx('新消息提示音', 'Message sound', 'メッセージの通知音', '新訊息提示音'), sound)}
        </FormGroup>
      </View>
    )
  },
}

/** 打开会话行的「更多」，往下走到「转给夜班组」，选中后菜单收起、会话行跟着变 */
export const dropdownMenu: TileScene = {
  steps: [1300, 650, 420, 620, 2000], poster: 3, align: 'top',
  render: (step) => {
    const open = () => step() >= 1 && step() <= 3
    const moved = () => step() === 4
    const items = (): MenuLine[] => [
      { label: tx('标记待处理', 'Mark as pending', '保留にする', '標記待處理'), icon: 'history' },
      { label: tx('转给夜班组', 'Move to night shift', '夜間チームへ転送', '轉給夜班組'), icon: 'arrow-right-left' },
      { label: tx('邀请评价', 'Ask for a rating', '評価を依頼', '邀請評價'), icon: 'star' },
      { type: 'separator' },
      { label: tx('结束会话', 'End chat', 'チャットを終了', '結束會話'), icon: 'close', destructive: true },
    ]
    return (
      <View class="w-76">
        <Card variant="tile" flush>
          <ListRow
            title={customers.grace()}
            subtitle={moved() ? tx('已转给夜班组', 'Moved to night shift', '夜間チームへ転送済み', '已轉給夜班組') : tx('想改一下出金的银行卡', 'I’d like to change my bank card', '出金先のカードを変更したい', '想改一下出金的銀行卡')}
            leading={<Avatar name={customers.grace()} colorSeed={seed.grace} size={32} />}
            revealActions="always"
            actions={<IconButton icon="more" label={tx('更多', 'More', 'その他', '更多')} pressed={open()} tooltip={null} />}
          />
        </Card>
        <View class="absolute right-0 top-13">
          <TileMenu open={open()} current={step() - 2} width={196} items={items()} />
        </View>
      </View>
    )
  },
}

/** 没写小记就结束会话：确认框等接口返回后收起，底下的会话变成已结束 */
export const dialog: TileScene = {
  steps: [2000, 1300, 1700], poster: 0,
  render: (step) => {
    const open = () => step() < 2
    return (
      <>
        <Card variant="tile" flush class="w-76">
          <ListRow title={customers.jason()} subtitle={tx('保证金比例怎么算？', 'How is margin worked out?', '証拠金率の計算方法は？', '保證金比例怎麼算？')}
            leading={<Avatar name={customers.jason()} colorSeed={seed.jason} size={32} />}
            trailingWidth={72} trailing={<Tag variant="status" tone={open() ? 'success' : 'neutral'} label={open() ? tx('进行中', 'Active', '対応中', '進行中') : tx('已结束', 'Ended', '終了', '已結束')} />} />
        </Card>
        <TileDialog open={open()}
          title={tx('还没写小记，要结束吗？', 'End without a summary?', 'メモなしで終了しますか？', '還沒寫小記，要結束嗎？')}
          description={tx('结束后，客户需要重新发起会话。', 'The customer will need to start a new chat.', '終了後は、お客様が新しく開始する必要があります。', '結束後，客戶需要重新發起會話。')}
          footer={<>
            <Button size="md">{tx('取消', 'Cancel', 'キャンセル', '取消')}</Button>
            <Button size="md" variant="primary" tone="destructive" loading={step() === 1}>{tx('结束会话', 'End chat', '終了する', '結束會話')}</Button>
          </>} />
      </>
    )
  },
}

/** AI 回答下面的一排图标钮：复制打勾、收藏点亮、重新生成转起来 */
export const iconButton: TileScene = {
  steps: [1500, 1400, 1400, 1700], poster: 2,
  render: (step) => (
    <Card variant="tile" size="sm" class="w-76">
      <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('出金一般 1–3 个工作日到账，银行处理完会发短信通知。', 'Withdrawals take 1–3 business days. Your bank texts you when it lands.', '出金は通常 1〜3 営業日で着金し、完了後に銀行から通知が届きます。', '出金一般 1–3 個工作日到賬，銀行處理完會發短訊通知。')}</Text>
      <View class="flex-row items-center gap-1 -ml-1.5">
        <IconButton icon={step() === 1 ? 'check' : 'copy'} iconColor={step() === 1 ? 'success-text' : undefined} label={tx('复制', 'Copy', 'コピー', '複製')} tooltip={null} />
        <IconButton icon="star" pressedIcon="star-filled" pressed={step() >= 2} label={tx('收藏', 'Save', '保存', '收藏')} tooltip={null} />
        <IconButton icon="refresh" loading={step() === 3} label={tx('重新生成', 'Regenerate', '再生成', '重新生成')} tooltip={null} />
        <IconButton icon="more" label={tx('更多', 'More', 'その他', '更多')} tooltip={null} />
      </View>
    </Card>
  ),
}

/** 打开自动翻译，客户的外语消息下面多出一行译文 */
export const toolbarButton: TileScene = {
  steps: [1700, 2600], poster: 1,
  render: (step) => {
    const [original, translated] = tx('Where is my withdrawal?|我的出金到哪一步了？', '我的出金到哪一步了？|Where is my withdrawal?', 'Where is my withdrawal?|出金はどうなっていますか？', 'Where is my withdrawal?|我的出金到哪一步了？').split('|') as [string, string]
    return (
      <Card variant="tile" size="sm" class="w-76">
        <View class="h-19 gap-1.5 justify-center">
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{original}</Text>
          <If when={step() === 1}><View class="gap-1.5"><View class="h-px bg-border" /><Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{translated}</Text></View></If>
        </View>
        <View class="flex-row items-center gap-0.5 -ml-1.5">
          <ToolbarButton display="icon" icon="quote" label={tx('快捷语', 'Saved replies', '定型文', '快捷語')} tooltip={null} />
          <ToolbarButton icon="translate" label={tx('自动翻译', 'Translate', '自動翻訳', '自動翻譯')} pressed={step() === 1} tooltip={null} />
          <ToolbarButton icon="ai" label={tx('写作助手', 'Writing help', '文章アシスト', '寫作助手')} tooltip={null} />
        </View>
      </Card>
    )
  },
}

const QUERY = 2
/** 打两个字，命令和跳页一起筛出来 */
export const commandPalette: TileScene = {
  steps: [1700, 260, 1900], poster: 0, align: 'top',
  render: (step) => {
    const all = [
      { label: tx('会话', 'Chats', 'チャット', '會話'), shortcut: '⌘1' },
      { label: tx('工作看板', 'Dashboard', 'ダッシュボード', '工作看板'), shortcut: '⌘2' },
      { label: tx('切换在线状态', 'Set my status', 'ステータスを変更', '切換在線狀態'), shortcut: '⇧⌘S' },
      { label: tx('导出会话记录', 'Export chat history', 'チャット履歴を書き出す', '匯出會話記錄'), shortcut: undefined },
    ]
    const query = () => typed(tx('会话', 'ch', 'チャ', '會話'), step(), QUERY)
    const at = (label: string) => query() ? label.toLowerCase().indexOf(query().toLowerCase()) : -1
    const found = () => all.filter((item) => !query() || at(item.label) >= 0)
    return (
      <View class={`${OVERLAY_CLASS} overflow-hidden`} style={{ ...overlayStyle(), width: 304 }}>
        <View class="h-13 px-4.5 flex-row items-center gap-3 border-b border-border">
          <Icon name="search" size={18} color="muted-foreground" />
          <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.bodyLg}`} classList={{ 'text-popover-foreground': query() !== '', 'text-text-tertiary': query() === '' }}>{query() || tx('搜索会话、命令…', 'Search chats, commands…', 'チャットやコマンドを検索…', '搜尋會話、命令…')}</Text>
          <Kbd>Esc</Kbd>
        </View>
        <View class="py-2">
          <Each of={found()}>
            {(row, index) => {
              const item = row()
              return (
                <View class="h-10 mx-2 px-2.5 rounded-(--r-menu-item) flex-row items-center gap-2" classList={{ 'bg-menu-current': index() === 0 }}>
                  <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} text-popover-foreground`}>
                    <If when={at(item.label) >= 0} else={item.label}>
                      {item.label.slice(0, at(item.label))}
                      <Text class="font-semibold text-foreground">{item.label.slice(at(item.label), at(item.label) + query().length)}</Text>
                      {item.label.slice(at(item.label) + query().length)}
                    </If>
                  </Text>
                  {item.shortcut ? <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{item.shortcut}</Text> : null}
                </View>
              )
            }}
          </Each>
        </View>
        <View class="h-10 px-4.5 flex-row items-center gap-4 border-t border-border">
          <View class="flex-row items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd><Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.command.move')}</Text></View>
          <View class="flex-row items-center gap-1.5"><Kbd>↵</Kbd><Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{uiText('ui.command.open')}</Text></View>
          <View class="flex-1" />
          <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{uiText('ui.command.results', [found().length])}</Text>
        </View>
      </View>
    )
  },
}
