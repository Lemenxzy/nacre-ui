import { Text, View, signal } from 'nsh'
import { Button, Card, DisclosureRow, DropdownMenu, Icon, IconButton, Popover, SectionHeader, Switch, TEXT_SIZE, TOUCH, SeparatedText, joinText, openContextMenu } from 'nacre-ui'
import type { MenuEntry } from 'nacre-ui'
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
    <View class="flex-row flex-wrap" classList={{ 'gap-3 px-4': TOUCH, 'gap-[21px] p-(--space-section) rounded-xl bg-plane': !TOUCH }}>
      <View class="grow basis-[240px]">
        <Card variant="tile" testID="card-tile-md">
          <SectionHeader title={tx('通知方式', 'Notifications', '通知方法', '通知方式')} hint={tx('新消息到达时如何提醒', 'How you’re alerted to new messages', '新着メッセージの通知方法', '新訊息到達時如何提醒')} action={<Button size="sm" variant="ghost">{tx('编辑', 'Edit', '編集', '編輯')}</Button>} />
          <SeparatedText parts={[tx('声音提醒', 'Sound', 'サウンド', '聲音提醒'), tx('Dock 角标', 'Dock badge', 'Dock バッジ', 'Dock 角標'), tx('系统通知', 'System notifications', 'システム通知', '系統通知')]} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-[240px]">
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
    <View class="flex-row flex-wrap gap-[21px]">
      <View class="grow basis-[240px]">
        <Card>
          <SectionHeader title={tx('客户资料', 'Customer info', '顧客情報', '客戶資料')} hint={TOUCH ? tx('md：内边 16', 'md: 16 padding', 'md：内側余白 16', 'md：內邊 16') : tx('md：内边 21', 'md: 21 padding', 'md：内側余白 21', 'md：內邊 21')} />
          <SeparatedText parts={[tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), tx('港股账户', 'HK stock account', '香港株口座', '港股帳戶'), tx('已开户', 'Opened', '開設済み', '已開戶')]} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-[240px]">
        <Card size="sm" testID="card-outline-sm">
          <SectionHeader title={tx('最近工单', 'Recent tickets', '最近のチケット', '最近工單')} hint={TOUCH ? tx('sm：内边 12', 'sm: 12 padding', 'sm：内側余白 12', 'sm：內邊 12') : tx('sm：右栏、记录详情', 'sm: right panel, record details', 'sm：右パネル、履歴詳細', 'sm：右欄、記錄詳情')} />
          <SeparatedText parts={['T023', tx('出金未到账', 'Withdrawal not received', '出金未着', '出金未到帳'), tx('处理中', 'In progress', '対応中', '處理中')]} class={`${TEXT_SIZE.body} text-muted-foreground`} />
        </Card>
      </View>
      <View class="grow basis-[240px]">
        <Card variant="muted" size="sm" testID="card-muted">
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('客户近 30 天没有来访记录。', 'No customer visits in the last 30 days.', '過去 30 日間、顧客の来訪記録はありません。', '客戶近 30 天沒有來訪記錄。')}</Text>
        </Card>
      </View>
    </View>
  )
}

export function CardSectionHeader() {
  const sound = signal(true)
  // 挂载后换尺寸（同一实例）：说明行跟着留下、读屏层级跟着变
  const small = signal(false)
  return (
    <View class="gap-4">
      <SectionHeader title={tx('个人设置', 'Personal settings', '個人設定', '個人設定')} hint={TOUCH ? tx('卡片外的分区标题：16 semibold 标题 + 14 说明', 'Section title outside a card: 16 semibold title + 14 hint', 'カード外のセクション見出し：16 semibold の見出し + 14 の説明', '卡片外的分區標題：16 semibold 標題 + 14 說明') : tx('卡片外的分区标题：13 semibold 标题 + 12 说明', 'Section title outside a card: 13 semibold title + 12 hint', 'カード外のセクション見出し：13 semibold の見出し + 12 の説明', '卡片外的分區標題：13 semibold 標題 + 12 說明')} />
      <Card size="sm">
        <SectionHeader icon={<Icon name="bell" size={14} color="muted-foreground" />} title={tx('新消息提示音', 'New message sound', '新着メッセージの通知音', '新訊息提示音')} action={<Switch accessibilityLabel={tx('新消息提示音', 'New message sound', '新着メッセージの通知音', '新訊息提示音')} checked={sound()} onChange={(v) => sound.set(v)} />} />
        <SectionHeader title={tx('快捷回复', 'Quick Reply', '定型文', '快捷回覆')} extra={<Text class={`${TEXT_SIZE.small} text-muted-foreground`}>12</Text>} action={<Button size="sm" variant="ghost">{tx('管理', 'Manage', '管理', '管理')}</Button>} />
      </Card>
      <Card size="sm">
        <View class="gap-1.5">
          <SectionHeader size="caption" testID="section-caption" title={tx('通话录音', 'Recording', '通話録音', '通話錄音')} />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>{TOUCH ? tx('卡里的小节标题用 caption：12 中粗说明色，和右栏分组头同一种字', 'Sections inside a card use caption: 12 medium muted, the same type as right panel group headers', 'カード内の小見出しは caption：12 medium の補足色、右パネルのグループ見出しと同じ書体', '卡裡的小節標題用 caption：12 中粗說明色，和右欄分組頭同一種字') : tx('卡里的小节标题用 caption：11 中粗说明色，和右栏分组头同一种字', 'Sections inside a card use caption: 11 medium muted, the same type as right panel group headers', 'カード内の小見出しは caption：11 medium の補足色、右パネルのグループ見出しと同じ書体', '卡裡的小節標題用 caption：11 中粗說明色，和右欄分組頭同一種字')}</Text>
        </View>
        <View class="gap-1.5">
          <SectionHeader size="caption" icon={<Icon name="sparkles" size={13} color="muted-foreground" />} title={tx('客户画像', 'Customer profile', '顧客プロファイル', '客戶畫像')} />
          <Text class={`${TEXT_SIZE.small} text-foreground`}>{TOUCH ? tx('图标传 13，手机放大到 15，说明色', 'Icons are passed as 13 and shown at 15 on phones, muted', 'アイコンは 13 を渡し、スマホでは 15・補足色', '圖示傳 13，手機放大到 15，說明色') : tx('图标给 13 说明色', 'Icons are 13, muted', 'アイコンは 13・補足色', '圖示給 13 說明色')}</Text>
        </View>
        <View class="gap-1.5 items-start">
          <SectionHeader size={small() ? 'caption' : undefined} testID="section-switch" title={tx('排班提醒', 'Shift reminders', 'シフト通知', '排班提醒')} hint={tx('换班前 10 分钟提醒', 'Alerts you 10 minutes before a shift change', 'シフト交代の 10 分前に通知', '換班前 10 分鐘提醒')} />
          <Button testID="section-switch-size" size="sm" variant="secondary" onPress={() => small.update((v) => !v)}>{tx('切换尺寸', 'Toggle size', 'サイズを切り替え', '切換尺寸')}</Button>
        </View>
      </Card>
    </View>
  )
}

export function CardFlush() {
  const open = signal(false)
  return (
    <Card size="sm" flush testID="card-flush" classList={{ 'bg-selected-tint': open() }}>
      <DisclosureRow testID="card-flush-row" expanded={open()} onPress={() => open.set(!open())}>
        <View class="flex-row items-center gap-1.5">
          <Icon name={open() ? 'chevron-down' : 'chevron-right'} size={12} color="muted-foreground" />
          <SeparatedText parts={['11-17 12:02', tx('呼入', 'Inbound', '着信', '呼入'), tx('已接通', 'Answered', '通話済み', '已接通')]} class={`flex-1 ${TEXT_SIZE.small} text-foreground`} />
        </View>
      </DisclosureRow>
      <If when={open()}>
        {/* 展开的内容与标题文字左对齐（行内边距 10 + 箭头 12 + 间距 6 = 28），与标题行隔 4，底边距同行的上内边距 10：上下对称 */}
        <Text class={`pl-7 pr-2.5 pt-1 pb-2.5 ${TEXT_SIZE.small} text-muted-foreground`}>{tx('通话 3 分 12 秒，客户咨询出金到账时间。', 'Call 3 min 12 s; asked when a withdrawal arrives.', '通話 3 分 12 秒、出金の着金時期について問い合わせ。', '通話 3 分 12 秒，客戶諮詢出金到帳時間。')}</Text>
      </If>
    </Card>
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
