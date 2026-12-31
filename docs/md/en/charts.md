# Charts overview

> Which chart to use on a dashboard or in a report, and how several charts share one set of colors. Every kind has its own page: column, line, combo, donut, bar list, sparkline and progress ring, plus a frame for loading and empty states. Theme tokens control color, corners and spacing. Density adjusts default strokes and ring sizes. Explicit sizes take precedence. Reduced motion skips the drawing animation.

Status: experimental, Components: createSeriesColors, chartPalette

## Import

```tsx
import { createSeriesColors, chartPalette } from 'nacre-ui'
```

## Pick a chart

Start from the question to answer, then choose. Each cell is the real component, with a line on when to use it.

```tsx
import { BarList, ColumnChart, ComboChart, DonutChart, LineChart, ProgressRing, Sparkline, TEXT_SIZE, TOUCH } from 'nacre-ui'
import type { JSX } from 'nsh'
import { Text, View } from 'nsh'

const HOURS = Array.from({ length: 9 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`)

const CHATS = [32, 48, 66, 81, 74, 58, 63, 88, 96]

const SCORE = [88, 91, 90, 86, 79, 84, 88, 93, 91]

const WIDE_HEIGHT = TOUCH ? 'h-80' : 'h-60'

function Kind(props: { name: string; use: string; wide?: boolean; children: JSX.Element }) {
  return (
    <View class={`${props.wide ? 'w-full' : 'flex-1 min-w-66'} gap-3 p-4 rounded-xl border border-border`}>
      <View class="gap-1">
        <Text class={`${TEXT_SIZE.body} font-semibold text-foreground`}>{props.name}</Text>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{props.use}</Text>
      </View>
      <View class={`${props.wide ? WIDE_HEIGHT : 'h-32'} justify-center`}>{props.children}</View>
    </View>
  )
}

export function ChartsKinds() {
  const chats = 'Chat volume'
  const score = 'Satisfaction'
  return (
    <View testID="charts-kinds" class="w-full flex-row flex-wrap gap-4">
      <Kind name="ColumnChart" use="One amount, compared slot by slot">
        <ColumnChart class="h-32" data={HOURS.map((label, i) => ({ key: label, label, value: CHATS[i], current: i === 7 }))} accessibilityLabel={chats} describe={(d) => `${d.label} ${d.value}`} />
      </Kind>
      <Kind name="LineChart" use="One amount, its trend">
        <LineChart class="h-32" area labels={HOURS} series={[{ key: 'chats', label: chats, values: CHATS }]} accessibilityLabel={chats} describe={(i) => `${HOURS[i]} ${CHATS[i]}`} />
      </Kind>
      <Kind wide name="ComboChart" use="Two units, compared slot by slot">
        <ComboChart
          class={WIDE_HEIGHT}
          labels={HOURS}
          series={[
            { key: 'chats', label: chats, mark: 'bar', values: CHATS },
            { key: 'score', label: score, mark: 'line', axis: 'right', values: SCORE },
          ]}
          left={{ unit: 'chats' }}
          right={{ unit: '%', max: 100 }}
          accessibilityLabel={[chats, score].join(' ')}
        />
      </Kind>
      <Kind name="DonutChart" use="Shares across a few categories">
        <View class="items-center">
          <DonutChart size={112} segments={[{ key: 'app', label: 'App', value: 62 }, { key: 'web', label: 'Web', value: 23 }, { key: 'phone', label: 'Phone', value: 15 }]} accessibilityLabel="By channel" />
        </View>
      </Kind>
      <Kind name="BarList" use="A ranking, or long names">
        <BarList
          items={[
            { key: 'a', label: 'Team 1', ratio: 0.94, value: '94%', tone: 'brand' },
            { key: 'b', label: 'Team 2', ratio: 0.88, value: '88%' },
            { key: 'c', label: 'Team 3', ratio: 0.81, value: '81%' },
          ]}
        />
      </Kind>
      <Kind name="Sparkline" use="A small trend beside a number">
        <View class="flex-row items-center justify-center gap-4">
          <Text class="text-metric font-semibold text-foreground tabular-nums">96</Text>
          <Sparkline values={CHATS} accessibilityLabel={`${chats} 96`} />
        </View>
      </Kind>
      <Kind name="ProgressRing" use="One ratio">
        <View class="items-center">
          <ProgressRing value={0.82} size={88} thickness={8} accessibilityLabel={['Resolved', '82%'].join(' ')}>
            <Text class={`${TEXT_SIZE.body} font-semibold text-foreground tabular-nums`}>82%</Text>
          </ProgressRing>
        </View>
      </Kind>
    </View>
  )
}
```

## Examples

### One set of colors across charts

createSeriesColors keeps one color per key; bars, ring and legend all read from it, and the others keep their color when data changes or a category goes away. Pass color for the ones an author chose and the automatic ones avoid it.

```tsx
import { Button, ChartLegend, ComboChart, DonutChart, createSeriesColors } from 'nacre-ui'
import { View, signal } from 'nsh'

const HOURS = Array.from({ length: 9 }, (_, i) => `${String(9 + i).padStart(2, '0')}:00`)

const CHATS = [32, 48, 66, 81, 74, 58, 63, 88, 96]

export function ChartsSharedColors() {
  const channels = () => [
    { key: 'app', label: 'App', share: 0.46 },
    { key: 'web', label: 'Web', share: 0.27 },
    { key: 'phone', label: 'Phone', share: 0.17 },
    { key: 'mail', label: 'Email', share: 0.1 },
  ]
  const web = signal(true)
  const shown = () => channels().filter((c) => web() || c.key !== 'web')
  const color = createSeriesColors(channels)
  const count = (share: number) => CHATS.reduce((sum, v) => sum + Math.round(v * share), 0)
  return (
    <View class="w-full gap-4">
      <View class="flex-row flex-wrap items-center gap-8">
        <View class="flex-1 min-w-80">
          <ComboChart
            testID="charts-shared-bars"
            class="h-56"
            stacked
            legend={false}
            labels={HOURS}
            series={shown().map((c) => ({ key: c.key, label: c.label, mark: 'bar' as const, color: color(c.key), values: CHATS.map((v) => Math.round(v * c.share)) }))}
            accessibilityLabel="Chats by channel"
          />
        </View>
        <DonutChart testID="charts-shared-ring" segments={shown().map((c) => ({ key: c.key, label: c.label, value: count(c.share), color: color(c.key) }))} accessibilityLabel="Share by channel" />
        <View class="w-40">
          <ChartLegend items={shown().map((c) => ({ key: c.key, label: c.label, color: color(c.key), value: String(count(c.share)) }))} />
        </View>
      </View>
      <View class="flex-row">
        <Button testID="charts-shared-toggle" size="xs" onPress={() => web.set(!web())}>
          {web() ? 'Remove Web' : 'Add Web back'}
        </Button>
      </View>
    </View>
  )
}
```

### The 24 default colors

chartPalette is where automatic colors come from, in this order, and it follows the theme and light or dark. Use it to list the choices when you build a color picker for series.

```tsx
import { TEXT_SIZE, chartPalette } from 'nacre-ui'
import { Text, View } from 'nsh'

export function ChartsPalette() {
  return (
    <View testID="charts-palette" class="w-90 max-w-full flex-row flex-wrap gap-2">
      <Each of={chartPalette()}>
        {(color, i) => (
          <View class="w-9 items-center gap-1">
            <View class="w-9 h-6 rounded-sm" style={{ backgroundColor: color() }} />
            <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{i() + 1}</Text>
          </View>
        )}
      </Each>
    </View>
  )
}
```

### Colors for your own plots

For a chart the library doesn’t have (Sankey, treemap), draw it with nsh/base/plot and get its colors from chartClass: chartClass('success') for a semantic color, chartClass({ series: 2 }) for the series colors in order, plus soft for a lighter step. Use the default fill for nodes, bars and slices, link for Sankey links (the same color, lighter) and line for lines. The colors are the same set the library’s charts use, so light, dark and theme changes all follow.

```tsx
import { Plot, Sankey } from 'nsh/base/plot'
import { TEXT_SIZE, chartClass } from 'nacre-ui'
import type { ChartSeries, ChartTone } from 'nacre-ui'
import { View } from 'nsh'

export function ChartClassUsage() {
  const nodes: { label: string; tone?: ChartTone; series?: ChartSeries }[] = [
    { label: 'All chats', tone: 'brand' },
    { label: 'Solved by AI', tone: 'success' },
    { label: 'Handed to an agent', series: 2 },
    { label: 'Customer left', tone: 'neutral' },
    { label: 'Resolved', tone: 'success' },
    { label: 'Timed out', tone: 'warning' },
  ]
  const links = [
    { source: 0, target: 1, value: 620 },
    { source: 0, target: 2, value: 290 },
    { source: 0, target: 3, value: 90 },
    { source: 2, target: 4, value: 240 },
    { source: 2, target: 5, value: 50 },
  ]
  return (
    // 首列、末列的标签画在图外两侧，中间一列的画在节点上面，都留出位置
    <View class="w-110 max-w-full pl-24 pr-20 pt-5">
      <Plot testID="chart-class" data={nodes} class="w-full" style={{ height: 200 }} accessibilityLabel="Where chats go">
        <Sankey<(typeof nodes)[number]>
          links={links}
          nodeAlign="left"
          nodeWidth={12}
          nodePadding={24}
          nodeClass={(node) => chartClass(node)}
          linkClass={(link) => chartClass(nodes[link.target], 'link')}
          nodeLabel={(node) => node.label}
          nodeLabelClass={`px-2 ${TEXT_SIZE.caption} text-muted-foreground`}
        />
      </Plot>
    </View>
  )
}
```

## Accessibility

- Every chart can be read in full: read-only ones as one sentence, the others slot by slot. See each page.

## Do / Don’t

**Do**

- Let each chart answer one question: a line for a trend, columns to compare amounts, a donut for shares, a bar list for a ranking, and a combo chart only when two units are compared slot by slot
- Keep one color per category across charts: pass color when the author chose one and leave it out otherwise; the chart then picks colors that avoid the chosen ones; for categories you lay out yourself, use series
- One number needs no chart: use a StatCard with a sparkline beside it

**Don’t**

- Paint every category in the brand color (it is for the one to emphasize)
- Give soft to a shape with no number beside it, such as a line: one step lighter is under 2:1 on a light card. Give the second line series 2 to 5 and keep soft for bar lists, donuts and segment bars, whose names and values are written next to them
- Build tracks or bars out of Views yourself

## API

### createSeriesColors

(see the source)

### chartPalette

(see the source)

## Related

- ColumnChart (column-chart)
- LineChart (line-chart)
- ComboChart (combo-chart)
- DonutChart (donut-chart)
- BarList (bar-list)
- Sparkline (sparkline)
- ProgressRing (progress-ring)
- ChartFrame (chart-frame)
- StatCard (stat-card)
