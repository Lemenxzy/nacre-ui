import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Tag, TEXT_SIZE, SeparatedText, ToneDot } from 'nacre-ui'
import type { TagProps } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function TagUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <Tag variant="status" tone="success" label={tx('已解决', 'Resolved', '解決済み', '已解決')} />
      <Tag variant="level" tone="warning" label={tx('重大', 'Major', '重大', '重大')} />
      <Tag variant="category" label={tx('入金', 'Deposits', '入金', '入金')} />
    </View>
  )
}

export function TagVariants() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="status" tone="warning" label={tx('处理中', 'In progress', '対応中', '處理中')} />
        <Tag variant="level" tone="destructive" label={tx('重大', 'Major', '重大', '重大')} />
        <Tag variant="category" label={tx('入金', 'Deposits', '入金', '入金')} />
        <Tag variant="soft" tone="destructive" label={tx('已超时', 'Timed out', 'タイムアウト', '已超時')} />
        <Tag variant="outline" label="+3" />
        <Tag variant="dashed" icon="plus" label={tx('添加标签', 'Add tag', 'タグを追加', '添加標籤')} />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="status" tone="warning" size="md" label={tx('处理中', 'In progress', '対応中', '處理中')} />
        <Tag testID="demo-status-neutral" variant="status" size="md" label={tx('未设置', 'Unspecified', '未設定', '未設定')} />
        <Tag testID="demo-status" variant="status" tone="warning" size="md" label={tx('待授权', 'Awaiting authorization', '承認待ち', '待授權')} />
        <Tag testID="demo-level" variant="level" tone="destructive" size="md" label={tx('重大', 'Major', '重大', '重大')} />
        <Tag testID="demo-category" variant="category" size="md" label={tx('入金', 'Deposits', '入金', '入金')} />
        <Tag variant="soft" tone="destructive" size="md" label={tx('已超时', 'Timed out', 'タイムアウト', '已超時')} />
      </View>
      <View class="flex-row flex-wrap items-start gap-3">
        <ChatBubble side="incoming" first last variant="attachment" time="10:42">
          <View class="w-50 gap-2">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('incoming')}`}>{tx('服务很及时', 'Quick service', '対応が早かった', '服務很及時')}</Text>
            <View class="flex-row flex-wrap gap-1.5">
              <Tag testID="demo-surface-a" variant="surface" label={tx('回复快', 'Fast reply', '返信が早い', '回覆快')} />
              <Tag variant="surface" label={tx('态度好', 'Friendly', '丁寧', '態度好')} />
            </View>
          </View>
        </ChatBubble>
        <ChatBubble side="outgoing" first last variant="attachment" time="10:43">
          <View class="w-50 gap-2">
            <Text class={`${TEXT_SIZE.body} ${chatTextClass('outgoing')}`}>{tx('已为您处理', 'Handled for you', '対応しました', '已為您處理')}</Text>
            <View class="flex-row flex-wrap gap-1.5">
              <Tag variant="surface" label={tx('已解决', 'Resolved', '解決済み', '已解決')} />
            </View>
          </View>
        </ChatBubble>
      </View>
    </View>
  )
}

export function TagTones() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="status" tone="neutral" label={tx('未分配', 'Unassigned', '未割り当て', '未分配')} />
        <Tag variant="status" tone="success" label={tx('已完成', 'Completed', '完了', '已完成')} />
        <Tag variant="status" tone="warning" label={tx('处理中', 'In progress', '対応中', '處理中')} />
        <Tag variant="status" tone="destructive" label={tx('已超时', 'Timed out', 'タイムアウト', '已超時')} />
        <Tag variant="status" tone="info" label={tx('已转接', 'Transferred', '転送済み', '已轉接')} />
        <Tag variant="status" tone="brand" label="AI" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="level" tone="quiet" label={tx('常规', 'Regular', '通常', '常規')} />
        <Tag variant="level" tone="warning" label={tx('重大', 'Major', '重大', '重大')} />
        <Tag variant="level" tone="destructive" label={tx('严重', 'Severe', '深刻', '嚴重')} />
        <Tag variant="level" tone="info" label={tx('咨询', 'Inquiry', '問い合わせ', '諮詢')} />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="soft" tone="success" label={tx('配置正常', 'Configured', '設定正常', '配置正常')} />
        <Tag variant="soft" tone="warning" icon="warning-filled" label={tx('缺少回调地址', 'Missing callback URL', 'コールバック URL がありません', '缺少回調地址')} />
        <Tag variant="soft" tone="info" label={tx('系统通知', 'System notice', 'システム通知', '系統通知')} />
        <Tag variant="soft" tone="brand" label={tx('AI 建议', 'AI suggestion', 'AI の提案', 'AI 建議')} />
      </View>
    </View>
  )
}

export function TagPressable() {
  const located = signal(0)
  const more = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <Tag variant="level" testID="tag-press" tone="destructive" label={tx('AI 差错，未致歉', 'AI error, No apology', 'AI のミス、謝罪なし', 'AI 差錯，未致歉')} onPress={() => located.update((n) => n + 1)} />
      <Tag variant="soft" tone="warning" label={tx('实时命中 2', 'Live hits 2', 'リアルタイム検出 2', '實時命中 2')} onPress={() => located.update((n) => n + 1)} />
      <Tag testID="tag-more" variant="outline" label={more() ? tx('收起', 'Show less', '折りたたむ', '收起') : '+3'} expanded={more()} onPress={() => more.update((v) => !v)} />
      <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{`${tx('已定位 ', 'Located ', '位置特定 ', '已定位 ')}${located()}${tx(' 次', ' times', ' 回', ' 次')}`}</Text>
    </View>
  )
}

export function TagSelectable() {
  const words = signal([tx('需回电', 'Call back', '折り返し要', '需回電'), tx('已转二线', 'Escalated to tier 2', '二次対応へ転送済み', '已轉二線'), tx('资料待补', 'Docs pending', '書類不足', '資料待補'), 'VIP', tx('投诉倾向', 'Complaint risk', '苦情の可能性', '投訴傾向')])
  const picked = signal([tx('需回电', 'Call back', '折り返し要', '需回電')])
  const toggle = (word: string) => picked.update((list) => (list.includes(word) ? list.filter((w) => w !== word) : [...list, word]))
  const removeButtons = new Map<string, ViewRef>()
  let addTag: ViewRef | undefined
  /** 删掉后焦点交给后面（没有就前面）最近一个可删标签的删除钮，都没有给「添加标签」，键盘连删不丢焦点 */
  const remove = (word: string) => {
    const index = words().indexOf(word)
    const rest = words().filter((w) => w !== word)
    const removable = (w: string) => !picked().includes(w)
    const next = rest.slice(index).find(removable) ?? rest.slice(0, index).reverse().find(removable)
    removeButtons.delete(word)
    words.set(rest)
    const target = (next !== undefined && removeButtons.get(next)) || addTag
    target?.focus()
  }
  const add = () => {
    const word = tx('新标签', 'New tag', '新しいタグ', '新標籤')
    words.update((list) => (list.includes(word) ? list : [...list, word]))
  }
  return (
    <View class="w-90 max-w-full gap-2">
      <View class="flex-row flex-wrap items-center gap-x-1 gap-y-2">
        <Each of={words()} key={(word) => word}>
          {(word) => (
            <Tag
              testID={`tag-pick-${word()}`}
              label={word()}
              selected={picked().includes(word())}
              onPress={() => toggle(word())}
              onRemove={picked().includes(word()) ? undefined : () => remove(word())}
              removeRef={(node) => removeButtons.set(word(), node)}
            />
          )}
        </Each>
        <Tag testID="tag-add" variant="dashed" icon="plus" label={tx('添加标签', 'Add tag', 'タグを追加', '添加標籤')} onPress={add} viewRef={(node) => { addTag = node }} />
      </View>
      <SeparatedText class={`${TEXT_SIZE.caption} text-muted-foreground`} parts={[`${tx('已选：', 'Selected: ', '選択済み：', '已選：')}${picked().join(tx('、', ', ', '、', '、')) || tx('无', 'None', 'なし', '無')}`, `${tx('共 ', '', '全 ', '共 ')}${words().length}${tx(' 个', ' total', ' 件', ' 個')}`]} />
    </View>
  )
}

/** 自己排的一行里只要那个圆点：文字和数字放在它旁边 */
export function TagToneDots() {
  const rows = () => [
    { tone: 'success' as const, label: tx('在线', 'Online', 'オンライン', '在線'), count: 8 },
    { tone: 'warning' as const, label: tx('小休', 'On break', '休憩中', '小休'), count: 2 },
    { tone: 'neutral' as const, label: tx('离线', 'Offline', 'オフライン', '離線'), count: 5 },
  ]
  return (
    <View class="flex-row items-center gap-4">
      <Each of={rows()} key={(row) => row.tone}>
        {(row) => (
          <View class="flex-row items-center gap-1.5">
            <ToneDot tone={row().tone} />
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{row().label}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{String(row().count)}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}

export function TagTable() {
  const looks: { name: string; props: Partial<TagProps> }[] = [
    { name: 'status', props: { variant: 'status', tone: 'warning' } },
    { name: 'level', props: { variant: 'level', tone: 'destructive' } },
    { name: 'category', props: { variant: 'category' } },
    { name: 'text', props: { variant: 'text', tone: 'destructive' } },
    { name: 'soft neutral', props: { variant: 'soft' } },
    { name: 'soft warning', props: { variant: 'soft', tone: 'warning' } },
    { name: 'outline', props: { variant: 'outline' } },
    { name: 'dashed', props: { variant: 'dashed' } },
    { name: 'surface', props: { variant: 'surface' } },
  ]
  const label = () => tx('需回电', 'Call back', '折り返し要', '需回電')
  const long = () => tx('客户要求主管回电', 'Asked for a manager to call back', '責任者の折り返しを希望', '客戶要求主管回電')
  const cell = (look: Partial<TagProps>, more: Partial<TagProps>) => () => (
    <View classList={{ 'w-24': more.truncate === true, 'bg-bubble-other p-1 -m-1 rounded-lg': look.variant === 'surface' }}>
      <Tag label={label()} {...look} {...more} />
    </View>
  )
  return (
    <StateGrid
      labelWidth={88}
      cellWidth={108}
      columns={['sm', 'md', tx('能点', 'Pressable', '押せる', '能點'), tx('可删', 'Removable', '削除可', '可刪'), tx('可选，已选', 'Selected', '選択済み', '可選，已選'), tx('可选，没选', 'Not selected', '未選択', '可選，未選'), tx('很长', 'Long', '長い', '很長')]}
      rows={looks.map((look) => ({
        label: look.name,
        cells: [
          cell(look.props, {}),
          cell(look.props, { size: 'md' }),
          cell(look.props, { onPress: () => {} }),
          cell(look.props, { onRemove: () => {} }),
          cell(look.props, { onPress: () => {}, selected: true }),
          cell(look.props, { onPress: () => {}, selected: false, onRemove: () => {} }),
          cell(look.props, { truncate: true, label: long() }),
        ],
      }))}
    />
  )
}
