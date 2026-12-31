import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'sparkline',
  title: '迷你趋势线 Sparkline',
  summary: '放在数字旁边的一小段走势，没有坐标轴，末尾一个点是最新值。给 labels 后可以指着看每一点的时间和数值。',
  status: 'experimental',
  components: ['Sparkline'],
  usage: { fn: 'SparklineUsage', title: '迷你趋势线', description: '放在数字旁边看走势：没有坐标轴，纵向按数据撑满，末尾一个点是最新值。给 labels 就能指向，时间和数值浮在线的上方，不占布局；线贴着卡片上沿时用 readout="below"。快到上限给 tone="warning"，已经超了给 destructive，只是陪衬时 neutral。读屏先读 accessibilityLabel，把数和走势写进去。换数据直接重画，不变形。', touch: '给了 labels 后，时间和数值显示在线下方。点一下停在那一格，横拖逐格查看，松手停在最后一格。再点同一格或图外收起。竖滑滚动页面。' },
  examples: [
    { fn: 'SparklineSeries', title: '系列色', description: '几类并排时用 series（1 到 5），和同一页环形图、折线图里的同一类对得上。折线、环形图的段、横条、图例、只读占比都收 series；给了它就不看 tone。要和看板使用同一种自定义颜色，给 color，写法同 BarList，优先于 series 和 tone。' },
  ],
  keyboard: [
    { keys: '← →', action: '给了 labels 时：读上一点、下一点' },
    { keys: 'Home / End', action: '移到第一点、最后一点' },
    { keys: 'Esc', action: '焦点在线上、正指着时取消指向' },
  ],
  a11y: [
    '没给 labels 时只读 accessibilityLabel，数值要写进去；给了 labels 时读出每一点的时间和数值，手机上也读。',
  ],
  dos: [
    '数字写在旁边，线只用来看走势',
    '同一列里的几条线用一样的宽高和点数',
  ],
  donts: [
    '用来比较两个指标的大小：每条线都按自己的数据撑满',
  ],
  related: ['charts', 'line-chart', 'stat-card'],
  en: {
    title: 'Sparkline',
    summary: 'A small trend beside a number: no axes, a dot on the latest value. With labels, each point can be pointed at to read its time and value.',
    examples: {
      SparklineUsage: { title: 'Sparkline', description: 'Next to a number to show its trend: no axes, scaled to the data, a dot on the latest value. Use tone="warning" when it nears a limit, destructive once it is past it, and neutral when it is only context. Screen readers start with accessibilityLabel, so put the number and the trend in it. With labels it can be pointed at: the time and value float above the line without taking space; use readout="below" when the line sits at the top edge of a card. New data redraws it without a morph.', touch: 'With labels, the time and value appear below the line. Tap a slot to select it or drag horizontally to read each slot. Release to keep the last one. Tap it again or tap outside to clear the selection. Swipe vertically to scroll the page.' },
      SparklineSeries: { title: 'Series colors', description: 'For several categories side by side use series (1 to 5), so each one matches the same category in a donut or line chart on the page. Lines, donut segments, bars, legends and read-only ratios all take series; it wins over tone. To match a custom dashboard color, pass color as in BarList. It overrides both series and tone.' },
    },
    keyboard: [
      'With labels: read the previous or next point',
      'Move to the first or last point',
      'Stop pointing, while the line has the focus',
    ],
    a11y: [
      'Without labels it reads only accessibilityLabel, so put the value in it; with labels it reads the time and value of each point, on touch too.',
    ],
    dos: [
      'Write the number beside it; the line only shows the trend',
      'Give the lines in one column the same size and number of points',
    ],
    donts: [
      'Compare the size of two metrics with it: each line is scaled to its own data',
    ],
  },
}
