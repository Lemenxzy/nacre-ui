import { Text, View } from 'nsh'
import { Avatar, Button, Card, CheckRow, ChoiceChip, ColumnChart, Field, FixedTextField, FormGroup, FormRow, Icon, IconButton, ListBox, ListRow, RadioGroup, RadioRow, SearchField, Segmented, SelectTrigger, Slider, TEXT_SIZE, TextField, TimeField } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'
import { tx } from '../../../docs/i18n'
import { customers, seed } from './cast'
import { TileMenu, TileSearch } from './overlay'
import { beats, TILE_CONTENT, typed } from './scene'
import type { TileScene } from './scene'

const heading = (text: string) => <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{text}</Text>
const none = () => {}

/** 转接时带上哪些资料：一项、两项、点「全部」，父项从半选变成全选 */
export const checkbox: TileScene = {
  steps: [1500, 1400, 1800], poster: 1,
  render: (step) => {
    const parts = [tx('会话小记', 'Chat summary', '対応メモ', '會話小記'), tx('客户资料', 'Customer profile', 'お客様情報', '客戶資料'), tx('附件', 'Attachments', '添付ファイル', '附件')]
    return (
      <Card variant="tile" size="sm" class="w-70">
        {heading(tx('转给二线时带上', 'Send along with the transfer', '二次対応へ引き継ぐ内容', '轉給二線時帶上'))}
        <View class="gap-0.5">
          <CheckRow label={tx('全部', 'Everything', 'すべて', '全部')} checked={step() === 2} mixed={step() < 2} onChange={none} />
          <View class="pl-6 gap-0.5">
            {parts.map((label, i) => <CheckRow label={label} checked={i <= step()} onChange={none} />)}
          </View>
        </View>
      </Card>
    )
  },
}

/** 给 AI 回答挑毛病：点两个原因，提交钮跟着能按 */
export const choiceChip: TileScene = {
  steps: [1400, 1000, 1900], poster: 2,
  render: (step) => {
    const reasons = [tx('答案不准确', 'Not accurate', '内容が不正確', '答案不準確'), tx('不够完整', 'Incomplete', '情報が不足', '不夠完整'), tx('语气不合适', 'Wrong tone', '言い回しが不適切', '語氣不合適'), tx('信息过时', 'Out of date', '情報が古い', '資訊過時')]
    return (
      <Card variant="tile" size="sm" class="w-76">
        {heading(tx('这条 AI 回答哪里不好？', 'What was wrong with this AI reply?', 'この AI 回答の問題点は？', '這條 AI 回答哪裏不好？'))}
        <View class="flex-row flex-wrap gap-1.5 py-1">
          {reasons.map((label, i) => <ChoiceChip label={label} checked={(i === 1 && step() >= 1) || (i === 3 && step() >= 2)} onChange={none} />)}
        </View>
        <View class="flex-row justify-end">
          <Button size="md" variant="primary" disabled={step() === 0}>{tx('提交', 'Submit', '送信', '提交')}</Button>
        </View>
      </Card>
    )
  },
}

/** 改工单优先级：展开、往下走、选「紧急」，收起后值变了 */
export const select: TileScene = {
  steps: [1300, 650, 420, 700, 1900], poster: 3, align: 'top',
  render: (step) => {
    const levels = [tx('普通', 'Normal', '通常', '普通'), tx('重要', 'High', '重要', '重要'), tx('紧急', 'Urgent', '緊急', '緊急')]
    const open = () => step() >= 1 && step() <= 3
    const label = tx('工单优先级', 'Ticket priority', 'チケットの優先度', '工單優先級')
    return (
      <View class="w-70">
        <Field label={label}>
          <SelectTrigger block size="md" expanded={open()} value={levels[step() === 4 ? 2 : 0]} accessibilityLabel={label} />
        </Field>
        <View class="absolute left-0 top-16">
          <TileMenu open={open()} current={step() - 1} width={280} items={levels.map((text, i) => ({ label: text, checked: i === 0 }))} />
        </View>
      </View>
    )
  },
}

const AMOUNT = 5
/** 填出金金额，一位一位输入 */
export const textField: TileScene = {
  steps: [1200, ...beats(AMOUNT, 170), 1900], poster: AMOUNT + 1,
  render: (step) => {
    const payee = tx('收款人', 'Payee', '受取人', '收款人')
    const amount = tx('出金金额', 'Withdrawal amount', '出金額', '出金金額')
    return (
      <Card variant="tile" class="w-76 gap-3">
        <Field label={payee}><TextField size="md" value={customers.grace()} accessibilityLabel={payee} /></Field>
        <Field label={amount}>
          <TextField size="md" value={typed('8,000', step(), AMOUNT)} placeholder={tx('输入金额', 'Enter an amount', '金額を入力', '輸入金額')} accessibilityLabel={amount}
            trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>HKD</Text>} />
        </Field>
      </Card>
    )
  },
}

const GUIDE = 8
/** 引导语里「转人工」是固定的一段，只能在它前后写字 */
export const fixedTextField: TileScene = {
  steps: [1300, ...beats(GUIDE, 150), 2000], poster: GUIDE + 1,
  render: (step) => {
    const label = tx('转人工引导语', 'Prompt for reaching an agent', '有人対応への案内文', '轉人工引導語')
    return (
      <Card variant="tile" class="w-76">
        <Field label={label} description={tx('带底色的一段是按钮，不能改', 'The shaded part is a button and stays as is', '色付きの部分はボタンで、変更できません', '帶底色的一段是按鈕，不能改')}>
          <FixedTextField size="md" maxLength={40} counter fixedText={tx('转人工', 'Talk to an agent', '担当者につなぐ', '轉人工')} accessibilityLabel={label}
            value={{ before: tx('没解决？点击 ', 'Still stuck? ', '解決しない場合は', '沒解決？點擊 '), after: typed(tx(' 由客服继续为您处理', ' and we’ll take it from here', ' を押してください', ' 由客服繼續為您處理'), step(), GUIDE) }} />
        </Field>
      </Card>
    )
  },
}

const people = () => (['grace', 'jason', 'suki'] as const).map((id, i) => ({ id, name: customers[id](), note: [tx('刚刚', 'Just now', 'たった今', '剛剛'), tx('5 分钟前', '5 min ago', '5 分前', '5 分鐘前'), tx('昨天', 'Yesterday', '昨日', '昨天')][i]! }))
/** 找客户：打字的同时名单跟着缩短 */
export const searchField: TileScene = {
  steps: [1400, 450, 1900], poster: 0, align: 'top',
  render: (step) => {
    const query = () => typed(tx('梁思', 'Suk', '鈴木', '梁思'), step(), 2)
    return (
      <Card variant="tile" flush class="w-76">
        <View class="p-2.5 pb-1"><SearchField size="md" variant="filled" value={query()} onChange={none} placeholder={tx('搜索客户', 'Search customers', 'お客様を検索', '搜尋客戶')} /></View>
        <ListBox>
          <Each of={people().filter((person) => person.name.toLowerCase().includes(query().toLowerCase()))} key={(person) => person.id}>
            {(person) => <ListRow title={person().name} leading={<Avatar name={person().name} colorSeed={seed[person().id]} size={24} />} trailingWidth={88} trailing={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{person().note}</Text>} />}
          </Each>
        </ListBox>
      </Card>
    )
  },
}

const REASON = 7
/** 必填项空着提交会报错，写上之后红框和错误一起消失 */
export const field: TileScene = {
  steps: [1900, ...beats(REASON), 1900], poster: 0,
  render: (step) => {
    const reason = () => typed(tx('客户要求专人跟进', 'Customer asked for a specialist', '専任担当をご希望のため', '客戶要求專人跟進'), step(), REASON)
    const label = tx('转派原因', 'Reason for reassigning', '引き継ぎの理由', '轉派原因')
    return (
      <Card variant="tile" class="w-76 h-42">
        <Field label={label} required error={reason() ? null : tx('请填写转派原因', 'Enter a reason', '理由を入力してください', '請填寫轉派原因')}>
          <TextField multiline rows={3} maxLength={100} counter value={reason()} invalid={!reason()} accessibilityLabel={label} />
        </Field>
      </Card>
    )
  },
}

/** 切时间段，数字和柱子一起换 */
export const segmented: TileScene = {
  steps: [1900, 1900, 1900], poster: 0,
  render: (step) => {
    const ranges = [
      { value: 'today', label: tx('今日', 'Today', '今日', '今日'), total: '776', bars: [32, 48, 66, 81, 74, 58, 63, 88, 96, 79] },
      { value: 'week', label: tx('本周', 'Week', '今週', '本週'), total: '5,204', bars: [71, 84, 66, 92, 78, 40, 31, 0, 0, 0].slice(0, 7) },
      { value: 'month', label: tx('本月', 'Month', '今月', '本月'), total: '21,870', bars: [52, 61, 58, 74, 69, 82, 77, 90, 84, 72, 66, 79] },
    ]
    const range = () => ranges[step()]!
    const label = tx('接待量', 'Chats handled', '対応件数', '接待量')
    return (
      <Card variant="tile" class="w-76 gap-3">
        <Segmented fill size="sm" accessibilityLabel={label} value={range().value} onChange={none} options={ranges.map(({ value, label: text }) => ({ value, label: text }))} />
        <View class="flex-row items-baseline gap-2">
          <Text class="text-heading font-semibold text-foreground tabular-nums">{range().total}</Text>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{label}</Text>
        </View>
        <ColumnChart class="h-18" emphasis="all" data={range().bars.map((value, i) => ({ key: String(i), label: '', value }))} describe={(d) => String(d.value)} accessibilityLabel={label} />
      </Card>
    )
  },
}

/** 选接手的坐席：打开就能搜，打两个字只剩要找的人 */
export const combobox: TileScene = {
  steps: [1200, 1100, 450, 900, 1900], poster: 1, align: 'top',
  render: (step) => {
    const agents = [tx('林嘉怡', 'Joyce Lin', '林 咲良', '林嘉怡'), tx('陈智源', 'Chris Chan', '中村 大輝', '陳智源'), tx('周可欣', 'Coco Chow', '小林 結菜', '周可欣'), tx('黄子轩', 'Zach Wong', '加藤 悠真', '黃子軒')]
    const query = () => step() === 2 ? typed(agents[2]!, 1, 3) : step() === 3 ? typed(agents[2]!, 2, 3) : ''
    const open = () => step() >= 1 && step() <= 3
    const label = tx('转给谁', 'Hand over to', '引き継ぎ先', '轉給誰')
    const shown = () => agents.filter((name) => name.startsWith(query()))
    return (
      <View class="w-70">
        <SelectTrigger block size="md" expanded={open()} value={step() === 4 ? agents[2] : null} placeholder={label} accessibilityLabel={label} />
        <View class="absolute left-0 top-9.5">
          <TileMenu open={open()} current={step() === 1 ? undefined : 0} width={280} items={shown().map((name) => ({ label: name }))}
            header={<View class="pb-0.5"><TileSearch query={query()} placeholder={tx('搜索坐席', 'Search agents', '担当者を検索', '搜尋坐席')} /></View>} />
        </View>
      </View>
    )
  },
}

/** 选问题分类：先选大类，列表换成它的下一级，再选细项 */
export const cascader: TileScene = {
  steps: [1300, 700, 700, 800, 900, 2000], poster: 4, align: 'top',
  render: (step) => {
    const leaf = (value: string, label: string): CascaderNode => ({ value, label, children: [] })
    const tree: CascaderNode[] = [
      { value: 'account', label: tx('账户', 'Account', '口座', '賬戶'), children: [leaf('open', tx('开户进度', 'Opening status', '開設の状況', '開戶進度')), leaf('close', tx('销户', 'Closing', '解約', '銷戶'))] },
      { value: 'fund', label: tx('资金', 'Funds', '資金', '資金'), children: [leaf('in', tx('入金', 'Deposit', '入金', '入金')), leaf('out', tx('出金未到账', 'Payout missing', '出金が未着', '出金未到賬')), leaf('fee', tx('手续费', 'Fees', '手数料', '手續費'))] },
      { value: 'trade', label: tx('交易', 'Trading', '取引', '交易'), children: [leaf('fail', tx('下单失败', 'Order failed', '注文エラー', '下單失敗'))] },
    ]
    const label = tx('问题分类', 'Topic', '分類', '問題分類')
    const open = () => step() >= 1 && step() <= 4
    const inside = () => step() === 3 || step() === 4
    return (
      <View class="w-76">
        <SelectTrigger block expanded={open()} value={step() === 5 ? `${tree[1]!.label} / ${tree[1]!.children![1]!.label}` : null} placeholder={tx('选择问题分类', 'Pick a topic', '分類を選択', '選擇問題分類')} accessibilityLabel={label} />
        <View class="absolute left-0 top-9.5">
          <TileMenu open={open()} current={step() === 2 || step() === 4 ? 1 : 0} width={304}
            items={inside() ? tree[1]!.children!.map(({ label: text }) => ({ label: text })) : tree.map(({ label: text }) => ({ label: text, submenu: [] }))}
            header={<>
              <TileSearch query="" placeholder={tx('搜索分类', 'Search topics', '分類を検索', '搜尋分類')} />
              <If when={inside()}>
                <View class="pl-2 pr-1.5 py-1 flex-row items-center gap-0.5 border-b border-border">
                  <View class="h-5 px-1 flex-row items-center gap-0.5">
                    <Icon name="chevron-left" size={12} color="muted-foreground" />
                    <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{label}</Text>
                  </View>
                  <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>/</Text>
                  <Text class={`px-1 ${TEXT_SIZE.caption} text-foreground`}>{tree[1]!.label}</Text>
                </View>
              </If>
            </>} />
        </View>
      </View>
    )
  },
}

/** 新会话怎么接进来，几选一 */
export const radio: TileScene = {
  steps: [1700, 1700, 1700], poster: 0,
  render: (step) => {
    const modes = [
      [tx('自动分配', 'Assign automatically', '自動で割り当て', '自動分配'), tx('谁空闲就给谁', 'Goes to whoever is free', '手の空いた担当者へ', '誰空閒就給誰')],
      [tx('先排队', 'Queue first', '順番待ち', '先排隊'), tx('按优先级依次接入', 'Taken in order of priority', '優先度の高い順に対応', '按優先級依次接入')],
      [tx('转成留言', 'Take a message', 'メッセージを預かる', '轉成留言'), tx('上班后统一回复', 'Answered during office hours', '営業時間内に返信', '上班後統一回覆')],
    ] as const
    const label = tx('新会话接入方式', 'How new chats arrive', '新規チャットの受付方法', '新會話接入方式')
    return (
      <Card variant="tile" size="sm" class="w-76">
        {heading(label)}
        <RadioGroup accessibilityLabel={label}>
          {modes.map(([title, note], i) => (
            <RadioRow label={title} checked={step() === i} onChange={none}>
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{title}</Text>
              <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{note}</Text>
            </RadioRow>
          ))}
        </RadioGroup>
      </Card>
    )
  },
}

const DRAG = 12
const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
/** 听通话录音：拖到后面一段，再拖回来 */
export const slider: TileScene = {
  steps: [1300, ...beats(DRAG, 45), 1300, ...beats(DRAG, 45)], poster: DRAG + 1,
  render: (step) => {
    const at = () => {
      const part = step() <= DRAG ? step() / DRAG : step() === DRAG + 1 ? 1 : 1 - (step() - DRAG - 1) / (DRAG + 1)
      return Math.round(38 + (part * part * (3 - 2 * part)) * 74)
    }
    return (
      <Card variant="tile" class="w-76 gap-3">
        <View class="flex-row items-center gap-2.5">
          <Avatar name={customers.owen()} colorSeed={seed.owen} size={32} />
          <View class="flex-1 min-w-0">
            <Text class={`${TEXT_SIZE.body} font-semibold text-foreground truncate`}>{customers.owen()}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('通话录音，昨天 15:08', 'Call recording, yesterday 15:08', '通話録音、昨日 15:08', '通話錄音，昨天 15:08')}</Text>
          </View>
          <IconButton icon="pause" variant="secondary" round label={tx('暂停', 'Pause', '一時停止', '暫停')} />
        </View>
        <View class="gap-1">
          <Slider accessibilityLabel={tx('通话录音', 'Call recording', '通話録音', '通話錄音')} value={at()} max={185} />
          <View class="flex-row justify-between">
            {[at(), 185].map((_, i) => <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{clock(i ? 185 : at())}</Text>)}
          </View>
        </View>
      </Card>
    )
  },
}

/** 夜间接待时段：把开始时间往后推，时长跟着算 */
export const timeField: TileScene = {
  steps: [1600, 900, 2000], poster: 0,
  render: (step) => {
    const from = tx('开始', 'From', '開始', '開始')
    const to = tx('结束', 'To', '終了', '結束')
    const hours = () => ['10', '9.5', '9'][step()]!
    return (
      <View class={TILE_CONTENT}>
        <FormGroup title={tx('夜间接待', 'Night shift', '夜間対応', '夜間接待')} hint={tx(`每晚共 ${hours()} 小时，由 AI 先回复`, `${hours()} hours a night, AI answers first`, `毎晩 ${hours()} 時間、まず AI が返信`, `每晚共 ${hours()} 小時，由 AI 先回覆`)}>
          <FormRow label={from} trailing={<TimeField accessibilityLabel={from} value={['22:00', '22:30', '23:00'][step()]!} onChange={none} />} />
          <FormRow label={to} trailing={<TimeField accessibilityLabel={to} value="08:00" onChange={none} />} />
        </FormGroup>
      </View>
    )
  },
}
