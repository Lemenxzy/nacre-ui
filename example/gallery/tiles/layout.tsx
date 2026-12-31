import { Text, View, effect, untracked } from 'nsh'
import type { ScrollRef } from 'nsh'
import { Badge, Button, Card, Disclosure, DisclosureContent, Divider, Dock, DockIconTab, Field, FormActions, FormGroup, FormPane, FormRow, Icon, IconButton, ListBox, ListRow, PaneHeader, RecordDisclosure, ScrollArea, SeparatedText, StatusIcon, Swap, Switch, TEXT_SIZE, Tag, TextField } from 'nacre-ui'
import type { IconName } from 'nacre-ui'
import { tx } from '../../../docs/i18n'
import { agent, customers } from './cast'
import { beats, TILE_CONTENT, typed } from './scene'
import type { TileScene } from './scene'

const none = () => {}
const small = (text: string) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text}</Text>

/** 打开总开关，和它有关的两行才出现 */
export const formGroup: TileScene = {
  steps: [1700, 2500], poster: 1, align: 'top',
  render: (step) => {
    const label = tx('离线自动回复', 'Reply when offline', 'オフライン時の自動返信', '離線自動回覆')
    return (
      <View class={TILE_CONTENT}>
        <FormGroup title={tx('自动回复', 'Auto reply', '自動返信', '自動回覆')} hint={tx('改了马上生效。', 'Changes apply right away.', '変更はすぐに反映されます。', '改了馬上生效。')}>
          <FormRow label={label} trailing={<Switch checked={step() === 1} onChange={none} accessibilityLabel={label} />} />
          <If when={step() === 1}><FormRow label={tx('回复语', 'Message', 'メッセージ', '回覆語')} detail={tx('稍后联系您', 'Back soon', '後ほど連絡します', '稍後聯絡您')} /></If>
          <If when={step() === 1}><FormRow label={tx('生效时段', 'Active', '有効な時間帯', '生效時段')} detail="18:00–09:00" /></If>
        </FormGroup>
      </View>
    )
  },
}

const NAME = 5
/** 改了名称，底栏提醒没保存；点保存，等接口，存好了 */
export const formPane: TileScene = {
  steps: [1300, ...beats(NAME), 1300, 1200, 1500], poster: NAME + 1,
  render: (step) => {
    const label = tx('队列名称', 'Queue name', 'キューの名前', '隊列名稱')
    const saving = () => step() === NAME + 2
    const dirty = () => step() > 0 && step() < NAME + 3
    return (
      <View class="w-78 h-54 rounded-xl border border-border bg-background overflow-hidden">
        <FormPane variant="drawer" footer={<FormActions size="md" hint={dirty() ? tx('还没保存', 'Unsaved changes', '未保存', '還沒保存') : undefined} loading={saving()} submitDisabled={!dirty()} cancelDisabled={!dirty()} onCancel={none} onSubmit={none} />}>
          <Field label={label} required>
            <TextField size="md" value={tx('出入金', 'Payments', '入出金', '出入金') + typed(tx('加急专线', ' (priority)', '（至急）', '加急專線'), step(), NAME)} accessibilityLabel={label} />
          </Field>
          <Field label={tx('接待人数上限', 'Chats per agent', '同時対応の上限', '接待人數上限')}>
            <TextField size="md" value="8" accessibilityLabel={tx('接待人数上限', 'Chats per agent', '同時対応の上限', '接待人數上限')} />
          </Field>
        </FormPane>
      </View>
    )
  },
}

/** 横线分上下两段，竖线分一行里的几项，没有动作 */
export const divider: TileScene = {
  steps: [0], poster: 0,
  render: () => {
    const meta: [IconName, string][] = [['history', '12-28 10:42'], ['globe', tx('网页', 'Web', 'ウェブ', '網頁')], ['user', customers.grace()]]
    return (
      <Card variant="tile" class="w-76 gap-3">
        <Text class={`${TEXT_SIZE.title} font-semibold text-foreground`}>{tx('改绑出金银行卡', 'Change of payout card', '出金先カードの変更', '改綁出金銀行卡')}</Text>
        <View class="h-4 flex-row items-center gap-2">
          {meta.map(([name, text], i) => <>
            {i > 0 ? <Divider vertical /> : null}
            <View class="flex-row items-center gap-1 min-w-0"><Icon name={name} size={12} color="muted-foreground" /><Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{text}</Text></View>
          </>)}
        </View>
        <Divider />
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('已核对身份，新卡当天生效。', 'Identity checked. The new card works from today.', '本人確認済み。新しいカードは本日から有効です。', '已核對身份，新卡當天生效。')}</Text>
        <View class="h-7 flex-row items-center gap-1 -ml-1.5">
          <IconButton size="sm" icon="copy" label={tx('复制', 'Copy', 'コピー', '複製')} tooltip={null} />
          <IconButton size="sm" icon="reply" label={tx('引用', 'Reply', '返信', '引用')} tooltip={null} />
          <Divider vertical length="sm" class="mx-1" />
          <IconButton size="sm" icon="trash" label={tx('删除', 'Delete', '削除', '刪除')} tooltip={null} />
        </View>
      </Card>
    )
  },
}

type Panel = 'member' | 'note' | 'copilot'
/** 工具面板并排放着，切页签；小记从左边一组挪到右边自成一栏 */
export const dock: TileScene = {
  steps: [1700, 1700, 2100], poster: 2,
  render: (step) => {
    const icons: Record<Panel, IconName> = { member: 'user', note: 'pencil', copilot: 'ai' }
    const names = (): Record<Panel, string> => ({ member: tx('客户资料', 'Profile', 'お客様情報', '客戶資料'), note: tx('小记', 'Notes', 'メモ', '小記'), copilot: tx('AI 助手', 'AI assistant', 'AI アシスタント', 'AI 助手') })
    const lines: Record<Panel, string[]> = {
      member: [customers.suki(), '+852 5555 0123', tx('2023 年开户', 'Since 2023', '2023 年から', '2023 年開戶')],
      note: [tx('客户想换出金银行卡', 'New payout card', '出金先カードの変更', '客戶想換出金銀行卡'), tx('今天内回电', 'Call back today', '本日中に折り返し', '今天內回電')],
      copilot: [tx('建议先核对身份', 'Check identity first', 'まず本人確認を', '建議先核對身份')],
    }
    const tabs = (panels: Panel[], active: Panel) => ({ type: 'tabs' as const, panels, active })
    return (
      <View class="w-78 h-48 rounded-xl border border-border bg-card overflow-hidden">
        <Dock class="flex-1" variant="split" locked handleAccessibilityLabel="dock" panels={(['member', 'note', 'copilot'] as Panel[]).map((id) => ({ id, closable: false, zoomable: false }))}
          layout={{ center: step() === 2
            ? { type: 'split', axis: 'horizontal', children: [tabs(['member', 'copilot'], 'member'), tabs(['note'], 'note')] }
            : tabs(['member', 'note', 'copilot'], step() ? 'note' : 'member') }}
          renderTab={(tab) => <DockIconTab icon={icons[tab.panel as Panel]} accessibilityLabel={names()[tab.panel as Panel]} selected={tab.active} />}
          renderPanel={(panel) => (
            <View class="flex-1 p-3 gap-2">
              <Text class={`${TEXT_SIZE.body} font-semibold text-foreground truncate`}>{names()[panel.id as Panel]}</Text>
              {lines[panel.id as Panel].map((text) => <Text class={`${TEXT_SIZE.small} text-muted-foreground truncate`}>{text}</Text>)}
            </View>
          )} />
      </View>
    )
  },
}

/** 内容比框高就能滚，上下两头渐隐，滚到头渐隐消失 */
export const scrollArea: TileScene = {
  steps: [1300, 1500, 1500], poster: 1,
  render: (step) => {
    const topics = [tx('开户进度查询', 'Account opening status', '口座開設の状況', '開戶進度查詢'), tx('出金未到账', 'Missing withdrawal', '出金が未着', '出金未到賬'), tx('修改绑定手机号', 'Change phone number', '電話番号の変更', '修改綁定手機號'), tx('新股认购规则', 'IPO rules', 'IPO のルール', '新股認購規則'), tx('盘前交易时间', 'Pre-market hours', '時間外取引', '盤前交易時間'), tx('账户冻结申诉', 'Frozen account appeal', '口座凍結の異議申立', '賬戶凍結申訴'), tx('佣金套餐', 'Commission plans', '手数料プラン', '佣金套餐'), tx('结单下载', 'Statement download', '取引報告書', '結單下載'), tx('分红到账时间', 'Dividend timing', '配当の入金日', '分紅到賬時間')]
    let scroll: ScrollRef | undefined
    effect(() => {
      const y = [0, 110, 400][step()]!
      untracked(() => scroll?.scrollTo({ y, animated: true }))
    })
    return (
      <Card variant="tile" flush class="w-68 h-50">
        <View class="px-4 pt-3.5 pb-1.5"><Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{tx('选择咨询主题', 'Pick a topic', 'トピックを選択', '選擇諮詢主題')}</Text></View>
        <ScrollArea fade class="flex-1" scrollRef={(node) => (scroll = node)}>
          <ListBox>{topics.map((topic) => <ListRow size="sm" title={topic} />)}</ListBox>
        </ScrollArea>
      </Card>
    )
  },
}

/** 两段内容各自收放，标题行一直在 */
export const disclosure: TileScene = {
  steps: [1800, 1800], poster: 0, align: 'top',
  render: (step) => {
    const words = [tx('态度耐心', 'Patient', '丁寧な対応', '態度耐心'), tx('回复及时', 'Quick reply', '迅速な返信', '回覆及時'), tx('已核对身份', 'ID checked', '本人確認済み', '已核對身份')]
    return (
      <Card variant="tile" class="w-76 gap-2.5">
        <Disclosure title={tx('质检结果', 'Quality check', '品質チェック', '質檢結果')} expanded={step() === 0} onPress={none} trailing={<Tag variant="soft" tone="success" label={tx('92 分', '92 points', '92 点', '92 分')} />} />
        <If when={step() === 0}>
          <DisclosureContent class="gap-1.5">{words.map((text) => <View class="flex-row items-center gap-1.5"><StatusIcon tone="success" />{small(text)}</View>)}</DisclosureContent>
        </If>
        <Divider />
        <Disclosure title={tx('命中的关键词', 'Keywords found', '検出キーワード', '命中的關鍵詞')} count={3} expanded={step() === 1} onPress={none} />
        <If when={step() === 1}>
          <DisclosureContent class="flex-row flex-wrap gap-1.5">{[tx('出金', 'Payout', '出金', '出金'), tx('银行卡', 'Bank card', 'カード', '銀行卡'), tx('加急', 'Urgent', '至急', '加急')].map((label) => <Tag variant="soft" label={label} />)}</DisclosureContent>
        </If>
      </Card>
    )
  },
}

/** 通话记录一条一行，点开看这通电话说了什么 */
export const recordDisclosure: TileScene = {
  steps: [1600, 2500], poster: 1, align: 'top',
  render: (step) => {
    const answered = <Tag variant="status" tone="success" label={tx('已接通', 'Answered', '応答', '已接通')} />
    const missed = <Tag variant="status" tone="destructive" label={tx('未接通', 'Missed', '不在', '未接通')} />
    return (
      <Card variant="tile" size="sm" class="w-78">
        <RecordDisclosure expanded={step() === 1} onPress={none} title={['12-28 14:05', tx('呼入', 'Inbound', '着信', '呼入')]} status={answered}
          meta={[tx('3 分 12 秒', '3 min 12 s', '3 分 12 秒', '3 分 12 秒'), agent()]}>
          <View class="gap-1.5">
            {small(tx('客户：证明已经传上去了。', 'Customer: I’ve uploaded the document.', 'お客様：書類をアップロードしました。', '客戶：證明已經傳上去了。'))}
            {small(tx('坐席：收到，审核完今天回您。', 'Agent: Thanks, I’ll call you back today.', '担当者：確認後、本日ご連絡します。', '坐席：收到，審核完今天回您。'))}
          </View>
        </RecordDisclosure>
        <RecordDisclosure expanded={false} onPress={none} title={['12-27 09:40', tx('呼出', 'Outbound', '発信', '呼出')]} status={missed} meta={[tx('响铃 41 秒', 'Rang 41 s', '呼出 41 秒', '響鈴 41 秒'), agent()]} />
      </Card>
    )
  },
}

/** 从列表进到一条记录：标题换掉，左边多出返回 */
export const paneHeader: TileScene = {
  steps: [1900, 2100], poster: 0,
  render: (step) => {
    const title = tx('服务小记', 'Service notes', '対応メモ', '服務小記')
    const notes = [[tx('改绑出金银行卡', 'Change of payout card', '出金先カードの変更', '改綁出金銀行卡'), '14:05'], [tx('核对汇款信息', 'Remittance check', '送金情報の確認', '核對匯款資料'), '11:20'], [tx('咨询保证金比例', 'Margin question', '証拠金率の質問', '諮詢保證金比例'), '09:48']] as const
    return (
      <View class="w-78 h-48 rounded-xl border border-border bg-background overflow-hidden">
        <Swap value={step()} motion={() => step() ? 'forward' : 'back'} class="flex-1">
          <If when={step() === 1} else={<>
            <PaneHeader title={title} detail={<Badge tone="neutral" count={3} />} actions={<Button size="sm" variant="secondary" icon="plus">{tx('新建', 'New', '新規', '新建')}</Button>} />
            <ListBox>{notes.map(([text, time]) => <ListRow title={text} trailingWidth={40} trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{time}</Text>} />)}</ListBox>
          </>}>
            <PaneHeader title={notes[0][0]} back={{ label: title, variant: 'icon', onPress: none }} actions={<IconButton icon="more" label={tx('更多', 'More', 'その他', '更多')} tooltip={null} />} />
            <View class="p-4 gap-2">
              <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={[agent(), '14:05']} />
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('客户换了新的收款银行卡，身份和卡号都已核对，下一次出金走新卡。', 'The customer has a new bank card. Identity and card number are checked, and the next payout uses it.', 'お客様が受取カードを変更。本人とカード番号を確認済みで、次回から新カードに出金します。', '客戶換了新的收款銀行卡，身份和卡號都已核對，下一次出金走新卡。')}</Text>
            </View>
          </If>
        </Swap>
      </View>
    )
  },
}
