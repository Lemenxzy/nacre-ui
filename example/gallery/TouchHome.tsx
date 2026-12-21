import { Image, Scroll, Text, View, reduceMotion, safeArea, windowSize } from 'nsh'
import { FOCUS_RING_INSET, touchContentInset, touchPageValue, touchTextStyle, Avatar, Button, Icon, IconButton, LineChart, ProgressRing, TouchAction, TouchGroup, TouchRow, touchTabBarInset, joinText } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import gallery from '../../docs/gallery.json'
import { brandShell } from './brandArt'
import { createDashboard, hours, pearlLight, series } from './homeData'
import { g } from './lang'
import { touchCatalog, touchLabel } from './touchCategories'
import { TileArt } from './TileArt'
import { labTitle } from './TouchWorkbench'

// 窄屏图轴只标小时，当前点与读屏描述仍显示完整时间。
const ticks = hours.map(time => time.slice(0, 2))
const featured = gallery.featured.flatMap(key => touchCatalog.components.filter(p => p.key === key)).slice(0, 6)
type HomeProps = { active: boolean; onOpen: (key: string) => void; onBrowse: () => void }

function Dashboard(props: Pick<HomeProps, 'active' | 'onOpen'> & { compact: boolean }) {
  const { moving, toggle, hover, index, total, rate, solved } = createDashboard(() => props.active && !reduceMotion())
  const title = () => tx('会话量', 'Conversations', '会話数', '對話量')
  const resolution = () => tx('解决率', 'Resolution rate', '解決率', '解決率')
  const pending = () => tx('待跟进', 'Follow up', '要対応', '待跟進')
  const team = () => tx('客服团队', 'Team', 'チーム', '客服團隊')
  return <TouchGroup testID="touch-dashboard" title={props.compact ? undefined : tx('会话看板', 'Conversation dashboard', '会話ダッシュボード', '對話看板')}>
    <View class="py-2" style={{ paddingHorizontal: touchPageValue('m-card-inset') }}>
      <View class="flex-row items-center gap-1">
        <View class="flex-1">
          <Text class="text-muted-foreground" style={touchTextStyle('supporting')}>{joinText([title(), hours[index()]])}</Text>
          <Text testID="home-count" class="tabular-nums text-foreground" style={touchTextStyle('metric')}>{String(total())}</Text>
        </View>
        <Button size="xs" variant="subtle" testID="home-line" trailingIcon="chevron-right" onPress={() => props.onOpen('charts#LineChartUsage')}>LineChart</Button>
        <If when={!reduceMotion()}>
          <IconButton testID="home-playback" icon={moving() ? 'pause' : 'play'} onPress={toggle}
            label={moving() ? tx('暂停演示', 'Pause demo', 'デモを一時停止', '暫停示範') : tx('播放演示', 'Play demo', 'デモを再生', '播放示範')} />
        </If>
      </View>
      <LineChart area yAxis={false} class={props.compact ? 'h-24' : 'h-32'} current={index()} labels={ticks} series={[{ key: 'chats', label: title(), values: series }]} max={350}
        onActiveChange={hover.set} accessibilityLabel={title()} describe={i => hours[i] + ' ' + series[i]} />
      <View class={props.compact ? 'flex-row py-1' : 'flex-row py-2'}>
        <TouchAction class="flex-1 min-w-0" testID="home-team" label={joinText([team(), 'Avatar'])} onPress={() => props.onOpen('avatar')}>
          <View class="items-center gap-2">
            <View class="flex-row h-10 items-center">
              <Avatar name="M" size={22} /><Avatar name="Y" size={22} /><Avatar name="A" size={22} />
            </View>
            <Text class="text-text-secondary" style={touchTextStyle('caption')}>{team()}</Text>
          </View>
        </TouchAction>
        <TouchAction class="flex-1 min-w-0" testID="home-resolution" label={joinText([resolution(), 'ProgressRing'])} onPress={() => props.onOpen('charts#ProgressRingUsage')}>
          <View class="items-center gap-2">
            <ProgressRing size={40} tone="success" value={rate() / 100} accessibilityLabel={resolution() + ' ' + rate() + '%'}>
              <Text class="text-m-caption font-medium text-foreground tabular-nums">{rate() + '%'}</Text>
            </ProgressRing>
            <Text class="text-text-secondary" style={touchTextStyle('caption')}>{resolution()}</Text>
          </View>
        </TouchAction>
        <TouchAction class="flex-1 min-w-0" testID="home-insight" label={joinText([pending(), 'ColumnChart'])} onPress={() => props.onOpen('charts#ColumnChartUsage')}>
          <View class="items-center gap-2">
            <View class="h-10 flex-row items-end gap-0.5">
              <Each of={series.filter((_, i) => i % 2)}>{(v, i) => <View class="w-1 rounded-sm"
                classList={{ 'bg-brand': i() === Math.floor(index() / 2), 'bg-fill-strong': i() !== Math.floor(index() / 2) }} style={{ height: v() / 8 }} />}</Each>
            </View>
            <Text class="text-text-secondary" style={touchTextStyle('caption')}>{pending() + ' ' + (total() - solved())}</Text>
          </View>
        </TouchAction>
      </View>
    </View>
  </TouchGroup>
}

export function TouchHome(props: HomeProps) {
  // 常规首屏从标题栏到看板约 666pt。短屏先收紧插图、图表和留白，保留触控热区。
  const compact = () => windowSize().height - safeArea().top - touchTabBarInset() < 672
  return <Scroll testID="touch-home" class="flex-1">
    <View class="pt-1" style={{ gap: compact() ? 12 : touchPageValue('m-section-gap'), paddingBottom: touchTabBarInset() }}>
      <View class="bg-card rounded-3xl overflow-hidden" style={{
        marginHorizontal: touchPageValue('m-page-inset'), paddingHorizontal: touchPageValue('m-card-inset'),
        paddingVertical: compact() ? 12 : touchPageValue('m-card-inset'), gap: compact() ? 8 : 12,
        borderCurve: 'continuous', backgroundImage: pearlLight(),
      }}>
        <View class="flex-row items-center">
          <View class="flex-1" style={{ gap: touchPageValue('m-label-gap') }}>
            <Text testID="touch-hero-title" class="text-foreground" style={touchTextStyle('section')}>{tx('用 TSX 写组件', 'Write UI in TSX', 'TSX で書く UI', '用 TSX 寫元件')}</Text>
            <Text class="text-m-small text-text-secondary">{tx('Rust 驱动原生体验', 'Native UI powered by Rust', 'Rust が支えるネイティブ体験', 'Rust 驅動原生體驗')}</Text>
          </View>
          <Image src={brandShell()} accessible={false} style={{ width: '38%', maxWidth: 130, height: compact() ? 64 : 104, objectFit: 'contain' }} />
        </View>
        <View class="flex-row flex-wrap" style={{ gap: touchPageValue('m-content-gap') }}>
          <Button testID="touch-home-gallery" class="flex-1" variant="primary" size="md" onPress={props.onBrowse}>{g('组件画廊')}</Button>
          <Button testID="touch-start" class="flex-1" variant="outline" size="md" onPress={() => props.onOpen('quick-start')}>{tx('快速开始', 'Quick start', 'はじめる', '快速開始')}</Button>
        </View>
      </View>
      <TouchGroup>
        <TouchRow testID="touch-lab" label={labTitle()} leading={<Icon name="sliders-horizontal" />} chevron
          description={tx('调节控件、排版和投影，复制主题参数', 'Adjust controls, type and shadows', '部品、文字、影を調整してコピー', '調整控制項、排版和投影，複製主題參數')} onPress={() => props.onOpen('workbench')} />
      </TouchGroup>
      <Dashboard compact={compact()} active={props.active} onOpen={props.onOpen} />
      <View style={{ gap: touchPageValue('m-content-gap') }}>
        <Text role="header" class="text-muted-foreground" style={{ ...touchTextStyle('group'), paddingHorizontal: touchContentInset() }}>{tx('精选组件', 'Featured components', 'おすすめ', '精選元件')}</Text>
        <Scroll horizontal class="h-40">
          <View class="flex-row gap-3" style={{ paddingHorizontal: touchPageValue('m-page-inset') }}>
            <Each of={featured} key={page => page.key}>
              {page => <View role="button" accessibilityLabel={touchLabel(page())} testID={'touch-feature-' + page().key}
                class={`group rounded-3xl bg-card w-48 overflow-hidden ${FOCUS_RING_INSET}`} style={{ borderCurve: 'continuous' }} onPress={() => props.onOpen(page().key)}>
                <TileArt page={page()} />
                <View class="flex-row items-center h-12" style={{ paddingHorizontal: touchPageValue('m-card-inset') }}>
                  <Text class="flex-1 truncate text-foreground" style={touchTextStyle('group')}>{touchLabel(page())}</Text><Icon name="chevron-right" size={16} />
                </View>
                <View accessible={false} class="absolute inset-0 pointer-events-none group-active:bg-touch-press" />
              </View>}
            </Each>
          </View>
        </Scroll>
      </View>
      <TouchGroup>
        <TouchRow testID="touch-home-ai" label={g('AI 与 MCP')} leading={<Icon name="sparkles" />} chevron onPress={() => props.onOpen('ai')} />
      </TouchGroup>
    </View>
  </Scroll>
}
