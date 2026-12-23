import { Text, View, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Badge, Button, IconButton, ListRow, PageIntro, PaneHeader, PaneStack, SearchField, StatStrip, Swap, TEXT_SIZE, formatCount } from 'nacre-ui'
import { tx } from '../i18n'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ maxWidth: props.width ?? 380 }}>
      {props.children}
      <Text class="p-(--space-panel) text-body text-muted-foreground">{tx('面板内容', 'Panel content', 'パネルの内容', '面板內容')}</Text>
    </View>
  )
}

export function PaneHeaderUsage() {
  const n = signal(0)
  return (
    <Frame>
      <PaneHeader
        testID="demo-pane"
        title={tx('服务小记', 'Service notes', 'サービスメモ', '服務小記')}
        detail={<Badge count={3} />}
        actions={
          <Button testID="demo-pane-new" size="sm" variant="secondary" icon="plus" onPress={() => n.set(n() + 1)}>
            {tx('新建', 'New', '新規', '新建')}
          </Button>
        }
      />
      <If when={n() > 0}>
        <Text testID="demo-pane-count" class="px-(--space-panel) pt-2 text-small text-muted-foreground">{tx('已新建', 'Created', '作成済み', '已新建')} {n()}</Text>
      </If>
    </Frame>
  )
}

export function PaneHeaderPanel() {
  const open = signal(true)
  const view = signal<'recent' | 'history'>('recent')
  return (
    <If
      when={open()}
      else={
        <Button testID="demo-panel-reopen" size="sm" variant="secondary" onPress={() => open.set(true)}>
          {tx('重新打开', 'Reopen', '再度開く', '重新打開')}
        </Button>
      }
    >
      <Frame width={360}>
        <PaneHeader
          size="panel"
          testID="demo-panel"
          title={tx('下载中心', 'Downloads', 'ダウンロード', '下載中心')}
          back={view() === 'history' ? { label: tx('返回', 'Back', '戻る', '返回'), variant: 'icon', onPress: () => view.set('recent') } : undefined}
          actions={
            <If when={view() === 'recent'}>
              <Button testID="demo-panel-all" variant="ghost" size="xs" onPress={() => view.set('history')}>
                {tx('查看全部', 'View all', 'すべて表示', '查看全部')}
              </Button>
            </If>
          }
          close={{ label: tx('关闭', 'Close', '閉じる', '關閉'), onPress: () => open.set(false) }}
        />
      </Frame>
    </If>
  )
}

export function PaneHeaderBack() {
  const level = signal(2)
  // 前进 / 返回换层：整层（栏头 + 内容）用 Swap 按方向滑入，进下一级从右、返回从左，不瞬切（component-standard §7）
  let direction: 'forward' | 'back' = 'forward'
  const go = (to: number) => {
    direction = to > level() ? 'forward' : 'back'
    level.set(to)
  }
  return (
    <View class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ maxWidth: 420 }}>
      <Swap value={level()} motion={() => direction}>
        <PaneHeader
          size="panel"
          testID="demo-back"
          title={level() === 2 ? tx('客诉工单', 'Complaint ticket', '苦情チケット', '客訴工單') : tx('通话详情', 'Call details', '通話詳細', '通話詳情')}
          detail={level() === 2 ? 'CS-20261126-0042' : undefined}
          back={level() === 2 ? { label: tx('返回 通话详情', 'Back to Call details', '通話詳細に戻る', '返回 通話詳情'), onPress: () => go(1) } : undefined}
          actions={
            <If when={level() === 1}>
              <Button testID="demo-back-open" size="xs" variant="ghost" onPress={() => go(2)}>
                {tx('打开工单', 'Open ticket', 'チケットを開く', '打開工單')}
              </Button>
            </If>
          }
        />
        <Text class="p-(--space-panel) text-body text-muted-foreground">
          {level() === 2 ? tx('工单内容', 'Ticket content', 'チケットの内容', '工單內容') : tx('通话内容', 'Call content', '通話の内容', '通話內容')}
        </Text>
      </Swap>
    </View>
  )
}

export function PaneHeaderCustom() {
  const q = signal('')
  return (
    <Frame width={264}>
      <PaneHeader>
        <SearchField testID="demo-custom-search" class="flex-1" value={q()} onChange={(v) => q.set(v)} />
      </PaneHeader>
    </Frame>
  )
}

export function PageIntroUsage() {
  return (
    <View class="w-160 max-w-full p-6 rounded-xl bg-background">
      <PageIntro
        testID="intro-usage"
        title={tx('下午好，林嘉怡', 'Good afternoon, Lin', 'こんにちは、林さん', '午安，林嘉怡')}
        detail={[tx('11月5日周四', 'Thu, Nov 5', '11月5日(木)', '11月5日週四'), tx('VIP 客服组', 'VIP', 'VIP', 'VIP 客服組'), tx('港股组', 'HK stocks', '香港株', '港股組')]}
        aside={
          <View class="flex-row items-center gap-1.5">
            <View class="w-1.5 h-1.5 rounded-full bg-success" />
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('每 15 秒更新', 'Updates every 15s', '15 秒ごとに更新', '每 15 秒更新')}</Text>
          </View>
        }
      >
        <StatStrip
          variant="inline"
          testID="intro-usage-stats"
          items={[
            { label: tx('首次在线', 'First online', '初回オンライン', '首次在線'), value: '09:02' },
            { label: tx('工作时长', 'Working', '稼働時間', '工作時長'), value: '5h 12m' },
            { label: tx('小休', 'On break', '休憩', '小休'), value: '22m' },
          ]}
          trailing={<Button size="sm" variant="primary">{tx('回复等最久的', 'Reply to the longest wait', '最長待ちに返信', '回覆等最久的')}</Button>}
        />
      </PageIntro>
    </View>
  )
}

export function PaneStackUsage() {
  const items = [tx('系统维护通知', 'Maintenance notice', 'メンテナンスのお知らせ', '系統維護通知'), tx('节假日排班', 'Holiday rota', '祝日のシフト', '節假日排班')]
  const open = signal<string | null>(null)
  return (
    <View class="w-full rounded-lg border border-border bg-background overflow-hidden" style={{ maxWidth: 380, height: 220 }}>
      <PaneStack
        testID="demo-stack"
        class="flex-1"
        surfaceClass="bg-background"
        value={open()}
        base={
          <View class="flex-1">
            <PaneHeader size="panel" testID="demo-stack-list" title={tx('通知中心', 'Notifications', '通知センター', '通知中心')} />
            <View class="p-1">
              {items.map((label, i) => (
                <ListRow testID={`demo-stack-row-${i}`} onPress={() => open.set(label)} content={<Text class={`${TEXT_SIZE.body} text-foreground`}>{label}</Text>} />
              ))}
            </View>
          </View>
        }
      >
        {(label) => (
          <View testID="demo-stack-detail" class="flex-1">
            <PaneHeader size="panel" testID="demo-stack-detail" title={label()} back={{ label: tx('返回', 'Back', '戻る', '返回'), variant: 'icon', onPress: () => open.set(null) }} />
            <Text class={`p-(--space-panel) ${TEXT_SIZE.body} text-muted-foreground`}>{tx('详情正文', 'Detail body', '詳細の本文', '詳情正文')}</Text>
          </View>
        )}
      </PaneStack>
    </View>
  )
}

export function PaneHeaderTitleSelect() {
  const source = signal('online')
  const hotline = signal('hk')
  return (
    <View class="w-full gap-4 items-center">
    <Frame>
      <PaneHeader
        testID="demo-source"
        titleSelect={{
          testID: 'demo-source-title',
          accessibilityLabel: tx('留言来源', 'Message source', 'メッセージの種類', '留言來源'),
          value: source(),
          options: [
            { value: 'online', label: tx('在线留言', 'Online messages', 'オンラインメッセージ', '在線留言') },
            { value: 'call', label: tx('呼叫留言', 'Voicemails', '留守番電話', '呼叫留言') },
          ],
          onChange: (value) => source.set(value),
        }}
        detail={formatCount(source() === 'online' ? 1160 : 86)}
        actions={<IconButton icon="refresh" label={tx('刷新', 'Refresh', '更新', '重新整理')} />}
      />
    </Frame>
    {/* 浮层与抽屉的 panel 档：标题 16 号，按钮按最长的选项留宽，换成短的箭头和计数不挪 */}
    <Frame>
      <PaneHeader
        testID="demo-hotline"
        size="panel"
        titleSelect={{
          testID: 'demo-hotline-title',
          accessibilityLabel: tx('热线', 'Hotline', 'ホットライン', '熱線'),
          value: hotline(),
          options: [
            { value: 'hk', label: tx('香港热线', 'Hong Kong', '香港', '香港熱線') },
            { value: 'sg', label: tx('新加坡', 'Singapore', 'シンガポール', '新加坡') },
          ],
          onChange: (value) => hotline.set(value),
        }}
        detail={formatCount(hotline() === 'hk' ? 312 : 48)}
      />
    </Frame>
    </View>
  )
}
