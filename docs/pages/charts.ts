import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'charts',
  title: '图表总览',
  summary: '看板和报表里该用哪一种图，几张图怎么共用一套颜色。每一种图有自己的一页：柱图、折线图、组合图、环形图、横条、迷你趋势线、进度环，加载和没数据时外面包一层图表状态。颜色、圆角和间距取自主题。密度改变默认线宽和环形尺寸，显式指定的尺寸保持不变。开启减少动态效果后直接显示完整图表。',
  status: 'experimental',
  components: ['createSeriesColors', 'chartPalette'],
  usage: { fn: 'ChartsKinds', title: '挑一种图', description: '先想清楚要回答什么问题，再选图。每一格是真的组件，名字下面写着什么时候用它。', wide: true },
  examples: [
    { fn: 'ChartsSharedColors', title: '几张图共用一套颜色', description: 'createSeriesColors 按 key 给每一类固定一个颜色，柱图、环形图和图例都从它取，换数据、少一类时其余的颜色不变。作者选过颜色的传 color，自动取的会避开它。', wide: true },
    { fn: 'ChartsPalette', title: '默认的 24 个颜色', description: 'chartPalette 是自动取色的来源，按这个顺序取，跟着主题和浅深色变。要做「给系列选颜色」的面板时，用它列出可选项。' },
    { fn: 'ChartClassUsage', title: '自己画图时的颜色', description: '库里没有的图（桑基图、矩形树图）直接用 nsh/base/plot 画，颜色用 chartClass 取：语义色写 chartClass(\'success\')，按次序的系列色写 chartClass({ series: 2 })，要淡一档加 soft。节点、柱、扇区用默认的 fill，桑基图的连线用 link（同色更淡），折线用 line。颜色和库里的图是同一套，浅色、深色和换主题都跟着变。', wide: true },
    { fn: 'ChartStates', states: true, wide: true, title: '数据多少', description: '没有数据、只有一条、很多条。没有数据时照样把各格、各类给全（量是 0，折线给 null）：底轨、网格、行都留着，页面不塌，图上方写一句「还没有会话」。只有一格时柱子最宽 64、折线画成一个点，都在正中。' },
  ],
  a11y: [
    '每种图都读得出完整数据：只读的图读成一句话，能指向的图逐格读。具体见各页。',
  ],
  dos: [
    '一张图只回答一个问题：看走势用折线图，比大小用柱图，看占比用环形图，看排名用横条，两种单位要逐格对照才用组合图',
    '同一类在每张图里用同一种颜色：报表作者选过的给 color，没选的不给，图会自动取色并避开已选的；自己排的几类用 series',
    '只有一个数时不用画图：放指标卡，旁边配一条迷你趋势线',
  ],
  donts: [
    '用品牌色画所有类别（品牌色只给要强调的那一档）',
    '把 soft 给折线这种旁边没有数值的图形：淡一档对浅色卡片不到 2 : 1，看不清。第二条线用 series 2 到 5；soft 只给横条、环形图、分段条，名称和数值写在旁边',
    '自己用 View 拼底轨或进度条当图',
  ],
  related: ['column-chart', 'line-chart', 'combo-chart', 'donut-chart', 'bar-list', 'sparkline', 'progress-ring', 'chart-frame', 'stat-card'],
  en: {
    title: 'Charts overview',
    summary: 'Which chart to use on a dashboard or in a report, and how several charts share one set of colors. Every kind has its own page: column, line, combo, donut, bar list, sparkline and progress ring, plus a frame for loading and empty states. Theme tokens control color, corners and spacing. Density adjusts default strokes and ring sizes. Explicit sizes take precedence. Reduced motion skips the drawing animation.',
    examples: {
      ChartsKinds: { title: 'Pick a chart', description: 'Start from the question to answer, then choose. Each cell is the real component, with a line on when to use it.' },
      ChartsSharedColors: { title: 'One set of colors across charts', description: 'createSeriesColors keeps one color per key; bars, ring and legend all read from it, and the others keep their color when data changes or a category goes away. Pass color for the ones an author chose and the automatic ones avoid it.' },
      ChartsPalette: { title: 'The 24 default colors', description: 'chartPalette is where automatic colors come from, in this order, and it follows the theme and light or dark. Use it to list the choices when you build a color picker for series.' },
      ChartClassUsage: { title: 'Colors for your own plots', description: 'For a chart the library doesn’t have (Sankey, treemap), draw it with nsh/base/plot and get its colors from chartClass: chartClass(\'success\') for a semantic color, chartClass({ series: 2 }) for the series colors in order, plus soft for a lighter step. Use the default fill for nodes, bars and slices, link for Sankey links (the same color, lighter) and line for lines. The colors are the same set the library’s charts use, so light, dark and theme changes all follow.' },
      ChartStates: { title: 'How much data', description: 'No data, just one, and many. With no data still pass every slot and category (0, or null for a line): tracks, grid and rows stay so the page keeps its shape, and a line above says “No chats yet”. With a single slot a bar is at most 64 wide and a line becomes a dot, both centered.' },
    },
    a11y: [
      'Every chart can be read in full: read-only ones as one sentence, the others slot by slot. See each page.',
    ],
    dos: [
      'Let each chart answer one question: a line for a trend, columns to compare amounts, a donut for shares, a bar list for a ranking, and a combo chart only when two units are compared slot by slot',
      'Keep one color per category across charts: pass color when the author chose one and leave it out otherwise; the chart then picks colors that avoid the chosen ones; for categories you lay out yourself, use series',
      'One number needs no chart: use a StatCard with a sparkline beside it',
    ],
    donts: [
      'Paint every category in the brand color (it is for the one to emphasize)',
      'Give soft to a shape with no number beside it, such as a line: one step lighter is under 2:1 on a light card. Give the second line series 2 to 5 and keep soft for bar lists, donuts and segment bars, whose names and values are written next to them',
      'Build tracks or bars out of Views yourself',
    ],
  },
}
