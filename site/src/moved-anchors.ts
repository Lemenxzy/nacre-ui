/**
 * 拆页后旧地址上的锚点去了哪一页。整页别名（docs/page-aliases.ts）只能跳到一个地址，会丢锚点。
 * 图表原来全在 components/charts/，现在一种图一页；锚点名没变，写的是旧页中英文标题和组件名生成的锚点。
 */
const pages: Record<string, Record<string, string[]>> = {
  charts: {
    'column-chart': ['柱图', '实和淡', '多格与全部强调', 'column-chart', 'solid-and-light', 'many-columns-all-emphasized', 'columnchart'],
    'line-chart': ['折线--面积图', '两条线对比', 'line--area-chart', 'two-lines-compared', 'linechart'],
    'combo-chart': ['柱线双轴', '堆叠', '参考线与达标', '键盘', 'bars-and-a-line-on-two-axes', 'stacked-bars', 'reference-lines-and-targets', 'keyboard', 'combochart'],
    'donut-chart': ['环形图', '可以指向和点击的环形图', 'donut-chart', 'a-donut-to-point-at-and-press', 'donutchart', 'chartlegend'],
    'bar-list': ['横条列表', '横条与目标线', 'bar-list', 'bars-with-a-target-line', 'barlist'],
    sparkline: ['迷你趋势线', '系列色', 'sparkline', 'series-colors', 'sparkline-1'],
    'progress-ring': ['进度环', '进度环的颜色', 'progress-ring', 'ring-colors', 'progressring'],
    'chart-frame': ['加载没数据出错未就绪', 'loading-empty-failed-not-ready', 'chartframe'],
  },
}

/** 这一页的旧锚点 → 新页的 key；没有拆过的页是 undefined */
export const movedAnchors = (key: string) => pages[key]
  && Object.fromEntries(Object.entries(pages[key]).flatMap(([page, anchors]) => anchors.map((anchor) => [anchor, page])))
