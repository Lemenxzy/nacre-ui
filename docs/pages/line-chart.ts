import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'line-chart',
  title: '折线图 LineChart',
  summary: '看一个量连续的走势，也可以和上一期比。area 在线下铺一层淡色；还没到的时间给 null，线在那里停住。',
  status: 'experimental',
  components: ['LineChart'],
  usage: { fn: 'LineChartUsage', title: '折线 / 面积图', description: '看连续的走势（一天里每小时、一个月里每天）。纵轴从 0 起，网格只有三条发丝线；current 标出当前这一格，后面还没到的给 null，线停在这里。桌面上在图上方放一行固定高度的读数，onActiveChange 告诉你指向了哪一格。第一次出现时线从左往右描出（600ms）；之后换数据，线从此刻的形状变到新形状（300ms），格数不同也接得上。', wide: true, touch: '点一下停在那一格，横拖逐格查看，松手停在最后一格。再点同一格或图外收起。竖滑滚动页面。用 onActiveChange 在图下方写一行读数，省略回调时在横轴的位置显示 describe。' },
  examples: [
    { fn: 'LineChartCompare', title: '两条线对比', description: '和上一期比：要看的那条用品牌色，参照的那条 tone="neutral"；多于一条线时图例自动出在上方。中间缺一格时线断开，断口两端各画一个小点，不画成 0。读数行和读屏的 describe 从画图的同一份数据取：没有数就说没有数据。', wide: true },
  ],
  a11y: [
    '整张图是一个读屏元素，读「名称：第一格；第二格…」（每格用 describe 说），不进键盘焦点。',
    '描出和变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。',
    '换数据后格数变了，改指指针下面的那一格。',
    '折线的光标线和圆点在图里移动时滑到下一格（弹簧，不回弹），刚移进来时直接落在那一格；换数据时圆点跟着线走。',
  ],
  dos: [
    '读数行保持固定高度，桌面放在图上方，手机放在图下方',
    '一张图只有一根纵轴，只放一个指标或同单位的几个指标。两种单位要逐格对照时用组合图',
    '比例和数值由调用方算好、格式化好',
    'describe 和读数行从画图的同一份数据取，没有数的格说「还没有数据」',
  ],
  donts: [
    '把 soft 给折线这种旁边没有数值的图形：淡一档对浅色卡片不到 2 : 1，看不清。第二条线用 series 2 到 5；soft 只给横条、环形图、分段条，名称和数值写在旁边',
  ],
  related: ['charts', 'sparkline', 'combo-chart', 'chart-frame'],
  en: {
    title: 'LineChart',
    summary: 'Show how an amount moves over time, or compare it with the previous period. area fills softly under the line; give null for times not reached yet and the line stops there.',
    examples: {
      LineChartUsage: { title: 'Line / area chart', description: 'For a continuous trend (each hour of a day, each day of a month). The y axis starts at 0 and the grid has only three hairlines; current marks the current slot, and later slots take null so the line stops there. On desktop put a fixed-height readout above the plot. onActiveChange tells you which slot is pointed at. On first show the line draws from left to right (600ms); after that new data morphs it from its current shape (300ms), even when the number of slots changes.', touch: 'Tap a slot to select it or drag horizontally to read each slot. Release to keep the last one. Tap it again or tap outside to clear the selection. Swipe vertically to scroll the page. Use onActiveChange for a readout below the chart. Without a callback, the chart shows describe in place of the x-axis labels.' },
      LineChartCompare: { title: 'Two lines compared', description: 'Against the previous period: the line to read in the brand color, the reference one with tone="neutral"; with more than one line the legend shows above. A missing slot in the middle breaks the line, with a small dot at each end, instead of dropping to 0. The readout and describe come from the same data that is drawn: a slot without a number says so.' },
    },
    a11y: [
      'The chart is one read-only screen-reader element reading “name: first slot; second…” (each told by describe), with no keyboard focus.',
      'It draws in and morphs through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion it appears complete.',
      'When new data has a different number of slots, the chart points at the one now under the pointer.',
      'The line chart’s cursor and dots glide to the next slot while the pointer moves inside the chart (a spring without overshoot) and land directly when it enters; when the data changes the dots stay on the line.',
    ],
    dos: [
      'Keep a fixed-height readout above the chart on desktop and below it on touch screens',
      'One chart has one y axis, for a single metric or several in the same unit. Use a combo chart to compare two units slot by slot',
      'Compute and format ratios and values in the caller',
      'Take describe and the readout from the same data that is drawn, and say “no data yet” for an empty slot',
    ],
    donts: [
      'Give soft to a shape with no number beside it, such as a line: one step lighter is under 2:1 on a light card. Give the second line series 2 to 5 and keep soft for bar lists, donuts and segment bars, whose names and values are written next to them',
    ],
  },
}
