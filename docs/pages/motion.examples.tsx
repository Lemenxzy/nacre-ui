import { Text, View, createMotion, effect, signal } from 'nsh'
import { AiMark, Button, Chevron, ContentSwap, Enter, FOCUS_RING, MOTION, PopLayer, Presence, Reveal, Segmented, Shimmer, ShimmerText, Swap, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { Leave } from 'nacre-ui'
import { tx } from '../i18n'

export function MotionEnter() {
  const round = signal(1)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button testID="demo-enter-replay" class="w-24" onPress={() => round.update((n) => n + 1)}>
        重播
      </Button>
      {/* 换 key 重新挂载，Enter 就再播一次 */}
      <Each of={[round()]} key={(n) => n}>
        {(n) => (
          <Enter spec={MOTION.popIn} testID="demo-enter" class="px-4 py-2 rounded-lg bg-plane">
            <Text class={`${TEXT_SIZE.small} text-foreground`}>{`进场 ${n()}`}</Text>
          </Enter>
        )}
      </Each>
    </View>
  )
}

/** Presence 的子组件：leaving 变真时播退场，播完调 done 才真正卸载 */
function NoticeCard(props: { leave: Leave }) {
  const motion = createMotion({ enter: MOTION.popIn })
  effect(() => {
    if (!props.leave.leaving()) return
    motion.play(MOTION.popOut).then(props.leave.done, props.leave.done)
  })
  return (
    <View class="px-4 py-2 rounded-lg bg-plane" style={motion.style}>
      <Text class={`${TEXT_SIZE.small} text-foreground`}>弹入 / 弹出</Text>
    </View>
  )
}

export function MotionPresence() {
  const shown = signal(true)
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Button class="w-24" onPress={() => shown.update((v) => !v)}>
        {shown() ? '收起' : '出现'}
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
        {open() ? '关掉浮层' : '打开浮层'}
      </Button>
      <View class="w-30 h-10 justify-center">
        <Presence when={open()}>
          {(_, leave) => (
            <PopLayer leave={leave} testID="demo-poplayer" class="self-start px-4 py-2 rounded-lg bg-popover border border-border">
              <Text class={`${TEXT_SIZE.small} text-popover-foreground`}>3 条新消息</Text>
            </PopLayer>
          )}
        </Presence>
      </View>
    </View>
  )
}

export function MotionSwap() {
  const tab = signal<'a' | 'b'>('a')
  return (
    <View class="flex-row flex-wrap items-center gap-3">
      <Segmented
        value={tab()}
        onChange={(v) => tab.set(v)}
        accessibilityLabel="内容"
        options={[
          { value: 'a', label: '第一页' },
          { value: 'b', label: '第二页' },
        ]}
      />
      <Swap value={tab()} class="w-50 max-w-full">
        <Text class={`${TEXT_SIZE.small} text-foreground`}>{tab() === 'a' ? '第一页的内容' : '第二页的内容'}</Text>
      </Swap>
    </View>
  )
}

export function MotionChevron() {
  const open = signal(false)
  return (
    <View
      testID="demo-chevron-toggle"
      role="button"
      focusable
      accessibilityLabel="质检结果"
      accessibilityState={{ expanded: open() }}
      onPress={() => open.update((v) => !v)}
      class={`${TOUCH ? 'min-h-11' : ''} flex-row items-center gap-1.5 rounded-sm ${FOCUS_RING}`}
    >
      <Chevron open={open()} />
      <Text class={`${TEXT_SIZE.small} text-foreground`}>{open() ? '已展开' : '已收起'}</Text>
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

export function MotionShimmer() {
  const active = signal(true)
  return (
    <View class="gap-3 w-80">
      <Button testID="demo-shimmer-toggle" class="self-start" onPress={() => active.update((on) => !on)}>
        {active() ? tx('停止', 'Stop') : tx('开始', 'Start')}
      </Button>
      <Each of={[0, 1]} key={(i) => i}>
        {(i) => (
          <Shimmer active={active()} index={i()} testID={`demo-shimmer-${i()}`}>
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
            <Shimmer placement="edge" active={active()} index={i()} testID={`demo-shimmer-edge-${i()}`}>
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
        <ShimmerText testID="demo-shimmer-text" text={label()} active={active()} class={TEXT_SIZE.body} />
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
          <View class="flex-row gap-3">
            <Each of={cards()} key={(c) => c}>
              {(title, index) => (
                <Reveal testID={`reveal-card-${index()}`} index={index()} class="w-36">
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
