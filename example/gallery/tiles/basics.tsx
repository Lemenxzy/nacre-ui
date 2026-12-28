import { Text, View } from 'nsh'
import { AiMark, Card, ContentSwap, Icon, IconBadge, ShimmerText, TEXT_SIZE } from 'nacre-ui'
import type { AiMarkProps, IconName } from 'nacre-ui'
import { tx } from '../../../docs/i18n'
import type { TileScene } from './scene'

/** 图标只管认得出来，没有动作：工作台里的八个入口 */
export const icon: TileScene = {
  steps: [0], poster: 0,
  render: () => {
    const entries: [IconName, string][] = [
      ['chat', tx('会话', 'Chats', 'チャット', '會話')], ['phone', tx('电话', 'Calls', '電話', '電話')], ['clipboard-list', tx('工单', 'Tickets', 'チケット', '工單')], ['user', tx('客户', 'People', 'お客様', '客戶')],
      ['trending-up', tx('报表', 'Reports', 'レポート', '報表')], ['headset', tx('排班', 'Shifts', 'シフト', '排班')], ['bell', tx('通知', 'Alerts', '通知', '通知')], ['sliders-horizontal', tx('设置', 'Settings', '設定', '設定')],
    ]
    return (
      <Card variant="tile" class="w-76 gap-4">
        {[entries.slice(0, 4), entries.slice(4)].map((row, r) => (
          <View class="flex-row">
            {row.map(([name, label], i) => (
              <View class="flex-1 items-center gap-1.5">
                <View class="w-9 h-9 items-center justify-center rounded-lg bg-secondary"><Icon name={name} size={18} color={r + i === 0 ? 'brand' : 'foreground'} /></View>
                <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{label}</Text>
              </View>
            ))}
          </View>
        ))}
      </Card>
    )
  },
}

/** AI 从接到问题到答完：静止、思考、查资料、写回答、完成 */
export const aiMark: TileScene = {
  steps: [1300, 2400, 2400, 2400, 1700], poster: 0,
  render: (step) => {
    const stages: { state: NonNullable<AiMarkProps['state']>; label: string }[] = [
      { state: 'rest', label: tx('随时可以问我', 'Ask me anything', 'いつでもどうぞ', '隨時可以問我') },
      { state: 'think', label: tx('正在思考', 'Thinking', '考えています', '正在思考') },
      { state: 'search', label: tx('正在查知识库', 'Searching the help center', 'ナレッジを検索中', '正在查知識庫') },
      { state: 'write', label: tx('正在写回答', 'Writing a reply', '回答を作成中', '正在寫回答') },
      { state: 'done', label: tx('回答好了', 'Reply is ready', '回答ができました', '回答好了') },
    ]
    return (
      <View class="items-center gap-4">
        <AiMark size={72} state={stages[step()]!.state} />
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{stages[step()]!.label}</Text>
      </View>
    )
  },
}

/** 等结果时文字上走一道光，结果来了原地换掉，高度跟着过渡 */
export const motion: TileScene = {
  steps: [2600, 2800], poster: 1,
  render: (step) => {
    const points = [tx('客户想换出金银行卡', 'Wants a new card for payouts', '出金先カードの変更希望', '客戶想換出金銀行卡'), tx('身份已核实', 'Identity checked', '本人確認済み', '身份已核實'), tx('今天内回电确认', 'Call back today', '本日中に折り返し', '今天內回電確認')]
    return (
      <Card variant="tile" class="w-72 gap-3">
        <View class="flex-row items-center gap-2.5">
          <IconBadge icon="ai" />
          <Text class={`${TEXT_SIZE.title} font-semibold text-foreground`}>{tx('会话小记', 'Chat summary', '対応メモ', '會話小記')}</Text>
        </View>
        <ContentSwap value={step()}>
          {(shown) => shown() === 0
            ? <View class="h-18 justify-center"><ShimmerText loading class={TEXT_SIZE.body} text={tx('正在整理这次会话…', 'Summing up this chat…', '会話を要約しています…', '正在整理這次會話…')} /></View>
            : <View class="h-18 gap-2 justify-center">{points.map((text) => (
              <View class="flex-row items-center gap-2"><View class="w-3.5 items-center"><View class="w-1 h-1 rounded-full bg-muted-foreground" /></View><Text class={`flex-1 ${TEXT_SIZE.body} text-foreground truncate`}>{text}</Text></View>
            ))}</View>}
        </ContentSwap>
      </Card>
    )
  },
}
