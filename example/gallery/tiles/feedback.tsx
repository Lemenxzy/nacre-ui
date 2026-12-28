import { Text, View } from 'nsh'
import { Alert, Avatar, Button, Card, EmptyState, Icon, ListBox, ListRow, Progress, SkeletonRows, StatusIcon, TEXT_SIZE } from 'nacre-ui'
import type { IconName } from 'nacre-ui'
import { tx } from '../../../docs/i18n'
import { customers, seed } from './cast'
import { TILE_HEIGHT } from './scene'
import type { TileScene } from './scene'

/** 出错留在原处、带重试；重试成功换成绿色 */
export const alert: TileScene = {
  steps: [1900, 1200, 1900], poster: 0,
  render: (step) => (
    <View class="w-76 gap-3">
      <Alert tone="warning">{tx('没找到客户档案，可以手动关联', 'No customer record. Link one by hand.', 'お客様情報が見つかりません', '沒找到客戶檔案，可以手動關聯')}</Alert>
      <If when={step() === 2} else={
        <Alert tone="destructive" title={tx('智能回答失败', 'AI reply failed', 'AI 回答に失敗', '智能回答失敗')} actions={<Button size="sm" variant="outline" loading={step() === 1}>{tx('重试', 'Retry', '再試行', '重試')}</Button>}>
          {tx('服务超时，可以再试一次', 'The service timed out', 'タイムアウトしました', '服務逾時，可以再試一次')}
        </Alert>
      }>
        <Alert tone="success" title={tx('回答已生成', 'Reply is ready', '回答を作成しました', '回答已生成')}>{tx('看过再发给客户', 'Check it before you send it', '確認してから送信してください', '看過再發給客戶')}</Alert>
      </If>
    </View>
  ),
}

/** 资料在路上时先占住行，到了原地换成内容，行不跳 */
export const skeleton: TileScene = {
  steps: [2300, 2000], poster: 0,
  render: (step) => {
    const rows = [[customers.grace(), seed.grace, tx('出金多久到账？', 'How long do payouts take?', '出金にかかる日数は？', '出金多久到賬？')], [customers.jason(), seed.jason, tx('保证金比例怎么算？', 'How is margin worked out?', '証拠金率の計算方法は？', '保證金比例怎麼算？')], [customers.suki(), seed.suki, tx('资料已经补交了', 'I’ve sent the documents', '書類を提出しました', '資料已經補交了')]] as const
    return (
      <Card variant="tile" flush class="w-76 h-44">
        <If when={step() === 1} else={<View class="px-1.5"><SkeletonRows variant="media" count={3} leadingSize={36} height={56} /></View>}>
          <ListBox>{rows.map(([name, id, text]) => <ListRow size="lg" title={name} subtitle={text} leading={<Avatar name={name} colorSeed={id} size={36} />} />)}</ListBox>
        </If>
      </Card>
    )
  },
}

/** 传两个附件，进度一段一段往前走，传完打勾 */
export const progress: TileScene = {
  steps: [1100, 900, 900, 900, 1800], poster: 2,
  render: (step) => {
    const files: [IconName, string, number[]][] = [
      ['image', tx('银行回单.jpg', 'Bank receipt.jpg', '銀行の控え.jpg', '銀行回單.jpg'), [18, 52, 86, 100, 100]],
      ['file', tx('住址证明.pdf', 'Proof of address.pdf', '住所証明.pdf', '住址證明.pdf'), [6, 24, 47, 78, 100]],
    ]
    return (
      <Card variant="tile" class="w-76 gap-4">
        {files.map(([icon, name, values]) => {
          const value = () => values[step()]!
          return (
            <View class="gap-2">
              <View class="flex-row items-center gap-2">
                <Icon name={icon} size={14} color="muted-foreground" />
                <Text class={`flex-1 ${TEXT_SIZE.body} text-foreground truncate`}>{name}</Text>
                <If when={value() === 100} else={<Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{`${value()}%`}</Text>}>
                  <StatusIcon tone="success" />
                </If>
              </View>
              <Progress size="md" value={value()} accessibilityLabel={name} />
            </View>
          )
        })}
      </Card>
    )
  },
}

/** 没有会话时说清楚接下来会怎样，来了就换成列表 */
export const emptyState: TileScene = {
  steps: [2600, 2000], poster: 0,
  render: (step) => (
    <Card variant="tile" flush class="w-76" height={TILE_HEIGHT - 32}>
      <If when={step() === 1} else={
        <View class="flex-1 justify-center">
          <EmptyState size="sm" icon="chat" title={tx('暂时没有会话', 'No chats right now', 'チャットはありません', '暫時沒有會話')} description={tx('有客户进来会出现在这里', 'New customers show up here', '新しいお客様はここに表示されます', '有客戶進來會出現在這裏')}
            action={<Button size="sm" variant="outline">{tx('看历史会话', 'See past chats', '履歴を見る', '看歷史會話')}</Button>} />
        </View>
      }>
        <ListBox>
          <ListRow size="lg" selected title={customers.owen()} subtitle={tx('登录不上了', 'I can’t sign in', 'ログインできません', '登入不上了')} leading={<Avatar name={customers.owen()} colorSeed={seed.owen} size={36} />} />
        </ListBox>
      </If>
    </Card>
  ),
}
