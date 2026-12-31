import { Text, View, signal, untracked } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Avatar, Button, CheckMark, ChoiceList, createRowReorder, Field, Icon, IconBadge, IconButton, joinText, ListActionRow, ListBox, ListPreview, ListRow, LoadMore, openContextMenu, ReorderArea, ReorderHandle, ReorderRow, SectionList, Swap, Tag, TEXT_SIZE, TOUCH, TouchAction, TouchGroup, TouchRow, TouchSheet } from 'nacre-ui'
import type { ListRowProps, SectionListHandle } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function ListUsage() {
  const picked = signal('hk')
  const teams = [
    { id: 'hk', name: tx('香港团队', 'Hong Kong team', '香港チーム', '香港團隊') },
    { id: 'sg', name: tx('新加坡团队', 'Singapore team', 'シンガポールチーム', '新加坡團隊') },
    { id: 'vip', name: tx('高净值专线', 'High-net-worth desk', '富裕層専用窓口', '高淨值專線') },
  ]
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-60 max-w-full'}>
      {teams.map((team) => (
        <ListRow title={team.name} selected={picked() === team.id} onPress={() => picked.set(team.id)} />
      ))}
    </ListBox>
  )
}

/** 行尾操作的读屏名：动作加上是哪一行。看得见的只有图标，读屏要听得出删的是哪一个 */
const remove = (name: string) => `${tx('删除', 'Delete', '削除', '刪除')} ${name}`

const agents = () => [
  { id: 'a', name: tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), busy: false },
  { id: 'b', name: tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源'), busy: false },
  { id: 'c', name: 'Michael Wong', busy: false },
  { id: 'd', name: tx('周可欣', 'Zhou Kexin', 'Zhou Kexin', '周可欣'), busy: true },
]

export function ListSelectable() {
  const AGENTS = agents()
  const picked = signal<string[]>(['a'])
  const lead = signal('b')
  const toggle = (id: string) => picked.update((list) => (list.includes(id) ? list.filter((v) => v !== id) : [...list, id]))
  const names = () => AGENTS.filter((agent) => picked().includes(agent.id)).map((agent) => agent.name)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-70 max-w-full">
        {AGENTS.map((agent) => (
          <ListRow
            testID={`list-${agent.id}`}
            title={agent.name}
            leading={<View class="flex-row items-center gap-2"><CheckMark checked={picked().includes(agent.id)} /><Avatar name={agent.name} size={22} /></View>}
            selected={picked().includes(agent.id)}
            disabled={agent.busy}
            onPress={() => toggle(agent.id)}
            trailingWidth={44}
            trailing={agent.busy ? <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('已在', 'Added', '追加済み', '已在')}</Text> : undefined}
          />
        ))}
      </ListBox>
      <ListBox variant="framed" class="w-70 max-w-full">
        {AGENTS.map((agent) => (
          <ListRow testID={`list-lead-${agent.id}`} title={agent.name} leading={<Avatar name={agent.name} size={22} />} selected={lead() === agent.id} checked={lead() === agent.id} onPress={() => lead.set(agent.id)} />
        ))}
      </ListBox>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('已选：', 'Selected: ', '選択済み：', '已選：')}${names().join(tx('、', ', ', '、', '、')) || tx('无', 'None', 'なし', '無')}`}</Text>
    </View>
  )
}

export function ListTwoLine() {
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-70 max-w-full'}>
      <ListRow title={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} subtitle={joinText([tx('港股开户', 'HK account opening', '香港株口座開設', '港股開戶'), tx('一线', 'Tier 1', '一次対応', '一線')])} leading={<Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={22} />} onPress={() => {}} />
      <ListRow
        title={tx('Michael Wong（客服主管，负责港美股开户与资金问题的二线支持）', 'Michael Wong (support lead, Tier 2 support for HK and US account opening and funding issues)', 'Michael Wong（サポート主任、香港・米国株の口座開設と資金関連の二次対応を担当）', 'Michael Wong（客服主管，負責港美股開戶與資金問題的二線支援）')}
        subtitle={joinText([tx('二线支持', 'Tier 2 support', '二次対応', '二線支援'), tx('资金与出入金', 'Funding and transfers', '資金と入出金', '資金與出入金'), tx('港股美股', 'HK and US stocks', '香港株・米国株', '港股美股'), tx('夜班', 'Night shift', '夜勤', '夜班')])}
        leading={<Avatar name="Michael Wong" size={22} />}
        onPress={() => {}}
      />
      <ListRow title={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源')} leading={<Avatar name={tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源')} size={22} />} onPress={() => {}} />
    </ListBox>
  )
}

export function ListActionRows() {
  const all = [
    tx('有效会话', 'Valid chats', '有効な会話', '有效會話'),
    tx('本周差评', 'Negative reviews this week', '今週の低評価', '本週差評'),
    joinText([tx('港股开户', 'HK account opening', '香港株口座開設', '港股開戶'), tx('未解决', 'Unresolved', '未解決', '未解決'), tx('近 30 天', 'Last 30 days', '直近 30 日', '近 30 天'), tx('二线', 'Tier 2', '二次対応', '二線')]),
  ]
  const views = signal(all)
  const shared = tx('管理员共享的视图', 'View shared by an admin', '管理者が共有したビュー', '管理員共享的視圖')
  const applied = signal('')
  // 删掉一行，键盘焦点交给顶上来的那一行的删除钮；删的是最后一行就交给上一行，全删完交给「恢复」
  const removers = new Map<string, ViewRef>()
  let restore: ViewRef | undefined
  const after = (index: number) => () => (views().length ? removers.get(views()[Math.min(index, views().length - 1)] ?? '') : restore)
  // 删掉的正好是已套用的视图：套用一并清掉，不留指向已删视图的状态
  const drop = (name: string) => {
    views.update((list) => list.filter((v) => v !== name))
    if (applied() === name) applied.set('')
  }
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-65 max-w-full">
        <Each of={views()} key={(name) => name}>
          {(name, index) => (
            <ListActionRow
              testID={`action-row-${name()}`}
              title={name()}
              selected={applied() === name()}
              onPress={() => applied.set(name())}
              action={<IconButton icon="trash" size="xs" label={remove(name())} testID={`action-row-delete-${name()}`} viewRef={(node) => removers.set(name(), node)} returnFocus={after(index())} onPress={() => drop(name())} />}
            />
          )}
        </Each>
        <ListActionRow title={shared} disabled onPress={() => {}} action={<IconButton icon="trash" size="xs" label={remove(shared)} disabled onPress={() => {}} />} />
      </ListBox>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('已套用：', 'Applied: ', '適用中：', '已套用：')}${applied() || tx('无', 'None', 'なし', '無')}`}</Text>
      <If when={views().length === 0}>
        <Button size="sm" testID="action-row-restore" viewRef={(node) => { restore = node }} returnFocus={() => removers.get(all[0] ?? '')} onPress={() => views.set(all)}>
          {tx('恢复', 'Restore', '元に戻す', '恢復')}
        </Button>
      </If>
    </View>
  )
}

const notices = () => [
  {
    id: 'n1',
    title: tx('港股开户流程更新', 'HK account opening process updated', '香港株口座開設フローの更新', '港股開戶流程更新'),
    body: tx('自 12 月 1 日起，港股开户需要补充税务居民身份声明，请在会话中提醒客户上传。', 'From 1 December, HK account opening needs a tax residency declaration; remind customers to upload it in chats.', '12 月 1 日より、香港株口座開設には税務上の居住者宣言が必要です。会話でお客様にアップロードを案内してください。', '自 12 月 1 日起，港股開戶需要補充稅務居民身份聲明，請在會話中提醒客戶上載。'),
    at: '14:32',
    tag: tx('重要', 'Important', '重要', '重要'),
  },
  {
    id: 'n2',
    title: tx('今晚 22:00 系统维护', 'System maintenance tonight at 22:00', '今夜 22:00 システムメンテナンス', '今晚 22:00 系統維護'),
    body: tx('维护期间会话会自动转入留言，预计 30 分钟。', 'Chats go to messages during maintenance, which takes about 30 minutes.', 'メンテナンス中の会話は自動的にメッセージへ転送されます（約 30 分）。', '維護期間會話會自動轉入留言，預計 30 分鐘。'),
    at: tx('昨天', 'Yesterday', '昨日', '昨天'),
  },
]

export function ListCompound() {
  const NOTICES = notices()
  const opened = signal('n1')
  const last = signal('')
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-85 max-w-full">
        {NOTICES.map((notice) => (
          <ListRow
            testID={`compound-${notice.id}`}
            accessibilityLabel={joinText([notice.title, notice.at, notice.tag, notice.body])}
            selected={opened() === notice.id}
            onPress={() => opened.set(notice.id)}
            onContextMenu={() => last.set(`${tx('右键：', 'Right-click: ', '右クリック：', '右鍵：')}${notice.title}`)}
            leading={<IconBadge icon="bell" />}
            content={<ListPreview testID={`compound-body-${notice.id}`} title={notice.title} time={notice.at} excerpt={notice.body} />}
            footer={notice.tag ? <Tag variant="soft" tone="warning" label={notice.tag} /> : undefined}
            actions={<IconButton icon="trash" size="xs" label={remove(notice.title)} testID={`compound-delete-${notice.id}`} onPress={() => last.set(`${tx('删除：', 'Delete: ', '削除：', '刪除：')}${notice.title}`)} />}
          />
        ))}
      </ListBox>
      <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{last() || (TOUCH ? tx('点行尾按钮试试', 'Try the buttons at the end of a row', '行末のボタンを試してください', '點行尾按鈕試試') : tx('悬停看操作，右键试试', 'Hover for actions, or right-click', 'ホバーで操作、右クリックも可', '懸停看操作，右鍵試試'))}</Text>
    </View>
  )
}

const tickets = () => [
  {
    id: 't1',
    customer: tx('林嘉怡', 'Jiayi Lin', 'リン・ジアイー', '林嘉怡'),
    major: true,
    time: '15:41',
    full: '2026-12-17 15:41:08',
    subject: tx('出入金 / 出金异常 / 网银转账或电汇', 'Deposits / Withdrawal issue / Wire transfer', '入出金 / 出金異常 / 銀行振込', '出入金 / 出金異常 / 網銀轉賬或電匯'),
    status: { label: tx('处理中', 'In progress', '対応中', '處理中'), tone: 'warning' as const },
    excerpt: tx('出金三天还没到账，银行说没有收到汇款，客户要求今天给出明确的到账时间，否则要投诉到监管。', 'The withdrawal has not arrived after three days and the bank has no record of it. The customer wants a firm arrival time today or will escalate to the regulator.', '出金から 3 日経っても着金せず、銀行にも記録がありません。本日中に着金時刻を示すよう求めており、応じなければ監督機関に申し立てるとのことです。', '出金三天還沒到賬，銀行說沒有收到匯款，客戶要求今天給出明確的到賬時間，否則要投訴到監管。'),
    details: ['T1224', tx('陈智源', 'Zhiyuan Chen', 'チェン・ジーユエン', '陳智源')],
  },
  {
    id: 't2',
    customer: tx('周可欣', 'Kexin Zhou', 'チョウ・カーシン', '周可欣'),
    major: false,
    time: '12:19',
    full: '2026-12-17 12:19:44',
    subject: tx('销户', 'Account closure', '口座解約', '銷戶'),
    status: { label: tx('未分配', 'Unassigned', '未割り当て', '未分配'), tone: 'destructive' as const },
    excerpt: tx('出金后申请销户。', 'Asks to close the account after the withdrawal.', '出金後に口座解約を申請。', '出金後申請銷戶。'),
    details: ['T1225'],
  },
]

export function ListPreviewInbox() {
  const TICKETS = tickets()
  const opened = signal('t1')
  const keyword = tx('出金', 'withdrawal', '出金', '出金')
  return (
    <ListBox variant="framed" class="w-90 max-w-full">
      {TICKETS.map((ticket) => (
        <ListRow
          testID={`preview-${ticket.id}`}
          accessibilityLabel={joinText([ticket.customer, ticket.major ? tx('重大', 'Major', '重大', '重大') : '', ticket.time, ticket.subject, ticket.status.label, ticket.excerpt])}
          selected={opened() === ticket.id}
          onPress={() => opened.set(ticket.id)}
          content={
            <ListPreview
              testID={`preview-body-${ticket.id}`}
              title={ticket.customer}
              marks={ticket.major ? <Tag variant="level" size="md" tone="destructive" label={tx('重大', 'Major', '重大', '重大')} /> : undefined}
              time={ticket.time}
              timeTooltip={ticket.full}
              subject={ticket.subject}
              status={<Tag variant="status" tone={ticket.status.tone} label={ticket.status.label} />}
              excerpt={ticket.excerpt}
              details={[ticket.details]}
              keyword={keyword}
            />
          }
        />
      ))}
    </ListBox>
  )
}

export function ListSelectedCurrent() {
  const items = [tx('您好，请问有什么可以帮您？', 'Hello, how can I help you?', 'こんにちは、ご用件をお伺いします。', '您好，請問有甚麼可以幫您？'), tx('请稍等，我帮您查询一下。', 'One moment, let me check.', '少々お待ちください、確認いたします。', '請稍等，我幫您查詢一下。'), tx('感谢您的耐心等待。', 'Thanks for waiting.', 'お待たせいたしました。', '感謝您的耐心等待。')]
  const current = signal(1)
  return (
    <View class="flex-row flex-wrap items-start gap-3">
      <ListBox variant="framed" class="w-75 max-w-full">
        <ListRow testID="sc-selected" title={tx('香港团队（已选中）', 'Hong Kong team (selected)', '香港チーム（選択済み）', '香港團隊（已選中）')} selected checked onPress={() => {}} />
      </ListBox>
      <ListBox variant="framed" class="w-75 max-w-full">
        {items.map((text, index) => (
          // 指针和方向键移的是同一行：指针停到哪行，当前项就跟到哪行
          <ListRow testID={`sc-current-${index}`} size="md" title={text} current={current() === index} currentTone="strong" onPointerMove={() => current.set(index)} onPress={() => current.set(index)} />
        ))}
      </ListBox>
    </View>
  )
}

export function ListManage() {
  const all = [tx('开户', 'Account opening', '口座開設', '開戶'), tx('出入金', 'Transfers', '入出金', '出入金'), tx('交易', 'Trading', '取引', '交易')]
  const names = signal(all)
  // 删掉一行，键盘焦点交给顶上来的那一行的删除钮；删的是最后一行就交给上一行，全删完交给「恢复」
  const removers = new Map<string, ViewRef>()
  let restore: ViewRef | undefined
  const after = (index: number) => () => (names().length ? removers.get(names()[Math.min(index, names().length - 1)] ?? '') : restore)
  const move = (index: number, offset: -1 | 1) =>
    names.update((list) => {
      const next = [...list]
      const [item] = next.splice(index, 1)
      next.splice(index + offset, 0, item as string)
      return next
    })
  return (
    <If
      when={names().length > 0}
      else={
        <Button size="sm" testID="manage-restore" viewRef={(node) => { restore = node }} returnFocus={() => removers.get(all[0] ?? '')} onPress={() => names.set(all)}>
          {tx('恢复', 'Restore', '元に戻す', '恢復')}
        </Button>
      }
    >
      <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
        <Each of={names()} key={(name) => name}>
          {(name, index) => (
            <ListRow
              testID={`manage-${index()}`}
              size="md"
              title={name()}
              revealActions="always"
              actions={
                <>
                  <IconButton icon="chevron-up" size="xs" label={`${tx('上移', 'Move up', '上へ移動', '上移')} ${name()}`} testID={`manage-up-${index()}`} disabled={index() === 0} onPress={() => move(index(), -1)} />
                  <IconButton icon="chevron-down" size="xs" label={`${tx('下移', 'Move down', '下へ移動', '下移')} ${name()}`} disabled={index() === names().length - 1} onPress={() => move(index(), 1)} />
                  <IconButton icon="trash" size="xs" label={remove(name())} testID={`manage-delete-${index()}`} viewRef={(node) => removers.set(name(), node)} returnFocus={after(index())} onPress={() => names.update((list) => list.filter((v) => v !== name()))} />
                </>
              }
            />
          )}
        </Each>
      </ListBox>
    </If>
  )
}

export function ListDisabledCompound() {
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
      <ListRow
        testID="compound-disabled"
        accessibilityLabel={tx('已归档的公告', 'Archived notice', 'アーカイブ済みのお知らせ', '已歸檔的公告')}
        disabled
        onPress={() => {}}
        content={<Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('已归档的公告', 'Archived notice', 'アーカイブ済みのお知らせ', '已歸檔的公告')}</Text>}
      />
    </ListBox>
  )
}

export function ListFixedHeight() {
  const rows = [
    { id: 'f1', name: tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), preview: tx('好的，我把资料补上', 'OK, I will add the documents', '了解です、資料を追加します', '好的，我把資料補上'), at: '14:32' },
    { id: 'f2', name: 'Michael Wong', preview: tx('请问港股开户需要多久？', 'How long does opening an HK account take?', '香港株の口座開設はどのくらいかかりますか？', '請問港股開戶需要多久？'), at: tx('昨天', 'Yesterday', '昨日', '昨天') },
  ]
  const opened = signal('f1')
  const hovered = signal('')
  return (
    <ListBox variant={TOUCH ? 'plain' : 'framed'} class={TOUCH ? 'w-full' : 'w-75 max-w-full'}>
      {rows.map((row) => (
        <ListRow
          testID={`fixed-${row.id}`}
          accessibilityLabel={joinText([row.name, row.at, row.preview])}
          height={64}
          selected={opened() === row.id}
          onPress={() => opened.set(row.id)}
          onHoverChange={(on) => hovered.set(on ? row.id : hovered() === row.id ? '' : hovered())}
          leading={<Avatar name={row.name} size={40} />}
          content={
            <View class="gap-0.5">
              <View class="h-5 flex-row items-center gap-1.5">
                <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{row.name}</Text>
                <Text testID={`fixed-hint-${row.id}`} class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground`} classList={{ 'opacity-0': hovered() !== row.id }}>
                  {tx('悬停', 'Hover', 'ホバー', '懸停')}
                </Text>
                <Text class={`shrink-0 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{row.at}</Text>
              </View>
              <Text class={`truncate ${TEXT_SIZE.small} text-muted-foreground`}>{row.preview}</Text>
            </View>
          }
        />
      ))}
    </ListBox>
  )
}

/** 贴边行：主栏列表（会话列表栏）。整行贴满栏宽、行间一条细线，选中只换浅底，不画竖条（ADR 0035） */
export function ListFlush() {
  const rows = [
    { id: 'p1', name: tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), preview: tx('好的，我把资料补上', 'OK, I will add the documents', '了解です、資料を追加します', '好的，我把資料補上'), at: '14:32' },
    { id: 'p2', name: 'Michael Wong', preview: tx('请问港股开户需要多久？', 'How long does opening an HK account take?', '香港株の口座開設はどのくらいかかりますか？', '請問港股開戶需要多久？'), at: tx('昨天', 'Yesterday', '昨日', '昨天') },
    { id: 'p3', name: tx('周可欣', 'Zhou Kexin', 'Zhou Kexin', '周可欣'), preview: tx('收到，谢谢', 'Got it, thanks', '承知しました', '收到，謝謝'), at: tx('周一', 'Mon', '月曜', '週一') },
  ]
  const opened = signal('p1')
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-80 max-w-full rounded-xl border border-border overflow-hidden'}`}>
      {rows.map((row, i) => (
        <View>
          <ListRow
            variant="flush"
            testID={`flush-${row.id}`}
            accessibilityLabel={joinText([row.name, row.at, row.preview])}
            height={64}
            selected={opened() === row.id}
            onPress={() => opened.set(row.id)}
            leading={<Avatar name={row.name} size={40} />}
            content={
              <View class="gap-0.5">
                <View class="h-5 flex-row items-center gap-1.5">
                  <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} font-semibold text-foreground`}>{row.name}</Text>
                  <Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{row.at}</Text>
                </View>
                <Text class={`truncate ${TEXT_SIZE.small} text-muted-foreground`}>{row.preview}</Text>
              </View>
            }
          />
          {i < rows.length - 1 ? <View class="h-px bg-border" /> : null}
        </View>
      ))}
    </View>
  )
}

export function InlineChoices() {
  const selected = signal<string[]>([])
  const options = [
    { value: 'hk', label: tx('香港', 'Hong Kong', '香港', '香港') },
    { value: 'sg', label: tx('新加坡', 'Singapore', 'シンガポール', '新加坡') },
  ]
  return (
    <View class="w-60">
      <ChoiceList mode="tags" height={88} testID="demo-choices"
        options={options} value={selected()} onChange={(next) => selected.set(next)}
        placeholder={tx('搜索地区', 'Search regions', '地域を検索', '搜尋地區')}
        emptyText={tx('没有匹配地区', 'No matching regions', '一致する地域なし', '沒有匹配地區')} />
    </View>
  )
}

const people = () => [
  { value: 'lin', label: tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), avatar: '' },
  { value: 'chen', label: tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源'), avatar: '' },
  { value: 'wong', label: 'Michael Wong', avatar: '', disabled: true },
  { value: 'zhou', label: tx('周可欣', 'Zhou Kexin', 'Zhou Kexin', '周可欣'), avatar: '' },
  { value: 'ho', label: tx('何俊杰', 'Ho Chun Kit', 'Ho Chun Kit', '何俊傑'), avatar: '' },
]

export function ChoiceListStates() {
  const handler = signal(['chen'])
  const team = signal(['lin', 'zhou'])
  const search = tx('搜索坐席', 'Search agents', '担当者を検索', '搜尋坐席')
  const none = tx('没有找到坐席', 'No agents found', '担当者が見つかりません', '沒有找到坐席')
  const cell = 'w-64 max-w-full'
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field class={cell} label={tx('处理人（选一个）', 'Handler (pick one)', '担当（1 人）', '處理人（選一個）')} size="sm">
        <ChoiceList testID="demo-handler" height={132} options={people()} value={handler()} onChange={handler.set}
          disabledText={tx('已离职', 'Left', '退職', '已離職')} placeholder={search} emptyText={none} />
      </Field>
      <Field class={cell} label={tx('协作人（可多选）', 'Collaborators (pick any)', '共同作業者（複数）', '協作人（可多選）')} size="sm">
        <ChoiceList testID="demo-team" mode="multiple" height={132} options={people()} value={team()} onChange={team.set}
          disabledText={tx('已离职', 'Left', '退職', '已離職')} placeholder={search} emptyText={none} />
      </Field>
      <Field class={cell} label={tx('名单还没到', 'Still loading', '読み込み中の名簿', '名單還沒到')} size="sm">
        <ChoiceList testID="demo-loading" height={132} loading options={[]} value={[]} onChange={() => {}} placeholder={search} emptyText={none} />
      </Field>
      <Field class={cell} label={tx('一个坐席都没有', 'No agents yet', '担当者なし', '一個坐席都沒有')} size="sm">
        <ChoiceList testID="demo-none" height={132} options={[]} value={[]} onChange={() => {}} placeholder={search}
          emptyText={tx('还没有坐席，先到设置里添加', 'No agents yet. Add one in Settings', '担当者がいません。設定で追加してください', '還沒有坐席，先到設定裏新增')} />
      </Field>
      <Field class={cell} label={tx('至少选一个', 'Required', '必須', '至少選一個')} size="sm" required
        error={tx('选一个处理人才能保存', 'Pick a handler to save', '担当者を選ぶと保存できます', '選一個處理人才能儲存')}>
        <ChoiceList testID="demo-invalid" mode="tags" height={132} invalid options={people()} value={[]} onChange={() => {}} placeholder={search} emptyText={none} />
      </Field>
    </View>
  )
}

export function ListTouchContent() {
  const opened = signal('')
  return <TouchGroup>
    <TouchRow
      testID="demo-touch-content"
      chevron
      onPress={() => opened.set('note')}
      content={
        <View testID="demo-touch-content-body" class="gap-1.5">
          <View class="flex-row items-center gap-2">
            <Text class={`flex-1 ${TEXT_SIZE.body} font-semibold text-foreground`}>{tx('已解决', 'Resolved', '解決済み', '已解決')}</Text>
            <Text class={`${TEXT_SIZE.small} text-text-tertiary tabular-nums`}>11-26 14:02</Text>
          </View>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('港股开户 / 资料补充', 'HK account / Documents', '香港口座 / 書類', '港股開戶 / 資料補充')}</Text>
          <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('客户已补交住址证明，待复核。', 'Proof of address received, pending review.', '住所証明を受領、確認待ち。', '客戶已補交住址證明，待覆核。')}</Text>
        </View>
      }
    />
    <TouchRow
      testID="demo-touch-field"
      content={
        <View class="flex-row items-start gap-3">
          <Text class={`w-22 shrink-0 ${TEXT_SIZE.body} text-muted-foreground`}>{tx('联系电话', 'Phone', '電話番号', '聯絡電話')}</Text>
          <Text class={`flex-1 min-w-0 ${TEXT_SIZE.body} text-foreground tabular-nums`}>+852 9123 4567</Text>
        </View>
      }
    />
    <If when={opened()}>
      <Text testID="demo-touch-opened" class={`px-4 py-2 ${TEXT_SIZE.small} text-muted-foreground`}>{tx('已打开', 'Opened', '開きました', '已打開')}</Text>
    </If>
  </TouchGroup>
}

export function ListTouchActions() {
  const pinned = signal(false)
  const label = () => pinned() ? tx('取消收藏', 'Unpin', 'ピンを外す', '取消收藏') : tx('收藏', 'Pin', 'ピン留め', '收藏')
  const archived = () => tx('已归档', 'Archived', 'アーカイブ済み', '已歸檔')
  const choosing = signal(false)
  const queue = signal('hk')
  const queues = () => [{ value: 'hk', label: tx('香港队列', 'Hong Kong queue', '香港キュー', '香港隊列') }, { value: 'sg', label: tx('新加坡队列', 'Singapore queue', 'シンガポールキュー', '新加坡隊列') }]
  return <View><TouchGroup>
    <TouchRow label={label()} trailing={<TouchAction testID="demo-touch-action" accessibilityLabel={label()} onPress={() => pinned.update((v) => !v)}>
      {/* 开关类图标：开态换实心 + 品牌色，换态时弹一下（Swap toggle）；不只换颜色 */}
      <Swap value={pinned()} motion="toggle">
        <Icon name={pinned() ? 'star-filled' : 'star'} size={20} color={pinned() ? 'brand-text' : 'muted-foreground'} />
      </Swap>
    </TouchAction>} />
    <TouchRow label={queues().find((item) => item.value === queue())!.label} trailing={<TouchAction testID="demo-touch-choose" accessibilityLabel={tx('换一个队列', 'Change queue', 'キューを変更', '換一個隊列')} expanded={choosing()} onPress={() => choosing.set(true)}>
      <Icon name="more" size={20} color="muted-foreground" />
    </TouchAction>} />
    <TouchRow disabled label={archived()} trailing={<TouchAction disabled accessibilityLabel={label()} onPress={() => {}}>
      <Icon name="star" size={20} color="muted-foreground" />
    </TouchAction>} />
  </TouchGroup>
    <TouchSheet testID="demo-touch-queues" open={choosing()} title={tx('换一个队列', 'Change queue', 'キューを変更', '換一個隊列')} contentHeight={104} onClose={() => choosing.set(false)}>
      <TouchGroup><Each of={queues()} key={(item) => item.value}>
        {(item) => <TouchRow label={item().label} checked={item().value === queue()} onPress={() => { queue.set(item().value); choosing.set(false) }} />}
      </Each></TouchGroup>
    </TouchSheet>
  </View>
}

/** 四天、每天六条：够长，能滚出吸顶组头 */
const sectionMessages = () => {
  const days = [tx('今天', 'Today', '今日', '今天'), tx('昨天', 'Yesterday', '昨日', '昨天'), tx('12 月 18 日 周五', 'Fri, Dec 18', '12月18日（金）', '12 月 18 日 週五'), tx('12 月 17 日 周四', 'Thu, Dec 17', '12月17日（木）', '12 月 17 日 週四')]
  const names = [tx('林嘉怡', 'Jiayi Lin', 'リン・ジアイー', '林嘉怡'), tx('陈智源', 'Zhiyuan Chen', 'チェン・ジーユエン', '陳智源'), tx('周可欣', 'Kexin Zhou', 'チョウ・コーシン', '周可欣')]
  const subjects = [tx('出金三天还没到账', 'Withdrawal not arrived after three days', '出金が 3 日経っても未着', '出金三天還沒到賬'), tx('想开通美股期权权限', 'Wants US options trading', '米国株オプションの開設希望', '想開通美股期權權限'), tx('修改绑定手机号', 'Change the linked phone number', '登録電話番号の変更', '修改綁定手機號')]
  return days.flatMap((day, d) =>
    Array.from({ length: 6 }, (_, i) => ({
      id: `m${d * 6 + i}`,
      day,
      name: names[(d + i) % 3],
      time: `${String(17 - i).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`,
      subject: subjects[i % 3],
    })),
  )
}

export function ListSections() {
  const ALL = sectionMessages()
  // 先给前三天，第四天留给「加载更多」：footer 里的按钮，或 ↓ 走过最后一条时取。
  // 全部取完按钮就收走了，键盘焦点交给新取来的第一条
  const FIRST = 18
  const shown = signal(FIRST)
  let list: SectionListHandle | undefined
  const MESSAGES = () => ALL.slice(0, shown())
  const opened = signal<number | null>(0)
  const more = () => {
    if (shown() >= ALL.length) return false
    shown.set(ALL.length)
    return true
  }
  return (
    <View class="w-90 max-w-full h-100 rounded-xl border border-border overflow-hidden">
      <SectionList
        testID="sections"
        handle={(handle) => { list = handle }}
        items={MESSAGES()}
        section={(m) => m.day}
        layout="preview"
        opened={opened()}
        onOpen={(_, index) => opened.set(index)}
        onMovePastEnd={() => {
          const next = shown()
          if (more()) opened.set(next)
        }}
        onContextMenu={(m, _, at) => void openContextMenu([{ label: tx('标为未读', 'Mark as unread', '未読にする', '標為未讀'), icon: 'mail', onSelect: () => {} }], at)}
        renderRow={(m) => ({
          testID: `sections-${m.id}`,
          tooltip: m.time,
          accessibilityLabel: joinText([m.name, m.time, m.subject]),
          leading: <Avatar testID={`sections-avatar-${m.id}`} name={m.name} size={32} />,
          content: <ListPreview testID={`sections-body-${m.id}`} title={m.name} time={m.time} excerpt={m.subject} excerptLines={1} />,
        })}
        footer={
          <If when={shown() < ALL.length}>
            <View class="py-2 items-center">
              <LoadMore testID="sections-more" label={tx('加载更多', 'Load more', 'さらに読み込む', '載入更多')} returnFocus={() => ({ focus: () => list?.focus(FIRST) })} onLoad={() => more()} />
            </View>
          </If>
        }
      />
    </View>
  )
}

export function ListSectionsChecked() {
  const rows = sectionMessages().slice(0, 12)
  const picked = signal<string[]>(['m0', 'm7'])
  const toggle = (id: string) => picked.set(picked().includes(id) ? picked().filter((value) => value !== id) : [...picked(), id])
  return (
    <View class="w-90 max-w-full h-80 rounded-xl border border-border overflow-hidden">
      <SectionList
        testID="sections-checked"
        items={rows}
        rowKey={(m) => m.id}
        section={(m) => m.day}
        layout="preview"
        checked={(m) => picked().includes(m.id)}
        onOpen={(m) => toggle(m.id)}
        renderRow={(m) => ({
          testID: `sections-checked-${m.id}`,
          accessibilityLabel: joinText([m.name, m.time, m.subject]),
          leading: <View class="h-5 justify-center"><CheckMark checked={picked().includes(m.id)} /></View>,
          content: <ListPreview title={m.name} time={m.time} excerpt={m.subject} excerptLines={1} />,
        })}
      />
    </View>
  )
}

export function ListTable() {
  const noop = () => {}
  const name = () => tx('香港团队', 'Hong Kong team', '香港チーム', '香港團隊')
  const long = () => tx('香港高净值客户专线，夜班和节假日也有人值守', 'Hong Kong high-net-worth desk, staffed at night and on holidays', '香港の富裕層専用窓口、夜間と休日も対応', '香港高淨值客戶專線，夜班和節假日也有人值守')
  const note = () => tx('一线，今天 9:00 到 18:00', 'Tier 1, 9:00 to 18:00 today', '一次対応、本日 9:00〜18:00', '一線，今天 9:00 到 18:00')
  /** 五种样子：平常、选中、当前项、禁用、很长 */
  const states = (row: (props: Pick<ListRowProps, 'selected' | 'current' | 'disabled'> & { text: string }) => JSX.Element) =>
    [{ text: name() }, { text: name(), selected: true }, { text: name(), current: true }, { text: name(), disabled: true }, { text: long() }].map((state) => () => <View class="w-full">{row(state)}</View>)
  const titled = (props: Partial<ListRowProps>) => states(({ text, ...state }) => <ListRow {...props} {...state} title={text} checked={state.selected} onPress={noop} />)
  const preview = (variant: ListRowProps['variant']) =>
    states(({ text, ...state }) => (
      <ListRow
        {...state}
        variant={variant}
        accessibilityLabel={joinText([text, '14:32', note()])}
        leading={<IconBadge icon="bell" />}
        content={<ListPreview title={text} time="14:32" excerpt={note()} />}
        actions={<IconButton icon="trash" size="xs" label={remove(text)} onPress={noop} />}
        onPress={noop}
      />
    ))
  // 带行尾操作的紧凑行没有「当前项」
  const action = (size: 'sm' | 'lg') => {
    const row = (text: string, state: { selected?: boolean; disabled?: boolean } = {}) => (
      <View class="w-full">
        <ListActionRow {...state} size={size} title={text} onPress={noop} action={<IconButton icon="trash" size="xs" label={remove(text)} disabled={state.disabled} onPress={noop} />} />
      </View>
    )
    return [() => row(name()), () => row(name(), { selected: true }), () => <View />, () => row(name(), { disabled: true }), () => row(long())]
  }
  const box = (width: number, titles: () => string[]) => (
    <View style={{ width }}>
      <ListBox variant="framed">
        {titles().map((title, index) => <ListRow title={title} selected={index === 0} onPress={noop} />)}
      </ListBox>
    </View>
  )
  const three = () => [name(), tx('新加坡团队', 'Singapore team', 'シンガポールチーム', '新加坡團隊'), tx('高净值专线', 'High-net-worth desk', '富裕層専用窓口', '高淨值專線')]
  return (
    <View class="gap-6">
      <StateGrid
        testID="list-table"
        labelWidth={104}
        cellWidth={204}
        columns={[tx('平常', 'Rest', '通常', '平常'), tx('选中', 'Selected', '選択', '選中'), tx('当前项', 'Current', '現在の項目', '目前項目'), tx('禁用', 'Disabled', '無効', '停用'), tx('很长', 'Long', '長い', '很長')]}
        rows={[
          { label: 'lg', cells: titled({}) },
          { label: tx('lg，两行', 'lg, two lines', 'lg、2 行', 'lg，兩行'), cells: titled({ subtitle: note() }) },
          { label: 'md', cells: titled({ size: 'md' }) },
          { label: 'strong', cells: titled({ size: 'md', currentTone: 'strong' }) },
          { label: 'content', cells: preview('inset') },
          { label: 'flush', cells: preview('flush') },
          { label: 'action sm', cells: action('sm') },
          { label: 'action lg', cells: action('lg') },
        ]}
      />
      <StateGrid
        testID="list-box-table"
        labelWidth={104}
        cellWidth={240}
        columns={[tx('平常', 'Rest', '通常', '平常'), tx('很窄', 'Narrow', '狭い', '很窄'), tx('很长', 'Long', '長い', '很長')]}
        rows={[{ label: 'ListBox', cells: [() => box(240, three), () => box(112, three), () => box(240, () => [long(), ...three()])] }]}
      />
    </View>
  )
}

export function ListTouchStates() {
  const noop = () => {}
  const long = tx('香港高净值客户专线，夜班和节假日也有人值守', 'Hong Kong high-net-worth desk, staffed at night and on holidays', '香港の富裕層専用窓口、夜間と休日も対応', '香港高淨值客戶專線，夜班和節假日也有人值守')
  const queue = tx('在线接待', 'Live chat', 'オンライン対応', '線上接待')
  return (
    <View testID="touch-list-states" class="gap-6">
      <TouchGroup title={tx('点整行进入下一级', 'Opens the next screen', '行全体で次の画面へ', '點整行進入下一級')} hint={tx('行尾写现在的值。满了用警告色。', 'The end of the row shows the current value, in the warning color when full.', '行末に現在の値を表示し、満員なら警告色にします。', '行尾寫目前的值。滿了用警告色。')}>
        <TouchRow label={queue} detail="3 / 8" chevron onPress={noop} />
        <TouchRow label={queue} detail="8 / 8" detailTone="warning" chevron onPress={noop} />
        <TouchRow label={queue} detail="0 / 8" chevron disabled onPress={noop} />
        <TouchRow label={long} description={tx('分配给值班组，超过 30 秒没人接就转给下一组', 'Goes to the on-call group, then to the next one after 30 seconds without an answer', '当番グループに割り当て、30 秒応答がなければ次のグループへ', '分配給值班組，超過 30 秒沒人接就轉給下一組')} detail="12 / 40" chevron onPress={noop} />
      </TouchGroup>
      <TouchGroup title={tx('选一个', 'Pick one', '1 つ選択', '選一個')}>
        <TouchRow label={tx('空闲', 'Available', '待機中', '空閒')} checked onPress={noop} />
        <TouchRow label={tx('小休', 'On break', '休憩中', '小休')} checked={false} onPress={noop} />
        <TouchRow label={tx('离线', 'Offline', 'オフライン', '離線')} checked={false} disabled onPress={noop} />
      </TouchGroup>
      <TouchGroup title={tx('可以选几个', 'Pick several', '複数選択', '可以選幾個')}>
        <TouchRow checkRole="checkbox" label={tx('香港', 'Hong Kong', '香港', '香港')} checked onPress={noop} />
        <TouchRow checkRole="checkbox" label={tx('新加坡', 'Singapore', 'シンガポール', '新加坡')} checked={false} onPress={noop} />
      </TouchGroup>
      <TouchGroup variant="plain">
        <TouchRow label={tx('退出登录', 'Sign out', 'サインアウト', '登出')} destructive onPress={noop} />
      </TouchGroup>
    </View>
  )
}

export function ListReorder() {
  const queues = signal([
    { id: 'vip', name: tx('高净值专线', 'High-net-worth desk', '富裕層専用窓口', '高淨值專線') },
    { id: 'hk', name: tx('港股开户', 'HK account opening', '香港株口座開設', '港股開戶') },
    { id: 'option', name: tx('期权咨询', 'Options support', 'オプション相談', '期權諮詢') },
    { id: 'all', name: tx('全局队列', 'Global queue', '全体キュー', '全局佇列') },
  ])
  const move = (from: number, to: number) =>
    queues.update((list) => {
      const next = [...list]
      next.splice(to, 0, ...next.splice(from, 1))
      return next
    })
  const reorder = createRowReorder({
    ids: () => queues().map((queue) => queue.id),
    enabled: () => true,
    label: () => tx('拖动调整顺序', 'Drag to reorder', 'ドラッグして順序を変更', '拖動調整順序'),
    preview: (index) => queues()[index]?.name ?? '',
    onMove: move,
  })
  return (
    <View class={`${TOUCH ? 'w-full' : 'w-70 max-w-full rounded-xl border border-border'}`}>
      <ReorderArea testID="list-reorder" reorder={reorder}>
        <ListBox>
          <Each of={queues()} key={(queue) => queue.id}>
            {(queue, index) => (
              <ReorderRow reorder={reorder} index={index()}>
                <ListRow
                  title={queue().name}
                  handle={<ReorderHandle reorder={reorder} index={index()} testID={`list-reorder-handle-${index()}`} class="top-1.5" />}
                  // 抓手只有鼠标能用；键盘、读屏和手机用这两个按钮，落到同一个 move
                  revealActions="always"
                  actions={
                    // 手机上两个按钮各往外扩到 44，隔 20 才不叠（紧凑密度的按钮 24，各扩 10）
                    <View class={`flex-row items-center ${TOUCH ? 'gap-5' : 'gap-1'}`}>
                      <IconButton icon="chevron-up" size="xs" label={`${tx('上移', 'Move up', '上へ移動', '上移')} ${queue().name}`} testID={`list-reorder-up-${queue().id}`} disabled={index() === 0} onPress={() => move(index(), index() - 1)} />
                      <IconButton icon="chevron-down" size="xs" label={`${tx('下移', 'Move down', '下へ移動', '下移')} ${queue().name}`} testID={`list-reorder-down-${queue().id}`} disabled={index() === queues().length - 1} onPress={() => move(index(), index() + 1)} />
                    </View>
                  }
                />
              </ReorderRow>
            )}
          </Each>
        </ListBox>
      </ReorderArea>
    </View>
  )
}
