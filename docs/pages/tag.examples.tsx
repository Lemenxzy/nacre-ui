import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Tag, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import { ChatBubble, chatTextClass } from 'nacre-ui/chat'
import { tx } from '../i18n'

export function TagUsage() {
  return (
    <View class="flex-row items-center gap-2">
      <Tag variant="dot" tone="success" label={tx('已解决', 'Resolved', '解決済み', '已解決')} />
      <Tag tone="warning" label={tx('重大', 'Major', '重大', '重大')} />
      <Tag variant="soft" tone="info" label={tx('系统通知', 'System notice', 'システム通知', '系統通知')} />
    </View>
  )
}

export function TagVariants() {
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="dot" tone="warning" label={tx('处理中', 'In progress', '対応中', '處理中')} />
        <Tag variant="text" tone="destructive" label={tx('重大', 'Major', '重大', '重大')} />
        <Tag variant="soft" tone="neutral" label={tx('未登录', 'Not logged in', '未ログイン', '未登錄')} />
        <Tag variant="soft" tone="destructive" label={tx('已超时', 'Timed out', 'タイムアウト', '已超時')} />
        <Tag variant="outline" label="+3" />
        <Tag variant="dashed" icon="plus" label={tx('添加标签', 'Add tag', 'タグを追加', '添加標籤')} />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="dot" tone="warning" size="md" label={tx('处理中', 'In progress', '対応中', '處理中')} />
        <Tag testID="demo-dot-uncolored" variant="dot" size="md" label={tx('未设置', 'Unspecified', '未設定', '未設定')} />
        <Tag testID="demo-dot-plain" variant="dot" tone="warning" size="md" label={tx('待授权', 'Awaiting authorization', '承認待ち', '待授權')} />
        <Tag variant="text" tone="destructive" size="md" label={tx('重大', 'Major', '重大', '重大')} />
        <Tag variant="soft" tone="neutral" size="md" label={tx('未登录', 'Not logged in', '未ログイン', '未登錄')} />
        <Tag variant="soft" tone="destructive" size="md" label={tx('已超时', 'Timed out', 'タイムアウト', '已超時')} />
      </View>
      <View class="flex-row items-start gap-3">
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
        <Tag variant="dot" tone="neutral" label={tx('未分配', 'Unassigned', '未割り当て', '未分配')} />
        <Tag variant="dot" tone="success" label={tx('已完成', 'Completed', '完了', '已完成')} />
        <Tag variant="dot" tone="warning" label={tx('处理中', 'In progress', '対応中', '處理中')} />
        <Tag variant="dot" tone="destructive" label={tx('已超时', 'Timed out', 'タイムアウト', '已超時')} />
        <Tag variant="dot" tone="info" label={tx('已转接', 'Transferred', '転送済み', '已轉接')} />
        <Tag variant="dot" tone="brand" label="AI" />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag tone="quiet" label={tx('常规', 'Regular', '通常', '常規')} />
        <Tag tone="warning" label={tx('重大', 'Major', '重大', '重大')} />
        <Tag tone="destructive" label={tx('严重', 'Severe', '深刻', '嚴重')} />
        <Tag tone="info" label={tx('咨询', 'Inquiry', '問い合わせ', '諮詢')} />
      </View>
      <View class="flex-row flex-wrap items-center gap-2">
        <Tag variant="soft" tone="success" label={tx('配置正常', 'Configured', '設定正常', '配置正常')} />
        <Tag variant="soft" tone="warning" icon="warning" label={tx('缺少回调地址', 'Missing callback URL', 'コールバック URL がありません', '缺少回調地址')} />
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
      <Tag testID="tag-press" tone="destructive" label={tx('AI 差错，未致歉', 'AI error, No apology', 'AI のミス、謝罪なし', 'AI 差錯，未致歉')} onPress={() => located.update((n) => n + 1)} />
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
  /** 删掉后焦点交给后面（没有就前面）最近一个可删标签的删除钮，键盘连删不丢焦点 */
  const remove = (word: string) => {
    const index = words().indexOf(word)
    const rest = words().filter((w) => w !== word)
    const removable = (w: string) => !picked().includes(w)
    const next = rest.slice(index).find(removable) ?? rest.slice(0, index).reverse().find(removable)
    removeButtons.delete(word)
    words.set(rest)
    if (next !== undefined) removeButtons.get(next)?.focus()
  }
  const add = () => {
    const word = tx('新标签', 'New tag', '新しいタグ', '新標籤')
    words.update((list) => (list.includes(word) ? list : [...list, word]))
  }
  return (
    <View class="w-90 max-w-full gap-2">
      <View class="flex-row flex-wrap items-center gap-1">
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
        <Tag testID="tag-add" variant="dashed" icon="plus" label={tx('添加标签', 'Add tag', 'タグを追加', '添加標籤')} onPress={add} />
      </View>
      <SeparatedText class={`${TEXT_SIZE.caption} text-muted-foreground`} parts={[`${tx('已选：', 'Selected: ', '選択済み：', '已選：')}${picked().join(tx('、', ', ', '、', '、')) || tx('无', 'None', 'なし', '無')}`, `${tx('共 ', '', '全 ', '共 ')}${words().length}${tx(' 个', ' total', ' 件', ' 個')}`]} />
    </View>
  )
}
