import { Text, View, signal } from 'nsh'
import { AiMark, Button, Chevron, Collapse, ContentSwap, Digits, Enter, FOCUS_OUTLINE, FLOAT_RING_CLASS, glassBarStyle, Icon, IconButton, IconSwap, ListRow, MOTION, PopLayer, Presence, Reveal, Segmented, Shimmer, ShimmerText, Swap, TEXT_SIZE, TOUCH, TRANSITION, presenceMotion } from 'nacre-ui'
import type { Leave } from 'nacre-ui'
import { tx } from '../i18n'

export function MotionEnter() {
  const round = signal(1)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-enter-replay" class="w-24" onPress={() => round.update((n) => n + 1)}>
        {tx('重播', 'Replay', 'もう一度', '重播')}
      </Button>
      {/* 换 key 重新挂载，Enter 就再播一次 */}
      <Each of={[round()]} key={(n) => n}>
        {(n) => (
          <Enter spec={MOTION.popIn} testID="demo-enter" class="px-4 py-2 rounded-lg bg-muted">
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{`${tx('进场', 'Entrance', '登場', '進場')} ${n()}`}</Text>
          </Enter>
        )}
      </Each>
    </View>
  )
}

/** Presence 的子组件：进退场交给 presenceMotion，播完退场才卸载；退到一半又打开，从退到的地方接着进 */
function NoticeCard(props: { leave: Leave }) {
  const motion = presenceMotion(props.leave, { enter: MOTION.popIn, exit: () => MOTION.popOut })
  return (
    <View class="px-4 py-2 rounded-lg bg-muted" style={motion.style}>
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('弹入，弹出', 'In and out', '出入り', '彈入，彈出')}</Text>
    </View>
  )
}

export function MotionPresence() {
  const shown = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-presence-toggle" class="w-24" onPress={() => shown.update((v) => !v)}>
        {shown() ? tx('收起', 'Hide', '隠す', '收起') : tx('出现', 'Show', '表示', '出現')}
      </Button>
      <View class="w-30 h-10 justify-center">
        <Presence when={shown()}>{(_, leave) => <NoticeCard leave={leave} />}</Presence>
      </View>
    </View>
  )
}

export function MotionPopLayer() {
  const open = signal(false)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      {/* 按钮两态等宽、浮层放进固定占位：开合时同一行不被挤动 */}
      <Button testID="demo-poplayer-toggle" class="w-24" pressed={open()} onPress={() => open.update((v) => !v)}>
        {open() ? tx('关掉', 'Close', '閉じる', '關掉') : tx('打开', 'Open', '開く', '打開')}
      </Button>
      <View class="w-30 h-10 justify-center">
        <Presence when={open()}>
          {(_, leave) => (
            <PopLayer leave={leave} testID="demo-poplayer" class="self-start px-4 py-2 rounded-lg bg-popover border border-border">
              <Text class={`${TEXT_SIZE.small} text-popover-foreground`}>{tx('3 条新消息', '3 new messages', '新着 3 件', '3 條新訊息')}</Text>
            </PopLayer>
          )}
        </Presence>
      </View>
    </View>
  )
}

/** 面板里的两级：点一行从右滑进，返回从左滑回。换下去的控件没了，焦点交给换上来的那个 */
export function MotionSwap() {
  const topic = signal<string | null>(null)
  const topics = () => [tx('接待设置', 'Reception', '受付設定', '接待設定'), tx('快捷回复', 'Quick replies', 'クイック返信', '快捷回覆')]
  let from: string | null = null
  const go = (next: string | null) => {
    from = next ?? topic()
    topic.set(next)
  }
  return (
    <View class="w-75 max-w-full h-27 overflow-hidden rounded-xl border border-border bg-card">
      <Swap value={topic()} motion={() => (topic() ? 'forward' : 'back')} testID="demo-swap-nav">
        <If
          when={topic()}
          else={
            <View class="p-2">
              <Each of={topics()} key={(title) => title}>
                {(title) => (
                  <ListRow
                    title={title()}
                    trailing={<Icon name="chevron-right" size={12} color="muted-foreground" />}
                    viewRef={(node) => { if (title() === from) node.focus() }}
                    onPress={() => go(title())}
                  />
                )}
              </Each>
            </View>
          }
        >
          {(title) => (
            <View class="p-2 gap-2">
              <View class="flex-row items-center gap-1">
                <IconButton icon="arrow-left" label={tx('返回', 'Back', '戻る', '返回')} testID="demo-swap-nav-back" viewRef={(node) => node.focus()} onPress={() => go(null)} />
                <Text testID="demo-swap-nav-title" class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{title()}</Text>
              </View>
              <Text class={`px-2 ${TEXT_SIZE.small} text-muted-foreground`}>{tx('这一级的内容', 'What this level holds', 'この階層の内容', '這一級的內容')}</Text>
            </View>
          )}
        </If>
      </Swap>
    </View>
  )
}

export function MotionIconSwap() {
  const saved = signal(false)
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-icon-swap-toggle" pressed={saved()} onPress={() => saved.update((v) => !v)}>
        {tx('收藏', 'Favorite')}
      </Button>
      <IconSwap testID="demo-icon-swap" name={saved() ? 'star-filled' : 'star'} size={16} color="foreground" />
    </View>
  )
}

export function MotionCollapse() {
  const open = signal(false)
  return (
    <View class="gap-2">
      <Collapse open={open()} header={
        <Button testID="demo-collapse-toggle" class="self-start" expanded={open()} onPress={() => open.update((v) => !v)}>
          {tx('发送规则', 'Delivery rules')}
        </Button>
      }>
        <Text class={`pt-2 ${TEXT_SIZE.small} text-muted-foreground`}>{tx('仅在工作日发送，每天一封。', 'One email per weekday.')}</Text>
      </Collapse>
      <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('发送时间 09:00', 'Send at 09:00')}</Text>
    </View>
  )
}

export function MotionDigits() {
  const page = signal(9)
  return (
    <View class="flex-row items-center gap-3">
      <Button testID="demo-digits-prev" disabled={page() === 1} onPress={() => page.update((n) => n - 1)}>{tx('上一页', 'Previous')}</Button>
      <View class="min-w-12 items-center">
        <Digits testID="demo-digits" value={`${page()} / 12`} textClass={`${TEXT_SIZE.body} text-foreground`} accessibilityLiveRegion="polite" />
      </View>
      <Button testID="demo-digits-next" disabled={page() === 12} onPress={() => page.update((n) => n + 1)}>{tx('下一页', 'Next')}</Button>
    </View>
  )
}

export function MotionChevron() {
  const expanded = signal(false)
  const more = signal(false)
  const row = `${TOUCH ? 'min-h-11' : 'min-h-7'} flex-row items-center gap-1.5 px-2 rounded-md hover:bg-hover-tint active:bg-selected-tint ${TRANSITION.color} ${FOCUS_OUTLINE}`
  return (
    <View class="w-65 max-w-full">
      {/* 只要一行标题加内容时直接用 Disclosure；这里是自己拼的行 */}
      <View
        testID="demo-chevron-toggle"
        role="button"
        focusable
        accessibilityState={{ expanded: expanded() }}
        onPress={() => expanded.update((v) => !v)}
        class={row}
      >
        <Chevron expanded={expanded()} />
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('质检结果', 'Quality check', '品質チェック', '質檢結果')}</Text>
      </View>
      <If when={expanded()}>
        <Text testID="demo-chevron-content" class={`pl-6.5 pt-1 ${TEXT_SIZE.small} text-muted-foreground`}>{tx('没有发现问题', 'No issues found', '問題はありません', '沒有發現問題')}</Text>
      </If>
      <View testID="demo-chevron-more" role="button" focusable accessibilityState={{ expanded: more() }} onPress={() => more.update((v) => !v)} class={row}>
        <Text class={`${TEXT_SIZE.body} text-foreground`}>{more() ? tx('收起', 'Show less') : tx('更多', 'Show more')}</Text>
        <Chevron rest="down" expanded={more()} />
      </View>
      <If when={more()}>
        <Text class={`px-2 pt-1 ${TEXT_SIZE.small} text-muted-foreground`}>{tx('已检查全部 12 条消息', 'All 12 messages checked')}</Text>
      </If>
    </View>
  )
}

const LEVELS = ['inbox', 'mine', 'done'] as const
type Level = (typeof LEVELS)[number]

export function MotionContentSwap() {
  const level = signal<Level>('inbox')
  const label = (l: Level) => (l === 'inbox' ? tx('待接入', 'Waiting', '待機中', '待接入') : l === 'mine' ? tx('我的会话', 'My chats', '自分のチャット', '我的會話') : tx('已结束', 'Ended', '終了', '已結束'))
  return (
    <View class="gap-3">
      <Segmented testID="demo-swap-level" value={level()} onChange={(v) => level.set(v)} accessibilityLabel={tx('分组', 'Group', 'グループ', '分組')} options={LEVELS.map((l) => ({ value: l, label: label(l) }))} />
      <ContentSwap value={level()} testID="demo-swap" class="w-65 max-w-full h-22 p-3 rounded-lg border border-border">
        {(shown) => (
          <View class="gap-1.5">
            <Text testID="demo-swap-title" class={`${TEXT_SIZE.body} font-medium text-foreground`}>{label(shown())}</Text>
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('换内容：旧的 80ms 淡出，新的 150ms 淡入，不位移', 'Swap: the old fades out in 80ms, the new fades in over 150ms, nothing moves', '入れ替え：旧は 80ms でフェードアウト、新は 150ms でフェードイン', '換內容：舊的 80ms 淡出，新的 150ms 淡入，不位移')}</Text>
          </View>
        )}
      </ContentSwap>
    </View>
  )
}

export function MotionContentSwapBlur() {
  const page = signal(0)
  const pages = () => [tx('客户资料', 'Profile', 'プロフィール', '客戶資料'), tx('历史会话', 'History', '履歴', '歷史會話'), tx('工单', 'Tickets', 'チケット', '工單')]
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-swap-blur-next" onPress={() => page.update((p) => (p + 1) % 3)}>
        {tx('下一页', 'Next', '次へ', '下一頁')}
      </Button>
      {/* 快速连点：A→B→C 只演到最新的一页，不排队 */}
      <Button testID="demo-swap-blur-burst" variant="outline" onPress={() => page.update((p) => (p + 2) % 3)}>
        {tx('连跳两页', 'Skip two', '2 ページ進む', '連跳兩頁')}
      </Button>
      <ContentSwap value={page()} effect="blur" testID="demo-swap-blur" class="w-50 max-w-full h-12 px-3 justify-center rounded-lg bg-muted">
        {(shown) => <Text testID="demo-swap-blur-title" class={`${TEXT_SIZE.body} text-foreground`}>{pages()[shown()]}</Text>}
      </ContentSwap>
    </View>
  )
}

/** 玻璃条已经在模糊它后面的东西，里面的内容只淡化：surface="glass" 时不理会 effect="blur" */
export function MotionContentSwapGlass() {
  const page = signal(0)
  const pages = () => [tx('通话中 02:18', 'On call 02:18', '通話中 02:18', '通話中 02:18'), tx('已静音', 'Muted', 'ミュート中', '已靜音'), tx('保持中', 'On hold', '保留中', '保持中')]
  return (
    <View class="gap-3">
      <Button testID="demo-swap-glass-next" class="self-start" onPress={() => page.update((p) => (p + 1) % 3)}>
        {tx('换一种状态', 'Change the status', '状態を切り替える', '換一種狀態')}
      </Button>
      <View class="w-75 max-w-full h-30 justify-end rounded-xl overflow-hidden">
        <View class="absolute inset-0 flex-row">
          <View class="flex-1 bg-chart-1" />
          <View class="flex-1 bg-chart-2" />
          <View class="flex-1 bg-chart-3" />
        </View>
        <View class={`m-3 h-12 px-4 justify-center rounded-xl ${FLOAT_RING_CLASS}`} style={glassBarStyle()}>
          <ContentSwap value={page()} effect="blur" surface="glass" testID="demo-swap-glass">
            {(shown) => <Text testID="demo-swap-glass-title" class={`${TEXT_SIZE.body} font-medium text-foreground tabular-nums`}>{pages()[shown()]}</Text>}
          </ContentSwap>
        </View>
      </View>
    </View>
  )
}

export function MotionShimmer() {
  const active = signal(true)
  return (
    <View class="gap-3 w-80">
      <Button testID="demo-shimmer-toggle" class="self-start" onPress={() => active.update((on) => !on)}>
        {active() ? tx('停止', 'Stop') : tx('开始', 'Start')}
      </Button>
      <Each of={[0, 1]} key={(i) => i}>
        {(i) => (
          <Shimmer loading={active()} index={i()} testID={`demo-shimmer-${i()}`}>
            <View class="h-8 px-3 justify-center rounded-md border border-border bg-background">
              <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('AI 生成中', 'AI is writing')}</Text>
            </View>
          </Shimmer>
        )}
      </Each>
    </View>
  )
}

export function MotionShimmerEdge() {
  const active = signal(true)
  const fields = () => [tx('问题分类', 'Category', '問題の分類', '問題分類'), tx('处理结果', 'Resolution', '対応結果', '處理結果')]
  return (
    <View class="gap-3 w-80">
      <Button testID="demo-shimmer-edge-toggle" class="self-start" onPress={() => active.update((on) => !on)}>
        {active() ? tx('停止', 'Stop') : tx('开始', 'Start')}
      </Button>
      <Each of={fields()} key={(label) => label}>
        {(label, i) => (
          <View class="gap-1.5">
            <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{label()}</Text>
            <Shimmer placement="edge" loading={active()} index={i()} testID={`demo-shimmer-edge-${i()}`}>
              <View class="h-8 px-3 justify-center rounded-md bg-muted">
                <Text class={`${TEXT_SIZE.body} text-foreground`}>{active() ? '' : tx('出金进度', 'Withdrawal progress', '出金状況', '出金進度')}</Text>
              </View>
            </Shimmer>
          </View>
        )}
      </Each>
    </View>
  )
}

export function MotionShimmerText() {
  const active = signal(true)
  const searching = signal(false)
  const label = () => (searching() ? tx('正在查知识库', 'Searching the knowledge base', 'ナレッジを検索しています', '正在查知識庫') : tx('正在思考', 'Thinking', '考えています', '正在思考'))
  return (
    <View class="gap-3 items-start">
      <View class="flex-row gap-2">
        <Button testID="demo-shimmer-text-toggle" onPress={() => active.update((on) => !on)}>
          {active() ? tx('停止', 'Stop') : tx('开始', 'Start')}
        </Button>
        <Button testID="demo-shimmer-text-change" variant="outline" onPress={() => searching.update((on) => !on)}>
          {tx('换一句', 'Change text', '文を変える', '換一句')}
        </Button>
      </View>
      <View class="flex-row items-center gap-2">
        <AiMark state={active() ? (searching() ? 'search' : 'think') : 'rest'} />
        <ShimmerText testID="demo-shimmer-text" text={label()} loading={active()} class={TEXT_SIZE.body} />
      </View>
    </View>
  )
}

export function MotionReveal() {
  const round = signal(0)
  const cards = () => [tx('会话量', 'Chats', '会話数', '會話量'), tx('平均等待', 'Avg wait', '平均待ち時間', '平均等待'), tx('满意度', 'Satisfaction', '満足度', '滿意度')]
  return (
    <View class="gap-3">
      <Button testID="reveal-replay" size="xs" class="self-start" onPress={() => round.set(round() + 1)}>
        {tx('再播一次', 'Play again', 'もう一度', '再播一次')}
      </Button>
      {/* 换 key 重新挂载才重播：Reveal 只在挂载时播一次 */}
      <Each of={[round()]} key={(r) => String(r)}>
        {() => (
          <View class="w-114 max-w-full flex-row flex-wrap gap-3">
            <Each of={cards()} key={(c) => c}>
              {(title, index) => (
                <Reveal testID={`reveal-card-${index()}`} index={index()} class="grow basis-32">
                  <View class="h-20 p-3 rounded-xl border border-border bg-card">
                    <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{title()}</Text>
                  </View>
                </Reveal>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  )
}
