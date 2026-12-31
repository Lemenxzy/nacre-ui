import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'combo-chart',
  title: '组合图 ComboChart',
  summary: '报表用的组合图：柱、折线、堆叠、双轴、参考线和图上的数值都在里面。指针、方向键和读屏都能逐格查看全部系列，图例可以显示或隐藏一个系列。',
  status: 'experimental',
  components: ['ComboChart'],
  usage: { fn: 'ComboDualUsage', title: '柱线双轴', description: '数量看柱、比率看折线，逐格对照。柱读左轴，折线读右轴，图例写清各自的单位和左右。指着一格，读数写出全部系列的值、和 compare 那一期比多了还是少了、离目标差多少。点图例显示或隐藏一个系列，刻度按还在的重算，它管着的参考线跟着变淡。换数据时从此刻的形状变到新形状。', wide: true, touch: '点一下停在那一格，横拖逐格查看，松手停在最后一格。再点同一格或图外收起。竖滑滚动页面。读数固定在图下方。选了 readout="none" 时由页面显示。' },
  examples: [
    { fn: 'ComboStackedUsage', title: '堆叠', description: 'stacked 把同单位、可以相加的系列堆成一摞，读数第一行是合计，参考线比的也是合计。有负数时，正数从 0 往上叠、负数从 0 往下叠，合计是相抵后的数，在柱上用一道横线标出来。默认每一处只标最高、最低和最新的数值；valueLabels="all" 每个都标，挤不下的自动不写；导出或投屏时用。', wide: true },
    { fn: 'ComboReferenceUsage', title: '参考线与达标', description: 'references 在指定数值处画线，右侧牌子写名称和数值，数据都在线以下时线仍然看得见。goal 说数据应当在线上方还是下方：没达标的柱换警示色，折线的点画成红圈，图例里各有说明。zone 给没达标的一侧铺一层淡底。', wide: true },
    { fn: 'ComboCurrentUsage', title: '停在当前这一格', description: 'current 是没指着图时看的那一格，例如「现在」，或播放到的那一格：底色停在这里，横轴上的字加粗，图上只写这一格的数值，挤不下的不写。指着别的格先看那一格，移开后回来。readout="dock" 把读数固定在图下方；readout="none" 不写读数，页面按 onActiveChange 写在自己的位置。tickCount 定纵轴写几个刻度，图矮得放不下时少写几个；参考线的 tag 定牌子上的字。', wide: true },
  ],
  keyboard: [
    { keys: 'Tab', action: '图例停一次，图停一次。读数表顶替图例时，整张表也只停一次' },
    { keys: '← →', action: '在图上：从正在看的那一格读上一格、下一格；读数表顶替图例时，焦点在表的行上也能用。在图例上：移到前一项、后一项' },
    { keys: '↑ ↓', action: '在图例或读数表的行上：移到前一项、后一项' },
    { keys: 'Home / End', action: '在图上移到第一格、最后一格，在图例上移到第一项、最后一项' },
    { keys: 'Space / Return', action: '在图例上：显示或隐藏这个系列，最后一个关不掉' },
    { keys: 'Esc', action: '焦点在图上、正指着时取消指向；图在对话框、抽屉、气泡里时，图最多用掉一下，再按就关外面那层；亮着的是固定住的（只给 active、不给 onActiveChange），图一下也不占。图上面还开着别的层，先关那一层' },
  ],
  a11y: [
    '图是一个键盘焦点，逐格读出全部可见系列的值、单位、同期对比和离目标差多少，缺数据的格读「暂无数据」。图例每一项是一个开关；有数据的系列都关掉时，图上写「暂无数据」，图例留着，点回来就恢复。',
    '指向时那一格铺一层底色，折线上出现圆点；读数占固定高度，换字不跳。',
    '描出和变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。',
  ],
  dos: [
    '刻度想写得短（「1k」）就给 tick，它只管刻度；format 会连读数和图上的数值一起改',
    '单个指标或同单位的多个指标使用一根纵轴。只有用户需要逐项对照两种单位，且横轴为相同时间格或一一对应的报表行，两侧刻度、图例与读数都清晰时，才使用双轴，例如数量与比率、数量与时长。',
    '柱线图的柱从零起，有负数时往下长，读左轴，折线读右轴。两侧标清指标、单位和范围，刻度线对齐。满意度等有界百分比固定为 0–100%。一侧有负数时，两侧的 0 仍在同一条线上：上限定为 0、只看亏损的一侧，遇到另一侧有正数，0 以上也会留出高度；要让 0 顶到最上面，就分成两张图。用形状和文字说明系列归属，不用两轴的高度或交点判断数值大小。指针、键盘和读屏都能逐格查看所有可见系列的值、单位及可用的同期对比。缺值标明暂无数据，折线在缺值处断开。',
    '超过两种单位、归属不清或空间不足时，分图或分段展示。旧配置保留全部原始数据并提示展示方式变化。仅同单位且可以相加的系列允许堆叠。',
    '读数图里自带，不用在上方另放一行',
    '合计、同期对比和目标判断会去掉乘除算出来的尾差，例如 (1 - 95 / 100) * 100 对 5 算正好达标。保证对的范围是金额到万亿、精确到分，比例精确到 0.01%；更细的差不保证精度。数特别小时先换单位，1.9 纳秒传 1.9，不传 0.0000000019',
  ],
  donts: [
    '两种单位只是看走势、不用逐格对照，却画成双轴（分成两张图）',
    '把单位不同或不能相加的系列堆在一起（满意度、平均时长）',
    '把 soft 给折线这种旁边没有数值的图形：淡一档对浅色卡片不到 2 : 1，看不清。第二条线用 series 2 到 5；soft 只给横条、环形图、分段条，名称和数值写在旁边',
  ],
  related: ['charts', 'column-chart', 'line-chart', 'bar-list', 'chart-frame'],
  en: {
    title: 'ComboChart',
    summary: 'The chart for reports, with bars, lines, stacks, two axes, reference lines and value labels. Pointer, arrow keys and screen readers step through every series, and the legend shows or hides each one.',
    examples: {
      ComboDualUsage: { title: 'Bars and a line on two axes', description: 'Amounts as bars, a ratio as a line, compared slot by slot. Bars read on the left axis and the line on the right one; the legend names each unit and side. Point at a slot and the readout gives every series, the change from the compare period, and the distance to the target. Press a legend item to show or hide a series: the ticks fit what is left, and reference lines that belonged to it fade. New data morphs from the current shape.', touch: 'Tap a slot to select it or drag horizontally to read each slot. Release to keep the last one. Tap it again or tap outside to clear the selection. Swipe vertically to scroll the page. The readout stays below the plot unless the page supplies its own with readout="none".' },
      ComboStackedUsage: { title: 'Stacked bars', description: 'stacked piles up series that share a unit and can be added. The readout starts with the total, and reference lines are compared with the total. With negative values, positives pile up from 0 and negatives pile down from it; the total is the net amount, marked with a short line across the bar. By default only the highest, lowest and latest values are written; valueLabels="all" writes every one that fits, for exports and big screens.' },
      ComboReferenceUsage: { title: 'Reference lines and targets', description: 'references draws a line at a value with a tag on the right, and keeps it in view even when all the data is below it. goal says whether data belongs above or below: bars that miss it turn to the alert color, line points get a red ring, and the legend explains both. zone tints the side that misses.' },
      ComboCurrentUsage: { title: 'Resting on the current slot', description: 'current is the slot shown while nobody points at the chart, such as “now” or the slot a playback has reached: the tint rests there, its x label turns bold and only its values are written on the chart, leaving out any that do not fit. Pointing at another slot shows that one first, and the chart returns when the pointer leaves. readout="dock" keeps the readout under the chart; readout="none" leaves it out, so the page can write it elsewhere from onActiveChange. tickCount sets how many ticks the y axes write, fewer when the chart is too short for them, and tag on a reference sets the words on its tag.' },
    },
    keyboard: [
      'The legend is one stop and the chart is another. A readout table that stands in for the legend is one stop too',
      'On the chart: read the slot before or after the one being read; this also works on the rows of a readout table that stands in for the legend. On the legend: move to the item before or after',
      'On a legend item or a row of the readout table: move to the one before or after',
      'Move to the first or last slot on the chart, or to the first or last item on the legend',
      'On a legend item: show or hide that series; the last one stays on',
      'Stop pointing, while the chart has the focus; in a dialog, drawer or popover the chart uses Esc at most once, and the next press closes that layer. When the lit item is pinned (active without onActiveChange), the chart does not use Esc at all. A layer open above the chart closes first',
    ],
    a11y: [
      'The chart is one keyboard stop that reads every visible series slot by slot: value, unit, change from the compare period and distance to the target; a slot without data reads “No data”. Each legend item is a switch; when every series with data is off, the chart says “No data” and the legend stays, so it can be switched back.',
      'Pointing tints the slot and puts dots on the lines; the readout keeps its height, so changing text does not jump.',
      'It draws in and morphs through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion it appears complete.',
    ],
    dos: [
      'For short ticks such as “1k”, give the axis tick, which changes the ticks only; format changes the readout and the values on the chart as well',
      'Use one y axis for a single metric or several metrics in the same unit. Use two axes only when people need to compare two units item by item, the x axis has the same time slots or matching report rows, and the ticks, legend and readout are clear on both sides: an amount and a ratio, or an amount and a duration.',
      'In a bar and line chart, bars start at zero (negative values go down from it) and read on the left axis; the line reads on the right one. Label the metric, unit and range on both sides and align the grid. Bounded percentages such as satisfaction stay at 0–100%. When either side has negative values, both zeros stay on one line: a side capped at 0 to show losses only still gets room above zero if the other side has positive values. Use two charts when zero must sit at the very top. Show which axis a series belongs to with shape and words, and never compare values by height or crossings across axes. Pointer, keyboard and screen reader can all step through every visible series with its value, unit and available comparison. Missing values say “No data”, and the line breaks there.',
      'With more than two units, unclear ownership or too little space, split the chart or show it in sections. Old configurations keep all their original data and tell people that the presentation changed. Stack only series that share a unit and can be added.',
      'The chart brings its own readout, so do not add another above it',
      'Totals, comparisons and target checks ignore the rounding residue of computed numbers, so (1 - 95 / 100) * 100 exactly meets a target of 5. They are exact for amounts up to trillions with two decimals and for ratios to 0.01%; anything finer is not guaranteed. Change the unit for very small numbers: pass 1.9 nanoseconds as 1.9, not 0.0000000019',
    ],
    donts: [
      'Use two axes when people only look at two trends and do not compare them slot by slot (make two charts)',
      'Stack series with different units or that cannot be added, such as satisfaction or average durations',
      'Give soft to a shape with no number beside it, such as a line: one step lighter is under 2:1 on a light card. Give the second line series 2 to 5 and keep soft for bar lists, donuts and segment bars, whose names and values are written next to them',
    ],
  },
}
