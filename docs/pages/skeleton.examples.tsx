import { Text, View, signal } from 'nsh'
import { Avatar, Button, Card, Skeleton, SkeletonRows, TOUCH, TEXT_SIZE, SeparatedText } from 'nacre-ui'
import { tx } from '../i18n'

export function SkeletonUsage() {
  return (
    <View class="w-80 max-w-full gap-2" accessible accessibilityLabel={tx('加载中…', 'Loading…', '読み込み中…', '載入中…')} accessibilityState={{ busy: true }}>
      <Skeleton testID="demo-skeleton-line" class="h-2.5 w-full" />
      <Skeleton class="h-2.5 w-5/6" />
      <Skeleton class="h-2.5 w-2/3" />
    </View>
  )
}

export function SkeletonListRow() {
  return (
    <View class={`${TOUCH ? 'w-full p-1.5' : 'w-70 max-w-full rounded-xl border border-border p-1.25'} gap-0.5`} accessible accessibilityLabel={tx('加载中…', 'Loading…', '読み込み中…', '載入中…')} accessibilityState={{ busy: true }}>
      {[0, 1, 2].map(() => (
        <View class="h-13 px-2.5 flex-row items-center gap-2.5">
          <Skeleton class="w-5.5 h-5.5 rounded-full" />
          <View class="flex-1 gap-2">
            <Skeleton class="h-3 w-1/2" />
            <Skeleton class="h-2.5 w-3/4" />
          </View>
        </View>
      ))}
    </View>
  )
}

export function SkeletonCard() {
  return (
    <View classList={{ 'flex-row gap-(--space-section) p-(--space-section) rounded-xl border border-border bg-plane': !TOUCH, 'gap-3': TOUCH }} accessible accessibilityLabel={tx('加载中…', 'Loading…', '読み込み中…', '載入中…')} accessibilityState={{ busy: true }}>
      {[0, 1, 2].map(() => (
        <View class="flex-1">
          <Card variant="tile" size="sm">
            <Skeleton class="h-3 w-16" />
            <Skeleton class="h-6 w-24" />
            <Skeleton class="h-2.5 w-20" />
          </Card>
        </View>
      ))}
    </View>
  )
}

export function SkeletonRowsBlock() {
  const round = signal(0)
  return (
    <View class="w-80 max-w-full gap-3">
      {/* delayed：每次重新挂上先透明 300ms，接口很快返回时不闪 */}
      <Each of={[round()]} key={(n) => n}>
        {() => <SkeletonRows testID="demo-rows-block" variant="block" count={2} height={56} delayed />}
      </Each>
      <View class="flex-row">
        <Button testID="demo-rows-block-reload" size="sm" variant="outline" onPress={() => round.update((n) => n + 1)}>
          {tx('重新加载', 'Reload', '再読み込み', '重新載入')}
        </Button>
      </View>
    </View>
  )
}

export function SkeletonRowsMedia() {
  return (
    <View class="w-80 max-w-full gap-6">
      <SkeletonRows testID="demo-rows-media" variant="media" leadingShape="square" count={2} />
      <SkeletonRows testID="demo-rows-avatar" variant="media" leadingSize={40} height={80} count={2} />
      <SkeletonRows testID="demo-rows-text" variant="media" leadingShape="none" count={1} />
      {/* count 0：一行都不画（列表还没有数据时也不会多出一行灰条） */}
      <SkeletonRows testID="demo-rows-empty" variant="media" count={0} />
    </View>
  )
}

export function SkeletonRowsLines() {
  return <SkeletonRows testID="demo-rows-lines" variant="lines" count={3} class="w-80 max-w-full" />
}

export function SkeletonLoading() {
  const loading = signal(true)
  return (
    <View class="gap-3">
      <View
        testID="demo-skeleton-region"
        class="w-70 max-w-full h-13 px-2.5 flex-row items-center gap-2.5 rounded-xl border border-border"
        accessible={loading()}
        accessibilityLabel={loading() ? tx('加载中…', 'Loading…', '読み込み中…', '載入中…') : undefined}
        accessibilityState={{ busy: loading() }}
      >
        <If
          when={!loading()}
          else={
            <>
              <Skeleton class="w-5.5 h-5.5 rounded-full" />
              <View class="flex-1 gap-2">
                <Skeleton class="h-3 w-1/2" />
                <Skeleton class="h-2.5 w-3/4" />
              </View>
            </>
          }
        >
          <Avatar name={tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')} size={22} />
          <View class="flex-1 gap-0.5">
            <Text class={`${TEXT_SIZE.body} text-foreground`}>{tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡')}</Text>
            <SeparatedText parts={[tx('港股开户', 'HK stock account opening', '香港株口座開設', '港股開戶'), tx('一线', 'Tier 1', '一次対応', '一線')]} class={`${TEXT_SIZE.caption} text-muted-foreground`} />
          </View>
        </If>
      </View>
      <View class="flex-row">
        <Button testID="demo-skeleton-toggle" size="sm" variant="outline" onPress={() => loading.update((v) => !v)}>
          {loading() ? tx('模拟数据到达', 'Simulate data arrival', 'データ到着をシミュレート', '模擬數據到達') : tx('重新加载', 'Reload', '再読み込み', '重新載入')}
        </Button>
      </View>
    </View>
  )
}
