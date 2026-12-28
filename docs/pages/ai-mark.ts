import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'ai-mark',
  title: 'AI 图标 AiMark',
  summary: '七个点组成的图标，专门表示 AI。静止时是中性色的六角；思考、查资料、输出时变换队形并带颜色；完成拼成对勾，失败拼成叉。',
  status: 'stable',
  components: ['AiMark'],
  usage: { fn: 'AiMarkUsage', title: '六种状态', description: 'rest（默认）静止；think 在六角、三角、聚拢三种队形间转换，聚拢到位时中心点闪一下，亮度再传给外圈；search 中心点左右扫，扫过的点亮起后慢慢冷却，身后留一串渐暗的点；write 逐点排成三行文字，刚写出的最亮；done 拼成对勾，fail 拼成叉，播一次后停住。rest 和 fail 用 color（默认 muted-foreground）。工作时主角点和刚亮起的点用语义色 ai，其余点用 ai-dot，done 全部用 ai，都不随主题色变。size 同 Icon，默认 16。图形是本库自有的，没有上游组件参照。' },
  examples: [
    { fn: 'AiMarkSequence', title: '按进度换状态', description: '同一个 AiMark 换 state，就从当前队形平滑过渡到新队形。直接以某个状态挂载时，从静止的六角出发。' },
    { fn: 'AiMarkInButtons', title: '放在按钮里', description: '静止时作为图标传给 icon，工作时传给 loadingIcon 替换转圈，把按钮给的 color 也传进去，换图标时颜色才接得上。Button 和 IconButton 的用法相同，按钮照旧不可再点、读屏报忙碌。' },
    { fn: 'AiMarkChat', title: '和 AI 对话的入口', description: '打开以后是和 AI 一来一回的对话，用图标 ai-chat，选中时换 ai-chat-filled。点一下就生成、说明内容来自 AI 的，仍用 ai。两个入口挨在一起时靠图形分得开。' },
  ],
  a11y: [
    '默认不进读屏树（装饰）；图标单独表达含义时传 accessibilityLabel，think、search、write 时同时报忙碌。',
    '正在做什么、成功还是失败由旁边的文字说明，不能只靠图标；这段文字可以用 ShimmerText。',
    '减少动态效果时直接显示该状态的静止队形，颜色不变。应用进入后台（最小化、被完全遮住、隐藏）时动画停下，回到可见再播。',
  ],
  dos: ['只表示与 AI 有关的事', '打开对话用图标 ai-chat，其余 AI 入口和来源标记用 ai', '同一块区域只让一个图标在动', '分不清在思考还是查资料时用 think'],
  donts: ['当普通加载图标用', '把 ai、ai-dot 色用在文字、按钮底色、标签或描边上'],
  related: ['icon', 'button', 'icon-button', 'motion'],
  en: {
    title: 'AiMark',
    summary: 'A mark made of seven dots, used only for AI. A neutral hexagon at rest; the dots change formation in color while thinking, searching and writing, then form a check when done or a cross on failure.',
    examples: {
      AiMarkUsage: { title: 'Six states', description: 'rest (default) is still; think moves between a hexagon, a triangle and a cluster, and each time the dots gather the center flashes and passes its light outward; search sweeps the center dot from side to side, and the dots it passes light up and cool slowly, leaving a fading trail; write lays the dots out as three lines of text, the newest one brightest; done forms a check and fail a cross, each playing once and then holding. rest and fail use color (muted-foreground by default). While working, the leading dot and dots that have just lit up use the semantic color ai and the others ai-dot; done is all ai. None of them follow the brand color. size works as on Icon, 16 by default. The mark is this library’s own; there is no upstream component to follow.' },
      AiMarkSequence: { title: 'Following progress', description: 'Change state on the same AiMark and it moves smoothly from its current formation to the new one. Mounted directly in a state, it starts from the resting hexagon.' },
      AiMarkInButtons: { title: 'Inside buttons', description: 'Pass it to icon at rest and to loadingIcon to replace the spinner while working. Hand over the button’s color as well, so the color carries on when the icons swap. Button and IconButton work the same way: the button still ignores presses and reads as busy.' },
      AiMarkChat: { title: 'Opening a chat with AI', description: 'Use the ai-chat icon, and ai-chat-filled when selected, for an entry that opens a back-and-forth conversation. One-press generation and marks that say content came from AI keep using ai. Side by side, the shapes tell the two apart.' },
    },
    a11y: [
      'Not in the accessibility tree by default (decorative); pass accessibilityLabel when the icon carries meaning on its own, and think, search and write are then exposed as busy too.',
      'Say what is happening, and whether it worked, in text next to it; don’t rely on the icon alone; ShimmerText suits that text.',
      'With Reduce Motion it shows the still formation of each state, in the same colors. The animation stops while the app is in the background (minimized, fully covered or hidden) and plays again when it is visible.',
    ],
    dos: ['Use it only for things related to AI', 'Use the ai-chat icon for opening a chat, and ai for every other AI entry and source mark', 'Keep one moving icon per area', 'Use think when you can’t tell thinking from searching'],
    donts: ['Use it as a generic loading icon', 'Use the ai or ai-dot color for text, button fills, tags or borders'],
  },
}
