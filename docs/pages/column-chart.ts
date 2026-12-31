import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'column-chart',
  title: '柱图 ColumnChart',
  summary: '一个量按时间或类别比大小，例如每小时的会话量、近 30 天的接待数。每格一条淡色底轨，柱子按量升起，current 标出当前这一格。',
  status: 'experimental',
  components: ['ColumnChart'],
  usage: { fn: 'ColumnChartUsage', title: '柱图', description: '调 r-control-sm 改变柱子和底轨的圆角，调 control-gap-sm 改变柱间距。每格一条淡色底轨表示「满格」，柱子按量升起；整张图只用品牌色的深浅：到 current 那一格为止是实色，之后还没到的淡一档；current 那一格外加一圈环、标签加粗。桌面上在图上方放一行读数（固定高度）：不指向时说最值得看的那一格（最忙的时段），onActiveChange 告诉你指向了哪一格，读数换成那一格。换数据时柱子从原高度过渡（原生变换，不触发布局）。', wide: true, touch: '点一下停在那一格，横拖逐格查看，松手停在最后一格。再点同一格或图外收起。竖滑滚动页面。用 onActiveChange 在图下方写一行读数，省略回调时在横轴的位置显示 describe。' },
  examples: [
    { fn: 'ColumnChartEmphasis', title: '实和淡', description: 'emphasis 定哪些柱子是实色。elapsed（默认）：到 current 为止是实色，后面约好、还没到的淡一档；current：只有现在这一格是实色。淡的柱子有一圈同色细边，矮柱也认得出多高。', wide: true },
    { fn: 'ColumnChartDaily', title: '多格与全部强调', description: '格多了间距收窄、标签按 1 / 2 / 3 / 4 / 6 / 8 / 12 隔格标，首尾两个也不挤；emphasis="all" 时全部用品牌色（一个序列、没有「当前」时）。', wide: true },
  ],
  a11y: [
    '整张图是一个读屏元素，读「名称：第一格；第二格…」（每格用 describe 说），不进键盘焦点。',
    '指向时其余的柱子降到 40%，150ms 淡出淡入，标签不变淡；读数行占固定高度，换字不跳。',
    '柱子、条的长短用原生变换过渡 300ms（软落定）；减少动态效果时直接落位。',
    '换数据后格数变了，改指指针下面的那一格。',
  ],
  dos: [
    '读数行保持固定高度，桌面放在图上方，手机放在图下方',
    '只有一格要强调时用 current（这个小时、今天）',
    '一张图只有一根纵轴，只放一个指标或同单位的几个指标。两种单位要逐格对照时用组合图',
    '比例和数值由调用方算好、格式化好',
    'describe 和读数行从画图的同一份数据取，没有数的格说「还没有数据」',
  ],
  donts: [
    '自己用 View 拼底轨或进度条当图',
  ],
  related: ['charts', 'line-chart', 'combo-chart', 'chart-frame'],
  en: {
    title: 'ColumnChart',
    summary: 'Compare one amount by time or category, such as chats per hour or over the last 30 days. Each column has a faint track, the bar rises to its amount, and current marks the present one.',
    examples: {
      ColumnChartUsage: { title: 'Column chart', description: 'Set r-control-sm for the bar and track corners and control-gap-sm for the gap between columns. Each column has a faint track that stands for “full”, and the bar rises to its amount; columns up to the current one are solid brand and the ones after it (not reached yet) a lighter tint; the current column is in the brand color with a ring and a bold label. On desktop put a fixed-height readout above the plot. When nothing is pointed at it names the column worth reading (the busiest hour). onActiveChange tells you which column is pointed at so the readout can switch to it. New data moves the bars from where they were (a native transform, no layout).', touch: 'Tap a slot to select it or drag horizontally to read each slot. Release to keep the last one. Tap it again or tap outside to clear the selection. Swipe vertically to scroll the page. Use onActiveChange for a readout below the chart. Without a callback, the chart shows describe in place of the x-axis labels.' },
      ColumnChartEmphasis: { title: 'Solid and light', description: 'emphasis decides which bars are solid. elapsed (the default): solid up to current, one step lighter for the slots booked but not reached yet; current: only the current slot is solid. Light bars carry a thin outline in the same color, so even a short one shows how tall it is.' },
      ColumnChartDaily: { title: 'Many columns, all emphasized', description: 'With more columns the gaps narrow and labels thin out to every 1, 2, 3, 4, 6, 8 or 12, with room kept at both ends; emphasis="all" puts every bar in the brand color (one series with no “current”).' },
    },
    a11y: [
      'The chart is one read-only screen-reader element reading “name: first slot; second…” (each told by describe), with no keyboard focus.',
      'Pointing dims the other bars to 40%, fading over 150ms; labels stay as they are. The readout line keeps its height, so changing text does not jump.',
      'Bars change length with a native transform over 300ms (soft settle); with reduced motion they jump into place.',
      'When new data has a different number of slots, the chart points at the one now under the pointer.',
    ],
    dos: [
      'Keep a fixed-height readout above the chart on desktop and below it on touch screens',
      'Use current for the one column to emphasize (this hour, today)',
      'One chart has one y axis, for a single metric or several in the same unit. Use a combo chart to compare two units slot by slot',
      'Compute and format ratios and values in the caller',
      'Take describe and the readout from the same data that is drawn, and say “no data yet” for an empty slot',
    ],
    donts: [
      'Build tracks or bars out of Views yourself',
    ],
  },
}
