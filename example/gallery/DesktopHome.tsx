import { Image, Text, View, colorScheme, signal } from 'nsh'
import { Avatar, Button, Card, FOCUS_RING, Icon, IconButton, LineChart, ProgressRing, Segmented, Shimmer, joinText } from 'nacre-ui'
import { createDashboard, hours, pearlLight, series } from './homeData'
import { tx } from '../../docs/i18n'
import { brandShell } from './brandArt'
import chatLight from '../assets/site/showcase/chat-light-960.webp'
import chatDark from '../assets/site/showcase/chat-dark-960.webp'
import dashboardLight from '../assets/site/showcase/dashboard-light-960.webp'
import dashboardDark from '../assets/site/showcase/dashboard-dark-960.webp'
import recordsLight from '../assets/site/showcase/records-list-light-960.webp'
import recordsDark from '../assets/site/showcase/records-list-dark-960.webp'
import { categories, componentName, components, exampleCount } from './Catalog'
import { g } from './lang'
import { Workbench } from './Workbench'

type HomeProps = { onNavigate: (key: string) => void; onBrowse: (group: string) => void }
const examples = components.reduce((sum, page) => sum + exampleCount(page), 0)
const families = components.length
const panelLink = `rounded-xl hover:bg-hover-tint transition-colors duration-150 ${FOCUS_RING}`

function Hero(props: HomeProps & { width: number }) {
  const wide = () => props.width >= 660
  return (
    <View class="relative flex-row items-center rounded-2xl overflow-hidden" style={{ backgroundImage: pearlLight() }}>
      <View class="flex-1 gap-4" classList={{ 'p-9': wide(), 'p-5': !wide() }}>
        <View class="gap-1.5">
          <Text class="font-bold text-foreground" style={{ fontSize: wide() ? 62 : 40, letterSpacing: wide() ? -3 : -2 }}>Nacre UI</Text>
          <Text class="font-semibold text-foreground" classList={{ 'text-heading': wide(), 'text-title': !wide() }}>
            {tx('用 TSX 写组件，Rust 驱动原生体验', 'Write components in TSX. Native UI powered by Rust.', 'TSX で書くコンポーネント。Rust が支えるネイティブ体験。', '用 TSX 寫元件，Rust 驅動原生體驗')}
          </Text>
          <Text class="text-body text-muted-foreground">{tx(
            `${families} 个组件家族，${examples} 个可运行的桌面示例。`, `${families} component families and ${examples} live desktop examples.`,
            `${families} のコンポーネント群と ${examples} 件のデスクトップ使用例。`, `${families} 個元件家族，${examples} 個可執行的桌面範例。`,
          )}</Text>
        </View>
        <View class="flex-row items-center flex-wrap gap-2 pt-1">
          <Button testID="gallery-open-catalog" size="md" variant="primary" trailingIcon="arrow-right" onPress={() => props.onBrowse('')}>
            {tx('打开画廊', 'Open gallery', 'ギャラリーを開く', '開啟畫廊')}
          </Button>
          <Button testID="gallery-start" size="md" variant="outline" onPress={() => props.onNavigate('quick-start')}>{g('快速开始')}</Button>
          <Button testID="gallery-home-ai" size="md" variant="ghost" icon="sparkles" onPress={() => props.onNavigate('ai')}>{g('AI 与 MCP')}</Button>
        </View>
      </View>
      <If when={props.width >= 480}>
        <Image src={brandShell()} accessible={false} style={{ width: Math.min(430, props.width * (wide() ? 0.42 : 0.32)), height: wide() ? 274 : 188, objectFit: 'contain' }} />
      </If>
    </View>
  )
}

function Dashboard(props: { onNavigate: HomeProps['onNavigate']; width: number }) {
  const { moving, toggle, hover, index, total, rate, solved } = createDashboard(() => true)
  const wide = () => props.width >= 826
  const title = tx('会话量', 'Conversations', '会話数', '對話量')
  const team = tx('客服团队', 'Support team', 'サポートチーム', '客服團隊')
  const resolution = tx('解决率', 'Resolution rate', '解決率', '解決率')
  const pending = tx('待跟进', 'Needs follow-up', '要対応', '待跟進')
  const lines = [{ key: 'chats', label: title, values: series }]
  return (
    <View testID="home-dashboard" class="gap-3">
      <View class="flex-row items-center gap-2">
        <Text class="text-heading font-semibold text-foreground flex-1">{tx('会话看板', 'Conversation dashboard', '会話ダッシュボード', '對話看板')}</Text>
        <IconButton testID="home-playback" icon={moving() ? 'pause' : 'play'} onPress={toggle}
          label={moving() ? tx('暂停演示', 'Pause demo', 'デモを一時停止', '暫停示範') : tx('播放演示', 'Play demo', 'デモを再生', '播放示範')} />
      </View>
      <View class="gap-3 rounded-2xl bg-surface" classList={{ 'flex-row items-center p-6': wide(), 'p-3': !wide() }}
        style={{ backgroundImage: pearlLight() }}>
        <Card variant="tile" class="min-w-0" classList={{ 'flex-1': wide() }} gap={8}>
          <View class="flex-row items-center gap-2">
            <Text class="text-title font-semibold text-foreground flex-1">{title}</Text>
            <Button size="xs" variant="subtle" testID="home-line" trailingIcon="external-link" onPress={() => props.onNavigate('charts#LineChartUsage')}>LineChart</Button>
          </View>
          <View class="flex-row items-center gap-2">
            <Text testID="home-count" class="text-metric tabular-nums font-bold text-foreground">{String(total())}</Text>
            <Text class="text-body text-muted-foreground tabular-nums">{hours[index()]}</Text>
          </View>
          <LineChart area yAxis={false} class="h-36" current={index()} labels={hours} series={lines} max={350}
            onActiveChange={hover.set} accessibilityLabel={title} describe={i => hours[i] + ' ' + series[i]} />
        </Card>
        <View class="gap-3" classList={{ 'w-56': wide(), 'flex-row flex-wrap': !wide() }}>
          <View role="button" testID="home-team" accessibilityLabel={joinText([team, 'Avatar'])} onPress={() => props.onNavigate('avatar')} class={panelLink}>
            <Card variant="tile" size="sm" class="flex-row items-center">
              <View class="flex-row">
                <Avatar name="M" size={26} /><Avatar name="Y" size={26} /><Avatar name="A" size={26} />
              </View>
              <View>
                <Text class="text-body font-semibold text-foreground">{team}</Text>
                <Text class="text-small text-muted-foreground">{tx('3 人在线', '3 online', '3 人オンライン', '3 人在線')}</Text>
              </View>
            </Card>
          </View>
          <View role="button" testID="home-resolution" accessibilityLabel={joinText([resolution, 'ProgressRing'])} onPress={() => props.onNavigate('charts#ProgressRingUsage')} class={panelLink}>
            <Card variant="tile" size="sm" class="flex-row items-center">
              <ProgressRing size={46} tone="success" value={rate() / 100} accessibilityLabel={resolution + ' ' + rate() + '%'}>
                <Text class="text-small font-semibold text-foreground tabular-nums">{rate() + '%'}</Text>
              </ProgressRing>
              <View>
                <Text class="text-body font-semibold text-foreground">{resolution}</Text>
                <Text class="text-small text-muted-foreground tabular-nums">{solved() + ' / ' + total()}</Text>
              </View>
            </Card>
          </View>
          <View role="button" testID="home-insight" accessibilityLabel={joinText([pending, 'Shimmer'])} onPress={() => props.onNavigate('motion#MotionShimmer')}
            class={panelLink + ' min-w-[176px]'} classList={{ 'flex-1': !wide() }}>
            <Card variant="tile" size="sm">
              <View class="flex-row items-center gap-1.5">
                <Icon name="sparkles" size={14} color="brand" />
                <Text class="text-body font-semibold text-foreground flex-1">{pending}</Text>
                <Text class="text-body font-semibold text-foreground tabular-nums">{String(total() - solved())}</Text>
              </View>
              <Shimmer active={moving()}>
                <View class="flex-row items-end gap-1 h-9">
                  <Each of={series}>{(v, i) => <View class="flex-1 rounded-sm" classList={{ 'bg-brand': i() === index(), 'bg-fill-strong': i() !== index() }} style={{ height: v() / 9 }} />}</Each>
                </View>
              </Shimmer>
            </Card>
          </View>
        </View>
      </View>
    </View>
  )
}

function Showcase(props: { onNavigate: HomeProps['onNavigate']; width: number }) {
  const screens = [
    { value: 'chat', label: tx('会话', 'Conversations', '会話', '對話'), light: chatLight, dark: chatDark, pages: ['sidebar', 'list', 'chat-message', 'composer', 'avatar'] },
    { value: 'dashboard', label: tx('工作看板', 'Dashboard', 'ダッシュボード', '工作看板'), light: dashboardLight, dark: dashboardDark, pages: ['stat-card', 'segmented', 'tag', 'card', 'tooltip'] },
    { value: 'records', label: tx('会话记录', 'Records', '会話履歴', '對話記錄'), light: recordsLight, dark: recordsDark, pages: ['filter', 'table', 'select'] },
  ]
  const selected = signal('chat')
  const screen = () => screens.find(item => item.value === selected())!
  const title = tx('从组件到工作台', 'Inside the workspace', 'アプリでの使用例', '從元件到工作台')
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap gap-3 items-center justify-between">
        <Text class="text-heading font-semibold text-foreground">{title}</Text>
        <Segmented testID="home-screens" tabs accessibilityLabel={title} value={selected()} options={screens} onChange={selected.set} />
      </View>
      <View class="rounded-2xl border border-border bg-surface items-center px-4 py-5 gap-3">
        <Image testID="home-screen" accessibilityLabel={screen().label} src={colorScheme() === 'dark' ? screen().dark : screen().light}
          style={{ width: Math.min(920, props.width - 36), height: Math.min(920, props.width - 36) * 592 / 960, objectFit: 'contain' }} />
        <View class="flex-row flex-wrap justify-center gap-2">
          <Each of={screen().pages} key={id => id}>
            {id => <Button size="xs" variant="ghost" trailingIcon="chevron-right" testID={`showcase-${id()}`} onPress={() => props.onNavigate(id())}>
              {componentName(components.find(p => p.key === id())!)}
            </Button>}
          </Each>
        </View>
      </View>
    </View>
  )
}

export function DesktopHome(props: HomeProps) {
  const width = signal(900)
  const columns = () => Math.max(1, Math.min(4, Math.floor(width() / 222)))
  return (
    <View testID="gallery-page-overview" class="gap-8" onLayout={e => width.set(e.bounds.size.width)}>
      <Hero onNavigate={props.onNavigate} onBrowse={props.onBrowse} width={width()} />
      <Dashboard width={width()} onNavigate={props.onNavigate} />
      <Workbench width={width()} onNavigate={props.onNavigate} />
      <Showcase width={width()} onNavigate={props.onNavigate} />
      <View class="gap-3">
        <View class="flex-row items-center justify-between gap-2 flex-wrap">
          <Text class="text-heading font-semibold text-foreground">{tx('按分类浏览', 'Browse by category', 'カテゴリー別', '按分類瀏覽')}</Text>
          <Button variant="subtle" icon="clipboard-check" testID="gallery-baseline" onPress={() => props.onNavigate('baseline')}>{g('组件基线')}</Button>
        </View>
        <View class="flex-row flex-wrap gap-3">
          <Each of={categories} key={item => item.group}>
            {item => (
              <View style={{ width: Math.floor((width() + 12) / columns()) - 12 }} class="gap-1 py-2 border-t border-border">
                <View class="flex-row items-center">
                  <Button testID={`home-group-${item().group}`} variant="ghost" trailingIcon="chevron-right" onPress={() => props.onBrowse(item().group)}>
                    {g(item().group) + '  ' + item().items.length}
                  </Button>
                </View>
                <Each of={item().items} key={p => p.key}>
                  {page => <View class="flex-row"><Button size="xs" testID={`gallery-home-${page().key}`} variant="subtle"
                    onPress={() => props.onNavigate(page().key)}>{componentName(page())}</Button></View>}
                </Each>
              </View>
            )}
          </Each>
        </View>
      </View>
    </View>
  )
}
