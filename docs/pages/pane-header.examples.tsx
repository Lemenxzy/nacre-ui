import { Text, View, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Badge, Button, IconButton, ListRow, PageIntro, PaneHeader, PaneStack, SearchField, StatStrip, Swap, TEXT_SIZE, TitleSelect, formatCount } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

function Frame(props: { width?: number; children?: JSX.Element }) {
  return (
    // 宽度是上限：手机画廊只有 320 宽，按钮不能被挤出屏幕
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: props.width ?? 380 }}>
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
        <Text testID="demo-pane-count" class="px-(--space-panel) pt-2 text-small text-muted-foreground tabular-nums">{tx('已新建', 'Created', '作成済み', '已新建')} {n()}</Text>
      </If>
    </Frame>
  )
}

export function PaneHeaderPanel() {
  const open = signal(true)
  const view = signal<'recent' | 'history'>('recent')
  // 换上来的那颗接住键盘焦点：查看全部 ⇄ 返回，关闭 ⇄ 重新打开
  let all: ViewRef | undefined
  let back: ViewRef | undefined
  let close: ViewRef | undefined
  let reopen: ViewRef | undefined
  return (
    <If
      when={open()}
      else={
        <Button testID="demo-panel-reopen" size="sm" variant="secondary" viewRef={(node) => { reopen = node }} returnFocus={() => close} onPress={() => open.set(true)}>
          {tx('重新打开', 'Reopen', '再度開く', '重新打開')}
        </Button>
      }
    >
      <Frame width={360}>
        <PaneHeader
          size="panel"
          testID="demo-panel"
          title={tx('下载中心', 'Downloads', 'ダウンロード', '下載中心')}
          back={view() === 'history' ? { label: tx('返回', 'Back', '戻る', '返回'), variant: 'icon', viewRef: (node) => { back = node }, returnFocus: () => all, onPress: () => view.set('recent') } : undefined}
          actions={
            <If when={view() === 'recent'}>
              <Button testID="demo-panel-all" variant="ghost" size="sm" viewRef={(node) => { all = node }} returnFocus={() => back} onPress={() => view.set('history')}>
                {tx('查看全部', 'View all', 'すべて表示', '查看全部')}
              </Button>
            </If>
          }
          close={{ label: tx('关闭', 'Close', '閉じる', '關閉'), viewRef: (node) => { close = node }, returnFocus: () => reopen, onPress: () => open.set(false) }}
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
  // 换上来的那颗接住键盘焦点：打开工单 ⇄ 返回
  let open: ViewRef | undefined
  let back: ViewRef | undefined
  return (
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: 420 }}>
      <Swap value={level()} motion={() => direction}>
        <PaneHeader
          size="panel"
          testID="demo-back"
          title={level() === 2 ? tx('客诉工单', 'Complaint ticket', '苦情チケット', '客訴工單') : tx('通话详情', 'Call details', '通話詳細', '通話詳情')}
          detail={level() === 2 ? 'CS-20261126-0042' : undefined}
          back={level() === 2 ? { label: tx('返回 通话详情', 'Back to Call details', '通話詳細に戻る', '返回 通話詳情'), viewRef: (node) => { back = node }, returnFocus: () => open, onPress: () => go(1) } : undefined}
          actions={
            <If when={level() === 1}>
              <Button testID="demo-back-open" size="sm" variant="ghost" viewRef={(node) => { open = node }} returnFocus={() => back} onPress={() => go(2)}>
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
    <View class="max-w-full rounded-xl border border-border bg-background overflow-hidden" style={{ width: 380, height: 220 }}>
      <PaneStack
        testID="demo-stack"
        class="flex-1"
        surfaceClass="bg-background"
        value={open()}
        base={
          <View class="flex-1">
            <PaneHeader size="panel" testID="demo-stack-list" title={tx('通知中心', 'Notifications', '通知センター', '通知中心')} />
            {/* 行自己左右各留 8：外面再留 8，行里的字和栏头标题在同一条竖线上 */}
            <View class="p-2">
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
    <View class="max-w-full gap-4 items-center">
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

export function PaneHeaderTable() {
  const noop = () => {}
  const title = () => tx('服务小记', 'Service notes', 'サービスメモ', '服務小記')
  const long = () => tx('机构客户联合服务中心的夜班交接记录', 'Night shift handover for institutional clients', '法人のお客様向け共同サポートの夜勤引き継ぎ', '機構客戶聯合服務中心的夜班交接記錄')
  const back = () => tx('返回 通话详情', 'Back to Call details', '通話詳細に戻る', '返回 通話詳情')
  const close = () => ({ label: tx('关闭', 'Close', '閉じる', '關閉'), onPress: noop })
  const box = (header: JSX.Element, width = 220) => <View class="rounded-xl border border-border bg-background overflow-hidden" style={{ width }}>{header}<View class="h-5" /></View>
  const refresh = () => <IconButton icon="refresh" label={tx('刷新', 'Refresh', '更新', '重新整理')} />
  const sources = (text: string) => [{ value: 'a', label: text }, { value: 'b', label: tx('呼叫留言', 'Voicemails', '留守番電話', '呼叫留言') }]
  const source = (size: 'pane' | 'panel', text: string, disabled = false) => (
    <PaneHeader size={size} titleSelect={{ accessibilityLabel: tx('留言来源', 'Message source', 'メッセージの種類', '留言來源'), value: 'a', options: sources(text), onChange: noop, disabled }} detail={formatCount(24)} />
  )
  const alone = (text: string, disabled = false) => (
    <TitleSelect accessibilityLabel={tx('留言来源', 'Message source', 'メッセージの種類', '留言來源')} value="a" options={sources(text)} onChange={noop} disabled={disabled} />
  )
  // 推入后的样子：上层盖住整块，底层还在
  const stack = (label: string, page: string | null, width = 220) => (
    <View class="rounded-xl border border-border bg-background overflow-hidden" style={{ width, height: 96 }}>
      <PaneStack class="flex-1" surfaceClass="bg-background" value={page} base={<PaneHeader size="panel" title={label} />}>
        {(text) => <PaneHeader size="panel" title={text()} back={{ label: tx('返回', 'Back', '戻る', '返回'), variant: 'icon', onPress: noop }} />}
      </PaneStack>
    </View>
  )
  const row = (size: 'pane' | 'panel') => ({
    label: size,
    cells: [
      () => box(<PaneHeader size={size} title={title()} detail={3} close={close()} />),
      () => box(<PaneHeader size={size} title={title()} back={{ label: back(), onPress: noop }} close={close()} />),
      () => box(<PaneHeader size={size} title={long()} detail="CS-20261126-0042" back={{ label: back(), variant: 'icon', onPress: noop }} actions={refresh()} close={close()} />),
      () => box(<PaneHeader testID={`narrow-${size}`} size={size} title={long()} back={{ label: back(), onPress: noop }} close={close()} />, 160),
    ],
  })
  const online = () => tx('在线留言', 'Online', 'オンライン', '在線留言')
  const longSource = () => tx('机构客户的在线留言', 'Institutional messages', '法人のお客様の伝言', '機構客戶的在線留言')
  return (
    <View class="gap-6">
      <StateGrid
        testID="pane-header-table"
        labelWidth={72}
        cellWidth={220}
        columns={[tx('平常', 'Rest', '通常', '平常'), tx('能返回', 'With back', '戻れる', '能返回'), tx('很长', 'Long', '長い', '很長'), tx('很窄', 'Narrow', '狭い', '很窄')]}
        rows={[
          row('pane'),
          row('panel'),
          {
            label: 'PaneStack',
            cells: [
              () => stack(tx('通知中心', 'Notifications', '通知センター', '通知中心'), null),
              () => stack(tx('通知中心', 'Notifications', '通知センター', '通知中心'), tx('系统维护通知', 'Maintenance', 'メンテナンス', '系統維護通知')),
              () => stack(title(), long()),
              () => stack(title(), long(), 160),
            ],
          },
        ]}
      />
      <StateGrid
        testID="title-select-table"
        labelWidth={72}
        cellWidth={220}
        columns={[tx('平常', 'Rest', '通常', '平常'), tx('禁用', 'Disabled', '無効', '停用'), tx('很长', 'Long', '長い', '很長')]}
        rows={[
          ...(['pane', 'panel'] as const).map((size) => ({
            label: `select ${size}`,
            cells: [() => box(source(size, online())), () => box(source(size, online(), true)), () => box(source(size, longSource()))],
          })),
          // 不在栏头里，单独放在筛选条最左：文字的左缘就是它所在那一列的左缘
          { label: 'TitleSelect', cells: [() => alone(online()), () => alone(online(), true), () => alone(longSource())] },
        ]}
      />
    </View>
  )
}
