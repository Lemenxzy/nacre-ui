import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'progress',
  title: '进度条 Progress',
  summary: 'Progress 表示任务进度。额度、评分分布等只读占比用 RatioBar。',
  status: 'experimental',
  components: ['Progress', 'RatioBar', 'SegmentBar'],
  usage: { fn: 'ProgressUsage', title: '用法', description: 'value / max 给进度（max 默认 100），accessibilityLabel 写在做什么；横向撑满父容器，上面一行文字写「第 3 / 8 项」这类具体说明。' },
  examples: [
    { fn: 'RatioReading', title: '只读比例', description: '参照 HTML meter（https://developer.mozilla.org/docs/Web/HTML/Element/meter）：表示一个范围内的量，不表示任务进度。原生接口没有 meter 角色，读屏提供名称和百分比；不接受键盘调节。阈值、语气和旁边的文案由调用方决定：success 表示安全、生效中，warning、destructive 表示临界与超限。它自己不写字，旁边必须写着名称和数值；指着时提示里说名称和精确到 0.1% 的比例。' },
    { fn: 'RatioTable', states: true, wide: true, title: '只读比例：全部样子', description: '每种颜色、两档粗细、空的和满的。brand 和 success 用深一档的 -strong，细条在浅色轨道上也看得清；带 soft 的淡一档对轨道不到 3:1，旁边的数值不能省。有量就露出一点，0% 只剩轨道。' },
    { fn: 'SegmentComposition', title: '分段条 SegmentBar', description: '一个总量由哪几块组成（macOS 存储空间条、预算条）：段宽按 value 占合计的比例，段间 2pt 底色缝，下面一行图例（色点、段名、text）。单一比例用 RatioBar，任务进度用 Progress。要强调的一段 tone="brand"，也算在内、但次一级的再加 soft，不计入的 tone="neutral"。指着一段时提示里说名称、值和占比；legend={false} 时旁边要另外写出每一段。' },
    { fn: 'SegmentStates', title: '分段条：数据多少', description: 'value 为 0 的段不画、图例照列；合计为 0 只画空轨。段多了图例换行；再窄的段也露出 2pt，指着能读出数。' },
    { fn: 'ProgressSizes', title: '尺寸', description: 'sm 2pt（默认）放在对话框、卡片里一行文字下面；md 4pt 给单独一块的上传、导出。', touch: '手机上 sm 4pt（默认）、md 6pt（iOS 进度条），轨道深一档，户外光线下也看得出。' },
    { fn: 'ProgressIndeterminate', title: '不定进度', description: 'indeterminate：不知道总量（等服务端、排队）时整条缓慢呼吸，不画具体进度；减少动态效果时静止。知道总量就别用。' },
  ],
  a11y: [
    'role="progressbar"，读 accessibilityLabel 和百分比；不定进度读「忙碌」，不读数值。',
    'RatioBar、SegmentBar 是只读文字：RatioBar 读名称和百分比，SegmentBar 一次读完每一段。都不进键盘焦点。',
    '进度变化有 150ms 过渡；减少动态效果时直接落位，不定进度不呼吸。',
  ],
  dos: ['几秒以上、能数清步数的任务（自检、批量导出）', '旁边用文字写清做到第几项', 'accessibilityLabel 写在做什么（「环境自检」），看得见的说明写在上面一行'],
  donts: ['一两秒就完成的请求（用按钮的 loading）', '首屏加载占位（用 Skeleton）', '知道总量时用 indeterminate', '自己写 h-0.5 bg-secondary 的进度条'],
  related: ['skeleton', 'button', 'dialog'],
  en: {
    title: 'Progress',
    summary: 'Progress shows task completion. Use RatioBar for read-only shares such as remaining credit or the distribution of ratings.',
    examples: {
      RatioReading: { title: 'Read-only ratio', description: 'Like HTML meter (https://developer.mozilla.org/docs/Web/HTML/Element/meter), this shows a bounded quantity, not task completion. NSH exposes the name and percentage as static text; there are no adjustment keys. Callers choose thresholds, tones and visible labels: success means safe or in effect, warning and destructive mean close to the limit and over it. It writes no text of its own, so its name and value must sit beside it; pointing at it shows the name and the ratio to 0.1%.' },
      RatioTable: { title: 'Read-only ratio: every look', description: 'Each color, both thicknesses, empty and full. brand and success use the darker -strong step so a thin bar stays clear on a light track; one step lighter with soft is under 3:1 against the track, so the value beside it cannot be left out. Any amount shows a sliver; 0% is the bare track.' },
      SegmentComposition: { title: 'SegmentBar', description: 'What a total is made of (the macOS storage bar, a budget bar): each segment is as wide as its share of the sum, with a 2pt gap between segments and a legend below (dot, name, text). Use RatioBar for a single ratio and Progress for a task. tone="brand" for the segment to emphasize, add soft for one that counts but ranks below it, and tone="neutral" for one that does not count. Pointing at a segment shows its name, value and share; with legend={false} write every segment out beside the bar.' },
      SegmentStates: { title: 'SegmentBar: how much data', description: 'A segment of 0 is not drawn but stays in the legend; a total of 0 leaves the empty track. The legend wraps when there are many, and even the narrowest segment shows 2pt and can be pointed at for its number.' },
      ProgressUsage: { title: 'Usage', description: 'value / max give the progress (max is 100 by default), and accessibilityLabel says what is happening; it fills its parent’s width. Put the specifics (“Item 3 of 8”) in a line of text above it.' },
      ProgressSizes: { title: 'Sizes', description: 'sm, 2pt (the default), goes under a line of text in dialogs and cards; md, 4pt, is for a standalone upload or export.', touch: 'On phones sm is 4 pt (default) and md 6 pt, like the iOS progress view, with a darker track that stays visible outdoors.' },
      ProgressIndeterminate: { title: 'Indeterminate', description: 'indeterminate: when the total is unknown (waiting on the server, in a queue), the whole bar breathes slowly without showing a specific amount; it stays still with reduced motion. Don’t use it when the total is known.' },
    },
    a11y: [
      'role="progressbar", reading accessibilityLabel and the percentage; when indeterminate it reads “busy” and no value.',
      'RatioBar and SegmentBar are read-only text: RatioBar reads its name and percentage, SegmentBar reads every segment in one go. Neither takes keyboard focus.',
      'Progress changes transition over 150ms; with reduced motion it jumps into place, and the indeterminate bar does not breathe.',
    ],
    dos: ['Tasks that take more than a few seconds and have countable steps (self-check, bulk export)', 'Say which item it is on in text next to it', 'Make accessibilityLabel say what is happening (“Environment self-check”), and write the visible line above the bar'],
    donts: ['Requests that finish in a second or two (use a button’s loading)', 'First-load placeholders (use Skeleton)', 'Use indeterminate when the total is known', 'Hand-write an h-0.5 bg-secondary progress bar'],
  },
}
