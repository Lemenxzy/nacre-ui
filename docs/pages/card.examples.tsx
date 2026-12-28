import { Text, View, signal } from 'nsh'
import { Button, Card, Chevron, DisclosureRow, DropdownMenu, Icon, IconButton, Popover, SectionHeader, Switch, TEXT_SIZE, TOUCH, SeparatedText, joinText, openContextMenu } from 'nacre-ui'
import type { CardProps, MenuEntry, SectionHeaderProps } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function CardUsage() {
  return (
    <Card testID="card-outline-md">
      <SectionHeader title={tx('服务小记', 'Service Notes', '対応メモ', '服務小記')} action={<Button size="sm" variant="outline">{tx('新建', 'New', '新規作成', '新建')}</Button>} />
      <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{tx('客户咨询港股开户进度，已提醒补充地址证明，约定明天回访。', 'Customer asked about their HK stock account opening; reminded them to add proof of address. Follow-up call set for tomorrow.', '顧客から香港株口座開設の進捗について問い合わせ。住所証明の追加提出を案内し、明日折り返し連絡予定。', '客戶諮詢港股開戶進度，已提醒補充地址證明，約定明天回訪。')}</Text>
    </Card>
  )
}

export function CardTile() {
  return (
    <View class="flex-row flex-wrap" classList={{ 'gap-3 px-4': TOUCH, 'gap-(--space-section) p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH }}>
      <View class="grow basis-60">
        <Card variant="tile" testID="card-tile-md">
          <SectionHeader title={tx('通知方式', 'Notifications', '通知方法', '通知方式')} hint={tx('新消息到达时如何提醒', 'How you’re alerted to new messages', '新着メッセージの通知方法', '新訊息到達時如何提醒')} action={<Button size="sm" variant="secondary">{tx('编辑', 'Edit', '編集', '編輯')}</Button>} />
          <SeparatedText parts={[tx('声音提醒', 'Sound', 'サウンド', '聲音提醒'), tx('Dock 角标', 'Dock badge', 'Dock バッジ', 'Dock 角標'), tx('系统通知', 'System notifications', 'システム通知', '系統通知')]} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-60">
        <Card variant="tile" size="sm" testID="card-tile-sm">
          <SectionHeader title={tx('排队中', 'Queued', '待機中', '排隊中')} extra={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>3</Text>} />
          <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{tx('最长等待 2 分 14 秒', 'Longest wait 2 min 14 s', '最長待ち時間 2 分 14 秒', '最長等待 2 分 14 秒')}</Text>
        </Card>
      </View>
    </View>
  )
}

export function CardSizes() {
  return (
    <View class="flex-row flex-wrap gap-(--space-section)">
      <View class="grow basis-60">
        <Card>
          <SectionHeader title={tx('客户资料', 'Customer info', '顧客情報', '客戶資料')} hint={TOUCH ? tx('md：内边 16', 'md: 16 padding', 'md：内側余白 16', 'md：內邊 16') : tx('md：内边 21', 'md: 21 padding', 'md：内側余白 21', 'md：內邊 21')} />
          <SeparatedText parts={[tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), tx('港股账户', 'HK stock account', '香港株口座', '港股帳戶'), tx('已开户', 'Opened', '開設済み', '已開戶')]} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-60">
        <Card size="sm" testID="card-outline-sm">
          <SectionHeader title={tx('最近工单', 'Recent tickets', '最近のチケット', '最近工單')} hint={TOUCH ? tx('sm：内边 12', 'sm: 12 padding', 'sm：内側余白 12', 'sm：內邊 12') : tx('sm：右栏、记录详情', 'sm: right panel, record details', 'sm：右パネル、履歴詳細', 'sm：右欄、記錄詳情')} />
          <SeparatedText parts={['T023', tx('出金未到账', 'Withdrawal not received', '出金未着', '出金未到帳'), tx('处理中', 'In progress', '対応中', '處理中')]} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-60">
        <Card variant="muted" size="sm" testID="card-muted">
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('客户近 30 天没有来访记录。', 'No customer visits in the last 30 days.', '過去 30 日間、顧客の来訪記録はありません。', '客戶近 30 天沒有來訪記錄。')}</Text>
        </Card>
      </View>
    </View>
  )
}

export function CardSectionHeader() {
  const sound = signal(true)
  // 挂载后换 variant（同一实例）：说明行跟着留下、读屏层级跟着变
  const small = signal(false)
  return (
    <View class="gap-4">
      <SectionHeader title={tx('个人设置', 'Personal settings', '個人設定', '個人設定')} hint={TOUCH ? tx('卡片外的分区标题：16 semibold 标题 + 14 说明', 'Section title outside a card: 16 semibold title + 14 hint', 'カード外のセクション見出し：16 semibold の見出し + 14 の説明', '卡片外的分區標題：16 semibold 標題 + 14 說明') : tx('卡片外的分区标题：13 semibold 标题 + 12 说明', 'Section title outside a card: 13 semibold title + 12 hint', 'カード外のセクション見出し：13 semibold の見出し + 12 の説明', '卡片外的分區標題：13 semibold 標題 + 12 說明')} />
      <Card size="sm">
        <SectionHeader icon={<Icon name="bell" size={14} color="muted-foreground" />} title={tx('新消息提示音', 'New message sound', '新着メッセージの通知音', '新訊息提示音')} action={<Switch accessibilityLabel={tx('新消息提示音', 'New message sound', '新着メッセージの通知音', '新訊息提示音')} checked={sound()} onChange={(v) => sound.set(v)} />} />
        <SectionHeader title={tx('快捷回复', 'Quick Reply', '定型文', '快捷回覆')} extra={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>12</Text>} action={<Button size="sm" variant="secondary">{tx('管理', 'Manage', '管理', '管理')}</Button>} />
      </Card>
      {/* 小节之间 16，标题离自己的内容 6：一眼看得出谁跟谁 */}
      <Card size="sm" gap={16}>
        <View class="gap-1.5">
          <SectionHeader variant="caption" testID="section-caption" title={tx('通话录音', 'Recording', '通話録音', '通話錄音')} />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('卡里的小节标题用 caption：12 中粗说明色，和右栏分组头同一种字', 'Sections inside a card use caption: 12 medium muted, the same type as right panel group headers', 'カード内の小見出しは caption：12 medium の補足色、右パネルのグループ見出しと同じ書体', '卡裡的小節標題用 caption：12 中粗說明色，和右欄分組頭同一種字')}</Text>
        </View>
        <View class="gap-1.5">
          <SectionHeader variant="caption" icon={<Icon name="sparkles" size={12} color="muted-foreground" />} title={tx('客户画像', 'Customer profile', '顧客プロファイル', '客戶畫像')} />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>{TOUCH ? tx('图标传 12，手机放大到 14，说明色', 'Icons are passed as 12 and shown at 14 on phones, muted', 'アイコンは 12 を渡し、スマホでは 14・補足色', '圖示傳 12，手機放大到 14，說明色') : tx('图标给 12 说明色', 'Icons are 12, muted', 'アイコンは 12・補足色', '圖示給 12 說明色')}</Text>
        </View>
        <View class="gap-1.5 items-start">
          <SectionHeader variant={small() ? 'caption' : 'default'} testID="section-switch" title={tx('排班提醒', 'Shift reminders', 'シフト通知', '排班提醒')} hint={tx('换班前 10 分钟提醒', 'Alerts you 10 minutes before a shift change', 'シフト交代の 10 分前に通知', '換班前 10 分鐘提醒')} />
          <Button testID="section-switch-size" size="sm" variant="secondary" onPress={() => small.update((v) => !v)}>{tx('切换样式', 'Toggle variant', 'スタイルを切り替え', '切換樣式')}</Button>
        </View>
      </Card>
    </View>
  )
}

/** 一条记录收在贴边的卡里：点行展开，正在播的那条 selected，录音过期的那条行禁用 */
function CallCard(props: { testID?: string; time: string; initial?: boolean; playing?: boolean; expired?: boolean }) {
  const open = signal(props.initial === true)
  return (
    <Card size="sm" flush testID={props.testID} selected={props.playing}>
      {/* 行贴着卡边，圆角跟卡的内圆角：14 减去 1 的边 */}
      <DisclosureRow testID={props.testID ? `${props.testID}-row` : undefined} class="rounded-[13px]" expanded={open()} disabled={props.expired} onPress={() => open.set(!open())}>
        <View class="flex-row items-center gap-1.5">
          <Chevron expanded={open()} />
          <SeparatedText parts={[props.time, tx('呼入', 'Inbound', '着信', '呼入'), props.expired ? tx('录音已过期', 'Recording expired', '録音の期限切れ', '錄音已過期') : props.playing ? tx('正在播放', 'Playing', '再生中', '正在播放') : tx('已接通', 'Answered', '通話済み', '已接通')]} class={`flex-1 ${TEXT_SIZE.small} text-foreground`} />
        </View>
      </DisclosureRow>
      <If when={open()}>
        {/* 展开的内容与标题文字左对齐（行内边距 10 + 箭头 12 + 间距 6 = 28），与标题行隔 4，底边距同行的上内边距 8：上下对称 */}
        <Text class={`pl-7 pr-2.5 pt-1 pb-2 ${TEXT_SIZE.small} text-muted-foreground`}>{tx('通话 3 分 12 秒，客户咨询出金到账时间。', 'Call 3 min 12 s; asked when a withdrawal arrives.', '通話 3 分 12 秒、出金の着金時期について問い合わせ。', '通話 3 分 12 秒，客戶諮詢出金到帳時間。')}</Text>
      </If>
    </Card>
  )
}

export function CardFlush() {
  return <CallCard testID="card-flush" time="11-17 12:02" />
}

/** 状态总表：一行一种卡，一列一档尺寸；右边是贴边卡里那一行的几种状态 */
export function CardTable() {
  const looks: { label: string; ground?: boolean; props: Partial<CardProps> }[] = [
    { label: 'outline', props: {} },
    { label: 'outline, selected', props: { selected: true } },
    { label: 'outline, success', props: { tone: 'success' } },
    { label: 'secondary', props: { surface: 'secondary' } },
    { label: 'inverse', props: { surface: 'inverse' } },
    { label: 'muted', props: { variant: 'muted' } },
    { label: 'tile', ground: true, props: { variant: 'tile' } },
    { label: 'tile, selected', ground: true, props: { variant: 'tile', selected: true } },
  ]
  const presses: { label: string; ground?: boolean; props: Partial<CardProps> }[] = [
    { label: 'outline', props: {} },
    { label: 'inverse', props: { surface: 'inverse' } },
    { label: 'muted', props: { variant: 'muted' } },
    { label: 'dashed', props: { variant: 'dashed' } },
    { label: 'tile', ground: true, props: { variant: 'tile' } },
  ]
  const text = tx('最近工单', 'Recent tickets', '最近のチケット', '最近工單')
  const long = tx('客户近 30 天没有来访记录，上一次来访在香港网页站', 'No visits in the last 30 days; the last one came through the Hong Kong website', '過去 30 日間の来訪はなく、前回は香港のウェブサイトから', '客戶近 30 天沒有來訪記錄，上一次來訪在香港網頁站')
  return (
    <View class="gap-6">
      <StateGrid
        testID="card-table"
        labelWidth={112}
        cellWidth={188}
        columns={['md', 'sm', 'xs', tx('xs，很长', 'xs, long', 'xs、長い', 'xs，很長')]}
        rows={looks.map((look) => ({
          label: look.label,
          cells: (['md', 'sm', 'xs', 'long'] as const).map((size) => () => (
            <View class={look.ground ? 'w-full p-2.5 rounded-xl border border-border bg-plane' : 'w-full'}>
              <Card size={size === 'long' ? 'xs' : size} class="w-full" {...look.props}>
                <Text class={`${TEXT_SIZE.small} ${look.props.surface === 'inverse' ? 'text-primary-foreground' : 'text-foreground'}`}>{size === 'long' ? long : text}</Text>
              </Card>
            </View>
          )),
        }))}
      />
      <StateGrid
        testID="card-press-table"
        labelWidth={112}
        cellWidth={148}
        columns={[tx('能点', 'Pressable', '押せる', '能點'), tx('选中', 'Selected', '選択中', '選中'), tx('弹着气泡', 'Popover open', 'ポップオーバー表示中', '彈著氣泡'), tx('禁用', 'Disabled', '無効', '禁用'), tx('要处理', 'Needs work', '要対応', '要處理')]}
        rows={presses.map((look) => ({
          label: look.label,
          cells: ([{}, { selected: true }, { expanded: true }, { disabled: true }, { borderTone: 'destructive' }] as Partial<CardProps>[]).map((state) => () => (
            <View class={look.ground ? 'w-full p-2.5 rounded-xl border border-border bg-plane' : 'w-full'}>
              <Card size="sm" accessibilityLabel={text} onPress={() => {}} {...look.props} {...state}>
                <Text class={`${TEXT_SIZE.small} ${look.props.surface === 'inverse' ? 'text-primary-foreground' : 'text-foreground'}`}>{text}</Text>
              </Card>
            </View>
          )),
        }))}
      />
      <StateGrid
        testID="card-flush-table"
        labelWidth={112}
        cellWidth={240}
        columns={[tx('平常', 'Default', '通常', '平常'), tx('打开', 'Open', '展開', '打開'), tx('选中', 'Selected', '選択中', '選中'), tx('行禁用', 'Row disabled', '行が無効', '行禁用')]}
        rows={[{
          label: 'flush',
          cells: [
            () => <View class="w-full"><CallCard time="11-17 12:02" /></View>,
            () => <View class="w-full"><CallCard time="11-17 12:02" initial /></View>,
            () => <View class="w-full"><CallCard time="11-17 12:02" playing /></View>,
            () => <View class="w-full"><CallCard time="08-02 09:40" expired /></View>,
          ],
        }]}
      />
    </View>
  )
}

/** 标题的两种样式，各摆只有标题、带说明、带计数和操作、很长 */
export function SectionHeaderTable() {
  const title = tx('快捷回复', 'Quick replies', '定型文', '快捷回覆')
  const count = (n: string) => <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{n}</Text>
  const states: { label: string; props: () => Partial<SectionHeaderProps> }[] = [
    { label: tx('只有标题', 'Title only', '見出しのみ', '只有標題'), props: () => ({}) },
    { label: tx('带说明', 'With a hint', '説明付き', '帶說明'), props: () => ({ hint: tx('只有自己看得到', 'Only you can see these', '自分だけに表示', '只有自己看得到') }) },
    { label: tx('计数为 0，带操作', 'Zero count and an action', '件数 0、操作付き', '計數為 0，帶操作'), props: () => ({ extra: count('0'), action: <Button size="xs" variant="secondary">{tx('新建', 'New', '新規作成', '新建')}</Button> }) },
    {
      label: tx('很长', 'Long', '長い', '很長'),
      props: () => ({
        title: tx('机构客户联合服务中心的共享快捷回复', 'Shared quick replies of the institutional client joint service center', '機関投資家合同サービスセンターの共有定型文', '機構客戶聯合服務中心的共享快捷回覆'),
        hint: tx('由管理员维护，改动会同步给这个技能组里的每一位客服', 'Maintained by admins; changes sync to every agent in this skill group', '管理者が管理し、変更はこのスキルグループの全員に同期されます', '由管理員維護，改動會同步給這個技能組裡的每一位客服'),
        action: <Button size="xs" variant="secondary">{tx('管理', 'Manage', '管理', '管理')}</Button>,
      }),
    },
  ]
  return (
    <StateGrid
      testID="section-header-table"
      labelWidth={64}
      cellWidth={208}
      columns={states.map((state) => state.label)}
      rows={(['default', 'caption'] as const).map((variant) => ({
        label: variant,
        cells: states.map((state) => () => <SectionHeader class="w-full" variant={variant} title={title} {...state.props()} />),
      }))}
    />
  )
}

export function CardSurfaces() {
  return (
    <View class="flex-row flex-wrap gap-2">
      <Card size="xs" testID="card-xs"><Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('空闲', 'Idle', '待機中', '空閒')}</Text></Card>
      <Card size="xs" tone="success" testID="card-success"><Text class={`${TEXT_SIZE.small} text-success-text`}>{tx('响铃中', 'Ringing', '着信中', '響鈴中')}</Text></Card>
      <Card size="xs" tone="success" surface="secondary"><Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('已连接', 'Connected', '接続中', '已連接')}</Text></Card>
      <Card size="xs" surface="inverse" testID="card-inverse"><Text class={`${TEXT_SIZE.small} text-primary-foreground`}>{tx('强调面', 'Emphasized surface', '強調面', '強調表面')}</Text></Card>
    </View>
  )
}

export function CardPressable() {
  const last = signal('')
  const summary = signal(true)
  const space = tx('售后知识库', 'After-sales', 'アフターサービス', '售後知識庫')
  const articles = tx('12 篇文章', '12 articles', '記事 12 件', '12 篇文章')
  const ability = tx('自动小结', 'Auto summary', '自動要約', '自動小結')
  const create = tx('新建知识库', 'New knowledge base', 'ナレッジベースを新規作成', '新建知識庫')
  // 右上角的「更多」和右键是同一份菜单
  const entries = (): MenuEntry[] => [
    { label: tx('重命名…', 'Rename…', '名前を変更…', '重新命名…'), icon: 'pencil', onSelect: () => last.set(tx('重命名', 'Rename', '名前を変更', '重新命名')) },
    { label: tx('复制链接', 'Copy link', 'リンクをコピー', '複製連結'), icon: 'copy', onSelect: () => last.set(tx('复制链接', 'Copy link', 'リンクをコピー', '複製連結')) },
  ]
  return (
    <View class="gap-3" classList={{ 'px-4': TOUCH, 'p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <View class="flex-row flex-wrap gap-3">
        <View class="grow basis-[200px]">
          <Card
            testID="card-press"
            variant="tile"
            size="sm"
            height={104}
            contentClass="justify-between"
            accessibilityLabel={joinText([space, articles])}
            onPress={() => last.set(space)}
            onContextMenu={TOUCH ? undefined : (e) => void openContextMenu(entries(), e.pagePosition)}
            header={<Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{space}</Text>}
            actions={<DropdownMenu align="end" items={entries} trigger={(open) => <IconButton testID="card-press-more" icon="more" size="sm" label={tx('更多', 'More', 'その他', '更多')} pressed={open()} />} />}
          >
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{articles}</Text>
          </Card>
        </View>
        <View class="grow basis-[200px]">
          <Card
            testID="card-press-switch"
            variant="tile"
            size="sm"
            height={104}
            contentClass="justify-between"
            accessibilityLabel={joinText([ability, summary() ? tx('已开启', 'On', 'オン', '已開啟') : tx('已关闭', 'Off', 'オフ', '已關閉')])}
            onPress={() => last.set(ability)}
            header={<Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{ability}</Text>}
            actions={<Switch accessibilityLabel={ability} checked={summary()} onChange={(value) => summary.set(value)} />}
          >
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('通话结束后生成', 'Written after each call', '通話終了後に生成', '通話結束後生成')}</Text>
          </Card>
        </View>
        <View class="grow basis-[200px]">
          <Card testID="card-create" variant="dashed" height={104} gap={6} contentClass="flex-row" accessibilityLabel={create} onPress={() => last.set(create)}>
            <Icon name="plus" size={16} color="muted-foreground" />
            <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{create}</Text>
          </Card>
        </View>
      </View>
      <Text testID="card-press-last" class={`${TEXT_SIZE.small} text-muted-foreground`}>{last() ? joinText([tx('刚刚按了', 'Last pressed', '直前の操作', '剛剛按了'), last()]) : tx('按一张卡片试试', 'Press a card', 'カードを押してみてください', '按一張卡片試試')}</Text>
    </View>
  )
}

export function CardPressStates() {
  const metric = signal('rate')
  const editing = signal(false)
  const open = signal(false)
  const agent = tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')
  const serving = tx('接待中', 'Serving', '対応中', '接待中')
  const shift = tx('工作日排班', 'Weekday shift', '平日シフト', '工作日排班')
  const chat = tx('会话 1024', 'Chat 1024', 'チャット 1024', '會話 1024')
  const risk = tx('严重：承诺收益', 'Severe: promised returns', '重大：利益の約束', '嚴重：承諾收益')
  const rate = tx('接通率', 'Answer rate', '応答率', '接通率')
  const rateNote = tx('接通数除以呼入数', 'Answered over inbound', '応答数 ÷ 着信数', '接通數除以呼入數')
  const title = (text: string) => <Text class={`truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{text}</Text>
  const note = (text: string) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text}</Text>
  return (
    <View class="flex-row flex-wrap gap-3" classList={{ 'px-4': TOUCH, 'p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <View class="grow basis-[200px]">
        <Card testID="card-selected" variant="tile" size="sm" selected={metric() === 'rate'} accessibilityLabel={joinText([rate, rateNote])} onPress={() => metric.set(metric() === 'rate' ? '' : 'rate')}>
          {title(rate)}
          {note(rateNote)}
        </Card>
      </View>
      <View class="grow basis-[200px]">
        <Card testID="card-double" variant="tile" size="sm" accessibilityLabel={shift} onDoublePress={() => editing.set(!editing())}>
          {title(shift)}
          {note(editing() ? tx('正在编辑', 'Editing', '編集中', '正在編輯') : TOUCH ? tx('点按编辑', 'Tap to edit', 'タップして編集', '點按編輯') : tx('双击编辑', 'Double-click to edit', 'ダブルクリックで編集', '雙擊編輯'))}
        </Card>
      </View>
      <View class="grow basis-[200px]">
        <Popover
          testID="card-popover"
          accessibilityLabel={tx('今日数据', 'Today', '今日のデータ', '今日數據')}
          open={open()}
          onOpenChange={(value) => open.set(value)}
          trigger={({ open: shown, ref, press }) => (
            <Card testID="card-trigger" variant="tile" size="sm" accessibilityLabel={joinText([agent, serving])} onPress={press} expanded={shown()} viewRef={ref}>
              {title(agent)}
              {note(serving)}
            </Card>
          )}
        >
          <Text class={`${TEXT_SIZE.body} text-popover-foreground`}>{tx('今天接待 32 人，满意度 96.2%', '32 chats today, 96.2% satisfied', '今日 32 件対応、満足度 96.2%', '今天接待 32 人，滿意度 96.2%')}</Text>
        </Popover>
      </View>
      <View class="grow basis-[200px]">
        <Card testID="card-border" variant="tile" size="sm" borderTone="destructive" accessibilityLabel={joinText([chat, risk])} onPress={() => metric.set('chat')} selected={metric() === 'chat'}>
          {title(chat)}
          {note(risk)}
        </Card>
      </View>
    </View>
  )
}
