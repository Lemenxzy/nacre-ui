import { Image, Text, View } from 'nsh'
import { Avatar, Button, Card, DescriptionItem, DescriptionList, Divider, Highlight, Icon, IconButton, InlineAction, Kbd, ListBox, ListRow, MediaButton, Pill, PresenceDot, SearchField, SeparatedText, StatCard, StatCardGroup, StatusIcon, TEXT_SIZE, Tag, Timeline } from 'nacre-ui'
import type { TimelineItem } from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'
import { tx } from '../../../docs/i18n'
import { agent, channelNames, customers, seed } from './cast'
import { pictures } from './pictures'
import { typed } from './scene'
import type { TileScene } from './scene'

const none = () => {}

/** 来电接起来：标题从来电变成通话中，计时开始走 */
export const callPanelHeader: TileScene = {
  steps: [2000, 1000, 1000, 1000, 1200], poster: 0,
  render: (step) => {
    const talking = () => step() > 0
    return (
      <View class="w-68 rounded-xl border border-border bg-popover overflow-hidden">
        <CallPanelHeader title={talking() ? tx('通话中', 'On a call', '通話中', '通話中') : tx('来电呼入', 'Incoming call', '着信', '來電呼入')} meta={talking() ? `00:0${step()}` : tx('香港热线', 'Hong Kong line', '香港ホットライン', '香港熱線')}
          icon={(glyph) => <Icon name={talking() ? 'phone' : 'phone-incoming'} size={glyph.size} color={glyph.color} />} />
        <View class="px-4 pt-3 pb-4 gap-4">
          <View class="flex-row items-center gap-3">
            <Avatar name={customers.owen()} colorSeed={seed.owen} size={40} />
            <View class="flex-1 min-w-0">
              <Text class={`${TEXT_SIZE.title} font-semibold text-popover-foreground truncate`}>{customers.owen()}</Text>
              <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>+852 5555 0123</Text>
            </View>
          </View>
          <View class="flex-row gap-2">
            <If when={talking()} else={<>
              <Button size="md" class="flex-1">{tx('拒接', 'Decline', '拒否', '拒接')}</Button>
              <Button size="md" class="flex-1" variant="primary" icon="phone">{tx('接听', 'Answer', '応答', '接聽')}</Button>
            </>}>
              <Button size="md" class="flex-1" icon="circle-pause">{tx('保持', 'Hold', '保留', '保持')}</Button>
              <Button size="md" class="flex-1" variant="primary" tone="destructive">{tx('挂断', 'Hang up', '切る', '掛斷')}</Button>
            </If>
          </View>
        </View>
      </View>
    )
  },
}

/** 一句话里的编号能直接点：点一下复制，图标变成勾 */
export const inlineAction: TileScene = {
  steps: [1900, 1800], poster: 0,
  render: (step) => (
    <Card variant="tile" size="sm" class="w-76">
      <View class="flex-row items-center gap-2">
        <StatusIcon tone="success" size={16} />
        <Text class={`${TEXT_SIZE.title} font-semibold text-foreground`}>{tx('工单已创建', 'Ticket created', 'チケットを作成しました', '工單已建立')}</Text>
      </View>
      <View class="flex-row items-center gap-1">
        <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{tx('编号', 'Number', '番号', '編號')}</Text>
        <InlineAction accessibilityLabel={tx('复制编号', 'Copy number', '番号をコピー', '複製編號')} class="flex-row items-center gap-1">
          <Text class={`${TEXT_SIZE.body} font-medium text-foreground tabular-nums`}>C20261228-07</Text>
          <Icon name={step() ? 'check' : 'copy'} size={12} color={step() ? 'success-text' : 'muted-foreground'} />
        </InlineAction>
        <If when={step() === 1}><Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('已复制', 'Copied', 'コピーしました', '已複製')}</Text></If>
      </View>
      <Text class={`${TEXT_SIZE.body} text-muted-foreground`}>{tx('出金组会在 2 小时内回复客户。', 'The payouts team replies within 2 hours.', '出金チームが 2 時間以内に返信します。', '出金組會在 2 小時內回覆客戶。')}</Text>
    </Card>
  ),
}

/** 客户发来的三张图，选中哪张哪张描边，下面写文件名 */
export const mediaButton: TileScene = {
  steps: [1500, 1500, 1500], poster: 0,
  render: (step) => {
    const files = pictures()
    return (
      <Card variant="tile" size="sm" class="w-76">
        <View class="flex-row gap-2">
          {files.map((file, i) => (
            <MediaButton accessibilityLabel={file.title} width={85} height={64} radius="md" selected={step() === i}>
              <Image src={file.src} class="w-full h-full" style={{ objectFit: 'cover' }} />
            </MediaButton>
          ))}
        </View>
        <View class="flex-row items-center gap-2 pt-1">
          <Icon name="image" size={14} color="muted-foreground" />
          <Text class={`flex-1 ${TEXT_SIZE.body} text-foreground truncate`}>{files[step()]!.title}</Text>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${step() + 1}/3`}</Text>
        </View>
      </Card>
    )
  },
}

/** 看大图：放大看清楚，再翻到最后一张 */
export const mediaViewer: TileScene = {
  steps: [1600, 1700, 1700], poster: 0,
  render: (step) => {
    const files = pictures()
    const at = () => step() === 2 ? 2 : 0
    const zoomed = () => step() === 1
    return (
      <View class="w-78 h-54 rounded-xl border border-border bg-background overflow-hidden">
        <View class="h-10 pl-3 pr-1.5 flex-row items-center gap-1">
          <Text class={`flex-1 min-w-0 truncate ${TEXT_SIZE.body} font-medium text-foreground`}>{files[at()]!.title}</Text>
          <Text class={`px-1 ${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${at() + 1}/3`}</Text>
          <View class="flex-row items-center">
            <IconButton size="sm" icon="minus" label={tx('缩小', 'Zoom out', '縮小', '縮小')} disabled={!zoomed()} tooltip={null} />
            <Button size="sm" variant="ghost" class="min-w-12 px-1 tabular-nums">{zoomed() ? '180%' : '100%'}</Button>
            <IconButton size="sm" icon="plus" label={tx('放大', 'Zoom in', '拡大', '放大')} tooltip={null} />
          </View>
          <Divider vertical length="md" />
          <IconButton size="sm" icon="close" label={tx('关闭', 'Close', '閉じる', '關閉')} tooltip={null} />
        </View>
        <View class="flex-1 items-center justify-center overflow-hidden">
          <Image src={files[at()]!.src} class="rounded-lg transition-transform duration-300" style={{ width: 174, height: 116, transform: [{ scale: zoomed() ? 1.8 : 1 }] }} />
          <If when={at() > 0}>
            <View class="absolute inset-y-0 left-3 justify-center"><IconButton variant="float" round icon="chevron-left" label={tx('上一张', 'Previous', '前の画像', '上一張')} tooltip={null} /></View>
          </If>
          <If when={at() < 2}>
            <View class="absolute inset-y-0 right-3 justify-center"><IconButton variant="float" round icon="chevron-right" label={tx('下一张', 'Next', '次の画像', '下一張')} tooltip={null} /></View>
          </If>
        </View>
        <View class="h-13 flex-row items-center justify-center gap-2">
          {files.map((file, i) => (
            <MediaButton accessibilityLabel={file.title} width={36} height={36} radius="md" selected={at() === i}>
              <Image src={file.src} class="w-full h-full" style={{ objectFit: 'cover' }} />
            </MediaButton>
          ))}
        </View>
      </View>
    )
  },
}

/** 给工单补一个标签，状态跟着往前走 */
export const tag: TileScene = {
  steps: [1500, 1500, 2000], poster: 1,
  render: (step) => (
    <Card variant="tile" size="sm" class="w-76">
      <View class="flex-row items-center gap-2">
        <Text class={`flex-1 truncate ${TEXT_SIZE.title} font-semibold text-foreground`}>{tx('出金三天未到账', 'Payout missing for 3 days', '出金が 3 日間未着', '出金三天未到賬')}</Text>
        <Tag variant="status" tone={step() === 2 ? 'success' : 'warning'} label={step() === 2 ? tx('已解决', 'Solved', '解決済み', '已解決') : tx('处理中', 'Open', '対応中', '處理中')} />
      </View>
      <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground`} parts={[customers.jason(), tx('今天 10:42', 'Today 10:42', '本日 10:42', '今天 10:42')]} />
      <View class="flex-row flex-wrap gap-1.5 pt-1">
        <Tag variant="soft" tone="destructive" label={tx('重大', 'Major', '重大', '重大')} />
        <Tag variant="soft" label={tx('出金', 'Payout', '出金', '出金')} />
        <If when={step() > 0}><Tag variant="soft" tone="info" label={tx('银行已确认', 'Bank confirmed', '銀行確認済み', '銀行已確認')} /></If>
        <Tag variant="dashed" icon="plus" label={tx('标签', 'Tag', 'タグ', '標籤')} />
      </View>
    </Card>
  ),
}

/** 谁在线一眼看到：有人去小休，有人刚上线 */
export const presence: TileScene = {
  steps: [1700, 1500, 1900], poster: 0, align: 'top',
  render: (step) => {
    const words = { online: tx('在线', 'Online', 'オンライン', '在線'), break: tx('小休', 'On break', '休憩中', '小休'), offline: tx('离线', 'Offline', 'オフライン', '離線') }
    type Kind = keyof typeof words
    const people: { name: string; id: string; kind: () => Kind }[] = [
      { name: agent(), id: seed.agent, kind: () => 'online' },
      { name: tx('陈智源', 'Chris Chan', '中村 大輝', '陳智源'), id: 'agent:chris', kind: () => step() >= 1 ? 'break' : 'online' },
      { name: tx('周可欣', 'Coco Chow', '小林 結菜', '周可欣'), id: 'agent:coco', kind: () => step() === 2 ? 'online' : 'offline' },
    ]
    return (
      <Card variant="tile" flush class="w-76">
        <View class="px-4 pt-3.5 pb-1"><Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{tx('今天当班', 'On duty today', '本日の担当', '今天當值')}</Text></View>
        <ListBox>
          {people.map((person) => (
            <ListRow title={person.name} leading={<Avatar name={person.name} colorSeed={person.id} size={32} badge={<PresenceDot variant="overlay" kind={person.kind()} accessibilityLabel={words[person.kind()]} />} />}
              trailingWidth={76} trailing={<Pill kind={person.kind()} label={words[person.kind()]} />} />
          ))}
        </ListBox>
      </Card>
    )
  },
}

/** 没有照片就用名字和固定的颜色，同一个人在哪里都是同一色 */
export const avatar: TileScene = {
  steps: [0], poster: 0,
  render: () => {
    const people = [[customers.grace(), seed.grace], [customers.jason(), seed.jason], [customers.suki(), seed.suki], [customers.owen(), seed.owen]] as const
    const online = tx('在线', 'Online', 'オンライン', '在線')
    return (
      <Card variant="tile" class="w-76 gap-4">
        <View class="flex-row items-center gap-3">
          <Avatar name={agent()} self size={48} badge={<PresenceDot variant="overlay" kind="online" accessibilityLabel={online} />} />
          <View class="flex-1 min-w-0">
            <Text class={`${TEXT_SIZE.title} font-semibold text-foreground truncate`}>{agent()}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('正在接待 4 位客户', 'Helping 4 customers', '4 名のお客様に対応中', '正在接待 4 位客戶')}</Text>
          </View>
        </View>
        <Divider />
        <View class="flex-row -mx-2">
          {people.map(([name, id]) => (
            <View class="flex-1 min-w-0 items-center gap-1.5">
              <Avatar name={name} colorSeed={id} size={40} />
              <Text class={`max-w-full ${TEXT_SIZE.caption} text-muted-foreground truncate`}>{name}</Text>
            </View>
          ))}
        </View>
      </Card>
    )
  },
}

/** 今天的两个数一直在变，环比跟着变 */
export const statCard: TileScene = {
  steps: [1700, 1500, 1800], poster: 0,
  render: (step) => {
    const versus = (text: string) => tx(`较昨日 ${text}`, `${text} today`, `前日比 ${text}`, `較昨日 ${text}`)
    return (
      <View class="w-78">
        <StatCardGroup variant="joined">
          <StatCard title={tx('接待量', 'Chats handled', '対応件数', '接待量')} value={['1,284', '1,291', '1,302'][step()]} delta={{ label: versus(['+5.0%', '+5.6%', '+6.5%'][step()]!), trend: 'up', tone: 'success' }} />
          <StatCard title={tx('平均响应', 'Average reply', '平均応答', '平均回應')} value={['38s', '37s', '35s'][step()]} delta={{ label: versus(['-4.2%', '-6.7%', '-11%'][step()]!), trend: 'down', tone: 'success' }} />
        </StatCardGroup>
      </View>
    )
  },
}

/** 客户资料一行一项，手机号默认遮住，点开才显示 */
export const descriptionList: TileScene = {
  steps: [1900, 2100], poster: 0,
  render: (step) => {
    const phone = () => step() ? '+852 5555 0123' : '+852 5*** **23'
    return (
      <Card variant="tile" class="w-76">
        <DescriptionList labelWidth={92}>
          <DescriptionItem label={tx('客户', 'Customer', 'お客様', '客戶')} value={customers.suki()} />
          <DescriptionItem label={tx('手机号', 'Phone', '電話番号', '手機號')}>
            <View class="flex-row items-center gap-1">
              <Text class={`${TEXT_SIZE.body} text-foreground tabular-nums`}>{phone()}</Text>
              <IconButton size="xs" icon={step() ? 'eye-off' : 'eye'} label={tx('显示', 'Show', '表示', '顯示')} tooltip={null} />
            </View>
          </DescriptionItem>
          <DescriptionItem label={tx('接入渠道', 'Channel', '受付経路', '接入渠道')} value={tx('网页', 'Web', 'ウェブ', '網頁')} />
          <DescriptionItem label={tx('开户时间', 'Opened', '口座開設日', '開戶時間')} value="2023-04-18" />
        </DescriptionList>
      </Card>
    )
  },
}

/** 工单经过：新的一步从最上面长出来 */
export const timeline: TileScene = {
  steps: [1400, 1500, 2200], poster: 2, align: 'top',
  render: (step) => {
    const day = tx('今天', 'Today', '本日', '今天')
    const history: TimelineItem[] = [
      { id: '4', time: `${day} 14:20`, marker: 'success', content: tx('银行确认入账，工单完结', 'Bank confirmed, ticket closed', '銀行が着金を確認、対応完了', '銀行確認入賬，工單完結') },
      { id: '3', time: `${day} 11:05`, marker: 'default', content: tx(`${agent()}联系了收款银行`, `${agent()} contacted the bank`, `${agent()} が銀行へ問い合わせ`, `${agent()}聯絡了收款銀行`) },
      { id: '2', time: `${day} 10:48`, marker: 'subtle', content: tx('转给出金组', 'Sent to the payouts team', '出金チームへ引き継ぎ', '轉給出金組') },
      { id: '1', time: `${day} 10:42`, marker: 'subtle', content: tx('客户提交工单', 'Customer opened a ticket', 'お客様がチケットを作成', '客戶提交工單') },
    ]
    return <Card variant="tile" class="w-76 h-60"><Timeline items={history.slice(2 - step())} /></Card>
  },
}

/** 边打字边在问题里找，命中的字加深 */
export const highlight: TileScene = {
  steps: [1500, 1500, 1900], poster: 2,
  render: (step) => {
    const questions = [tx('出金多久到账？', 'How long do withdrawals take?', '出金にかかる日数は？', '出金多久到賬？'), tx('出金没到账怎么办？', 'My withdrawal has not arrived', '出金が届きません', '出金沒到賬怎麼辦？'), tx('怎么换出金银行卡？', 'Change the withdrawal bank card', '出金先カードを変更したい', '怎麼換出金銀行卡？'), tx('入金要手续费吗？', 'Is there a deposit fee?', '入金に手数料はかかる？', '入金要手續費嗎？')]
    const keyword = () => typed(tx('出金', 'withdrawal', '出金', '出金'), step(), 2)
    return (
      <Card variant="tile" size="sm" class="w-76">
        <SearchField size="md" variant="filled" value={keyword()} onChange={none} placeholder={tx('搜索常见问题', 'Search the FAQ', 'よくある質問を検索', '搜尋常見問題')} />
        <View class="gap-2.5 px-1 pt-1.5 pb-0.5">
          {questions.map((text) => <Highlight class={`${TEXT_SIZE.body} text-muted-foreground`} text={text} keyword={keyword()} />)}
        </View>
      </Card>
    )
  },
}

/** 常用快捷键，没有动作 */
export const kbd: TileScene = {
  steps: [0], poster: 0,
  render: () => {
    const keys: [string, string[]][] = [
      [tx('搜索会话', 'Search chats', 'チャットを検索', '搜尋會話'), ['⌘', 'K']],
      [tx('插入快捷语', 'Insert a saved reply', '定型文を挿入', '插入快捷語'), ['⌘', '/']],
      [tx('下一个会话', 'Next chat', '次のチャット', '下一個會話'), ['⌘', ']']],
      [tx('发送并结束', 'Send and end chat', '送信して終了', '傳送並結束'), ['⌘', '⇧', '↩']],
    ]
    return (
      <Card variant="tile" class="w-72 gap-3">
        {keys.map(([label, caps]) => (
          <View class="flex-row items-center gap-1">
            <Text class={`flex-1 ${TEXT_SIZE.body} text-foreground`}>{label}</Text>
            {caps.map((cap) => <Kbd surface="raised">{cap}</Kbd>)}
          </View>
        ))}
      </Card>
    )
  },
}

/** 一行里几段信息用圆点隔开，少了一段圆点也跟着少 */
export const separatorDot: TileScene = {
  steps: [1900, 1900], poster: 0,
  render: (step) => {
    const rows: [string, () => (string | null)[]][] = [
      [tx('出金多久到账？', 'How long do withdrawals take?', '出金にかかる日数は？', '出金多久到賬？'), () => [customers.grace(), '10:42', step() ? null : channelNames()[0]!, tx('处理中', 'Open', '対応中', '處理中')]],
      [tx('保证金比例怎么算？', 'How is margin worked out?', '証拠金率の計算方法は？', '保證金比例怎麼算？'), () => [customers.jason(), '09:15', channelNames()[1]!, step() ? tx('已解决', 'Solved', '解決済み', '已解決') : null]],
    ]
    return (
      <Card variant="tile" class="w-76 gap-4">
        {rows.map(([title, parts]) => (
          <View class="gap-1">
            <Text class={`${TEXT_SIZE.title} font-semibold text-foreground truncate`}>{title}</Text>
            <SeparatedText class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`} parts={parts()} />
          </View>
        ))}
      </Card>
    )
  },
}
