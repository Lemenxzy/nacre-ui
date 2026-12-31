import { Text, View, cleanup, colorScheme, computed, effect, reduceMotion, signal } from 'nsh'
import type { JSX } from 'nsh'
import { BarList, Button, ComboChart, DonutChart, FOCUS_OUTLINE, Icon, IconButton, Segmented, Sparkline, TouchAction, TouchGroup, hairline, hairlineTop, touchContentInset, touchPageValue, touchTextStyle, withAlpha } from 'nacre-ui'
import { boardColors, boardColorsFor, boardKpis, boardReading, boardWords, channelColors, days, hours, story, target } from '../../docs/dashboard'
import { tx } from '../../docs/i18n'
import { preset } from './themes'

const w = computed(() => boardWords(tx))
const scheme = () => (colorScheme() === 'dark' ? 'dark' : 'light')
const colors = () => channelColors[preset()][scheme()]
const channels = () => ['web', 'app', 'phone', 'mail'].map((key, i) => ({ key, label: w().channels[i]!, color: colors()[i]! }))
const PAGES = { trend: 'combo-chart#ComboDualUsage', mix: 'donut-chart#DonutUsage', ranking: 'bar-list#BarTargetUsage' }

function DaySwitch(props: { day: number; onChange: (day: number) => void }) {
  return <Segmented testID="home-day" accessibilityLabel={w().day} value={String(props.day)} onChange={(value: string) => props.onChange(Number(value))}
    options={[{ value: '0', label: w().today }, { value: '1', label: w().yesterday }]} />
}

/** 图例和读数由看板自己写；窄图只留三个刻度，牌子只写数值 */
function Trend(props: { day: number; hour: number; class: string; narrow?: boolean; onActiveChange: (index: number | null) => void }) {
  return <ComboChart testID="home-trend" class={props.class} stacked legend={false} readout="none" current={props.hour} tickCount={props.narrow ? 3 : 5} labels={hours}
    accessibilityLabel={w().trendLabel} onActiveChange={props.onActiveChange}
    left={{ max: 200 }} right={{ max: 100, unit: '%' }}
    series={[
      ...channels().map((channel, i) => ({ ...channel, mark: 'bar' as const, values: days[props.day]!.channels[i]! })),
      { key: 'score', label: w().score, mark: 'line', axis: 'right', color: boardColors[scheme()].line, values: days[props.day]!.score },
    ]}
    references={[{ key: 'target', label: w().target, value: target, axis: 'right', goal: 'above', tag: props.narrow ? undefined : w().goal }]} />
}

function Mix(props: { day: number }) {
  return <DonutChart testID="home-mix" labels="auto" class="h-44" thickness={19} accessibilityLabel={w().mix}
    segments={channels().map((channel, i) => ({ ...channel, value: days[props.day]!.byChannel[i]! }))} />
}

function Ranking(props: { day: number }) {
  const bar = computed(() => boardColorsFor(preset(), scheme()).bar)
  return <BarList testID="home-ranking" labelWidth={44} legend={false} target={{ label: w().target, ratio: target / 100, value: `${target}%`, missed: 'value' }}
    items={days[props.day]!.ranking.map(({ name, value }) => ({ key: name, label: name, ratio: value / 100, value: `${value}%`, color: bar() }))} />
}

const Dot = (props: { color: string }) => <View style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: props.color }} />

/** 柱读左轴，折线读右轴 */
function AxisKeys() {
  return (
    <>
      <View class="flex-row items-center gap-1.5">
        <View class="flex-row items-end gap-0.5"><Each of={[5, 11, 8]}>{(height) => <View style={{ width: 3, height: height(), backgroundColor: colors()[0]! }} />}</Each></View>
        <Text class="text-small text-foreground">{w().leftAxis}</Text>
      </View>
      <View class="flex-row items-center gap-1.5">
        <View class="w-4 h-0.5 rounded-full" style={{ backgroundColor: boardColors[scheme()].line }} />
        <Text class="text-small text-foreground">{w().rightAxis}</Text>
      </View>
    </>
  )
}

/** 块标题就是入口，点开对应组件的例子 */
function BlockTitle(props: { block: keyof typeof PAGES; note?: string; onNavigate: (key: string) => void }) {
  return (
    <View class="flex-row items-center">
      <View role="button" testID={'home-open-' + props.block} accessibilityLabel={w()[props.block]} onPress={() => props.onNavigate(PAGES[props.block])}
        class={`group flex-row items-center gap-1 rounded-sm ${FOCUS_OUTLINE}`}>
        <Text class="text-title font-semibold text-foreground">{w()[props.block]}</Text>
        <View class="opacity-0 group-hover:opacity-100"><Icon name="arrow-right" size={14} /></View>
      </View>
      <View class="flex-1" />
      <If when={props.note}><Text class="text-small text-muted-foreground">{props.note}</Text></If>
    </View>
  )
}

/** 播放三个小时，停在最后一格。手指、指针和日期切换都能随时接手。 */
function createPlayback() {
  const hour = signal(story.rest)
  const playing = signal(false)
  effect(() => {
    if (!playing()) return
    let step = 0
    hour.set(story.hours[step]!)
    const timer = setInterval(() => {
      step += 1
      hour.set(story.hours[step]!)
      if (step === story.hours.length - 1) playing.set(false)
    }, story.beat)
    cleanup(() => clearInterval(timer))
  })
  return { hour, playing, stop: () => playing.set(false), toggle: () => playing.set(!playing()) }
}

function Playback(props: { playing: boolean; toggle: () => void }) {
  return (
    <If when={!reduceMotion()}>
      <IconButton testID="home-playback" icon={props.playing ? 'pause' : 'play'} onPress={props.toggle} label={props.playing ? w().pause : w().play} />
    </If>
  )
}

/** 电脑版首页的看板，和文档站首页同一份数据、配色和文字 */
export function HomeBoard(props: { width: number; onNavigate: (key: string) => void; onBrowse: (group: string) => void }) {
  const day = signal(0)
  const { hour, playing, stop, toggle } = createPlayback()
  const wide = () => props.width >= 960
  const pair = () => !wide() && props.width >= 620
  const now = computed(() => boardReading(day(), hour(), w()))
  const point = (index: number | null) => {
    if (index === null) return
    stop()
    hour.set(index)
  }

  return (
    <View testID="home-dashboard" class="gap-3">
      <View class="flex-row items-center gap-3">
        <Text class="text-heading font-semibold text-foreground">{w().board}</Text>
        <DaySwitch day={day()} onChange={(next) => { stop(); day.set(next) }} />
        <View class="flex-1" />
        <Playback playing={playing()} toggle={toggle} />
        <Button testID="home-charts" variant="subtle" trailingIcon="arrow-right" onPress={() => props.onBrowse('图表')}>{w().all}</Button>
      </View>
      <View class="rounded-2xl p-6" style={{ backgroundImage: `linear-gradient(165deg, ${withAlpha(colors()[0]!, 0.12)} 0%, ${withAlpha(colors()[0]!, 0.04)} 85%)` }}>
        <View class="rounded-xl border border-border bg-card overflow-hidden">
          <View class="flex-row py-4 border-b border-border">
            <Each of={boardKpis(day(), w())} key={(kpi) => kpi.key}>
              {(kpi, i) => (
                <View testID={'home-kpi-' + kpi().key} class="flex-1 flex-row items-center gap-2 px-5" classList={{ 'border-l border-border': i() > 0 }}>
                  <View class="flex-1 min-w-0">
                    <Text class="text-body text-muted-foreground">{kpi().label}</Text>
                    <View classList={{ 'flex-row items-end gap-2': wide() }}>
                      <Text class="text-metric tabular-nums font-bold text-foreground">{kpi().value}</Text>
                      <Text class="text-small text-muted-foreground" classList={{ 'pb-1': wide() }}>{kpi().than}</Text>
                    </View>
                  </View>
                  <If when={kpi().key === 'volume' && wide()}>
                    <Sparkline values={days[day()]!.total} color={colors()[0]} area={false} class="w-14 h-8" accessibilityLabel={w().volume} />
                  </If>
                </View>
              )}
            </Each>
          </View>
          <View classList={{ 'flex-row': wide() }}>
            <View class="flex-1 min-w-0 px-5 pt-4" style={{ minHeight: 440 }}>
              <View class="flex-row items-center gap-4 pb-2">
                <View class="flex-1"><BlockTitle block="trend" onNavigate={props.onNavigate} /></View>
                <AxisKeys />
              </View>
              <Trend day={day()} hour={hour()} class="flex-1" onActiveChange={point} />
              <View testID="home-reading" class="flex-row items-center border-t border-border mt-3" style={{ height: 72 }}>
                <View style={{ width: 104 }}>
                  <Text class="text-small font-medium text-foreground tabular-nums">{now().hour}</Text>
                  <Text class="text-small text-muted-foreground"><Text class="text-body font-semibold text-foreground tabular-nums">{String(now().total)}</Text>{' ' + w().chats}</Text>
                </View>
                <View class="flex-1 flex-row border-l border-r border-border pl-4">
                  <Each of={channels()} key={(channel) => channel.key}>
                    {(channel, i) => (
                      <View class="flex-1">
                        <View class="flex-row items-center gap-1.5">
                          <Dot color={channel().color} />
                          <Text class="text-small text-foreground">{channel().label}</Text>
                        </View>
                        <Text class="text-body font-semibold text-foreground tabular-nums">{String(now().channels[i()]!)}</Text>
                      </View>
                    )}
                  </Each>
                </View>
                <View class="pl-4" style={{ width: 172 }}>
                  <Text class="text-small text-muted-foreground">{w().score + '  '}<Text class="text-body font-semibold text-foreground tabular-nums">{now().score + '%'}</Text></Text>
                  <Text class="text-small font-medium" classList={{ 'text-destructive-text': now().miss, 'text-muted-foreground': !now().miss }}>{now().gap}</Text>
                </View>
              </View>
            </View>
            <View class="border-border" classList={{ 'border-l': wide(), 'border-t': !wide(), 'flex-row': pair() }} style={{ width: wide() ? 368 : props.width - 50 }}>
              <View class="px-5 py-4 gap-2 border-border" classList={{ 'flex-1 border-r': pair(), 'border-b': !pair() }}>
                <BlockTitle block="mix" note={w().allDay} onNavigate={props.onNavigate} />
                <Mix day={day()} />
              </View>
              <View class="px-5 py-4 gap-2" classList={{ 'flex-1': pair() }}>
                <BlockTitle block="ranking" note={w().allDay} onNavigate={props.onNavigate} />
                <Ranking day={day()} />
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  )
}

function TouchBlock(props: { block: keyof typeof PAGES; note?: string; onOpen: (key: string) => void; children: JSX.Element }) {
  return (
    <View class={hairlineTop() + ' pb-4'} style={{ paddingHorizontal: touchPageValue('m-card-inset') }}>
      <View class="flex-row items-center">
        <TouchAction testID={'home-open-' + props.block} accessibilityLabel={w()[props.block]} onPress={() => props.onOpen(PAGES[props.block])} contentClass="flex-row items-center gap-0.5">
          <Text class="text-foreground" style={touchTextStyle('group')}>{w()[props.block]}</Text>
          <Icon name="chevron-right" size={16} />
        </TouchAction>
        <View class="flex-1" />
        <If when={props.note}><Text class="text-muted-foreground" style={touchTextStyle('caption')}>{props.note}</Text></If>
      </View>
      {props.children}
    </View>
  )
}

/** 图下方的读数：时间和合计、四个渠道两列、满意度和离目标多远 */
function TouchReading(props: { day: number; hour: number }) {
  const now = computed(() => boardReading(props.day, props.hour, w()))
  const small = () => touchTextStyle('caption')
  const strong = () => ({ ...touchTextStyle('body'), fontWeight: '600' as const })
  return (
    <View testID="home-reading" class={hairlineTop() + ' mt-3 pt-3 gap-1.5'}>
      <View class="flex-row items-center justify-between">
        <Text class="tabular-nums text-foreground" style={small()}>{now().hour}</Text>
        <Text class="text-muted-foreground" style={small()}><Text class="tabular-nums text-foreground" style={strong()}>{String(now().total)}</Text>{' ' + w().chats}</Text>
      </View>
      <View class="flex-row flex-wrap" style={{ rowGap: 6 }}>
        <Each of={channels()} key={(channel) => channel.key}>
          {(channel, i) => (
            <View class="flex-row items-center gap-2" style={{ width: '50%', paddingRight: i() % 2 ? 0 : 12, paddingLeft: i() % 2 ? 12 : 0 }}>
              <Dot color={channel().color} />
              <Text class="flex-1 text-foreground" style={small()}>{channel().label}</Text>
              <Text class="tabular-nums text-foreground" style={strong()}>{String(now().channels[i()]!)}</Text>
            </View>
          )}
        </Each>
      </View>
      <View class="flex-row items-center justify-between">
        <Text class="text-muted-foreground" style={small()}>{w().score + '  '}<Text class="tabular-nums text-foreground" style={strong()}>{now().score + '%'}</Text></Text>
        <Text classList={{ 'text-destructive-text': now().miss, 'text-muted-foreground': !now().miss }} style={small()}>{now().gap}</Text>
      </View>
    </View>
  )
}

/** 手机首页的看板：和文档站手机宽度一样，一列排下来 */
export function TouchHomeBoard(props: { onOpen: (key: string) => void }) {
  const day = signal(0)
  const { hour, playing, stop, toggle } = createPlayback()
  const active = signal<number | null>(null)
  return (
    <View style={{ gap: touchPageValue('m-content-gap') }}>
      <View class="flex-row items-center gap-2" style={{ paddingHorizontal: touchContentInset() }}>
        <Text role="header" class="flex-1 text-muted-foreground" style={touchTextStyle('group')}>{w().board}</Text>
        <Playback playing={playing()} toggle={toggle} />
        <DaySwitch day={day()} onChange={(next) => { stop(); day.set(next) }} />
      </View>
      <TouchGroup testID="touch-dashboard">
        <View class="flex-row flex-wrap">
          <Each of={boardKpis(day(), w())} key={(kpi) => kpi.key}>
            {(kpi, i) => (
              <View testID={'home-kpi-' + kpi().key} class="border-separator"
                style={{ width: '50%', borderLeftWidth: i() % 2 ? hairline() : 0, borderTopWidth: i() > 1 ? hairline() : 0, paddingHorizontal: touchPageValue('m-card-inset'), paddingVertical: 12 }}>
                <Text class="text-muted-foreground" style={touchTextStyle('caption')}>{kpi().label}</Text>
                <Text class="tabular-nums text-foreground" style={touchTextStyle('metric')}>{kpi().value}</Text>
                <Text class="text-muted-foreground" style={touchTextStyle('caption')}>{kpi().than}</Text>
              </View>
            )}
          </Each>
        </View>
        <TouchBlock block="trend" onOpen={props.onOpen}>
          <View class="flex-row flex-wrap items-center gap-x-4 gap-y-1 pb-2">
            <AxisKeys />
            <View class="flex-row items-center gap-1.5">
              <View class="w-4 border-t border-dashed border-muted-foreground" />
              <Text class="text-small text-foreground">{w().goal}</Text>
            </View>
          </View>
          <View onTouchStartCapture={stop}>
            <Trend day={day()} hour={hour()} class="h-64" narrow onActiveChange={(index) => { if (index !== null) stop(); active.set(index) }} />
          </View>
          <TouchReading day={day()} hour={active() ?? hour()} />
        </TouchBlock>
        <TouchBlock block="mix" note={w().allDay} onOpen={props.onOpen}><Mix day={day()} /></TouchBlock>
        <TouchBlock block="ranking" note={w().allDay} onOpen={props.onOpen}><Ranking day={day()} /></TouchBlock>
      </TouchGroup>
    </View>
  )
}
