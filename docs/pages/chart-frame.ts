import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'chart-frame',
  title: '图表状态 ChartFrame',
  summary: '包在任何一种图外面，加载、没数据、出错、未就绪时占同一块地方，页面不跳。',
  status: 'experimental',
  components: ['ChartFrame'],
  usage: { fn: 'ChartFrameUsage', title: '加载、没数据、出错、未就绪', description: 'ChartFrame 包住任何一种图，几种状态占同一块地方，切换时页面不跳。出错可以重试；empty 是查过了没有数据，pending 是数据还没生成，用 description 说清什么时候能看到。换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据。', wide: true },
  examples: [],
  dos: [
    '换筛选、刷新时已经有图，保持 ready，图会从旧数据变到新数据',
    '没数据和未就绪分开写：未就绪用 description 说清什么时候能看到',
  ],
  donts: [
    '每次刷新都切回 loading（图会闪一下）',
  ],
  related: ['charts', 'empty-state', 'skeleton'],
  en: {
    title: 'ChartFrame',
    summary: 'Wrap any chart in it so that loading, empty, failed and not ready take the same space and the page does not jump.',
    examples: {
      ChartFrameUsage: { title: 'Loading, empty, failed, not ready', description: 'ChartFrame wraps any chart; every state takes the same space, so the page does not jump. A failure can be retried; empty means there is no data, pending means it has not been produced yet, and description says when it will be. When a filter changes or data refreshes, stay on ready so the chart morphs from the old data to the new.' },
    },
    dos: [
      'Stay on ready when a filter changes or data refreshes, so the chart morphs from the old data to the new',
      'Keep empty and not ready apart, and use description to say when the data will be there',
    ],
    donts: [
      'Go back to loading on every refresh (the chart flashes)',
    ],
  },
}
