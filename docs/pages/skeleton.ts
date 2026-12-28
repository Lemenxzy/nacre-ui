import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'skeleton',
  title: '骨架 Skeleton',
  summary: '首屏加载的占位块（fill-strong 底、脉动，减少动效时不脉动）：尺寸和圆角由 class 给，按数据算的宽度用 style 给，拼成和真实内容一样的形状，数据到了不跳。加载很快结束时不该闪一下骨架：delayed 让它挂上后先透明 SKELETON_DELAY（300ms）。',
  status: 'stable',
  components: ['Skeleton', 'SkeletonRows'],
  usage: { fn: 'SkeletonUsage', title: '用法', description: '一个 Skeleton 是一块：用 h-* / w-* 给出和真实文字行一样的高宽。' },
  examples: [
    { fn: 'SkeletonListRow', title: '列表行', description: '头像用 rounded-full，标题与副行一长一短；行高与真实 ListRow 相同。' },
    { fn: 'SkeletonCard', title: '卡片', description: '指标卡的标题、数值、环比各占一块，卡片外框照常画。', wide: true },
    { fn: 'SkeletonRowsBlock', title: '成组的整块 SkeletonRows', description: '记录卡、候选项、提单卡还没到：variant="block"，height 给真实卡片的高度，gap 给真实列表的间距；圆角跟着高度走，56 起和 Card 一样，更矮的按列表行。整组一起脉动。delayed 让它挂上后先透明 300ms，点「重新加载」重新挂上。' },
    { fn: 'SkeletonRowsMedia', title: '图标加两行字', description: 'variant="media"：通知是方形图标，会话列表是圆形头像并给固定行高（和真实行同高、行间不留空），通话分组没有前导图。' },
    { fn: 'SkeletonRowsLines', title: '标题加两行', description: 'variant="lines"：知识库条目这类标题、一行短说明、一行正文。' },
    { fn: 'SkeletonLoading', title: '加载切换', description: '首次加载出骨架，数据到了换成真实内容；占位和内容同高，切换不跳。' },
  ],
  a11y: ['骨架块不进读屏树。SkeletonRows、PanelLoading 自己报「加载中…」和忙；自己用 Skeleton 拼的，在外框上写 accessible、accessibilityLabel 和 accessibilityState={{ busy: true }}。'],
  dos: ['行高、列宽与真实内容相同', '只在首屏（没有旧数据时）用骨架', '一屏的骨架行数和真实内容差不多，只画可视区以内的', '加载态过 SKELETON_DELAY 才出骨架（delayed，或自己的状态用 delayed(when)）', '一组灰条由外层容器统一脉动，灰条传 pulse={false}', '成组的整块、图标加两行字、标题加两行用 SkeletonRows，形状不同的再拿 Skeleton 拼'],
  donts: ['翻页、刷新时整块换成骨架（保留旧数据，给 loading）', '骨架块用品牌色或自定义动画', '加载超过几秒还只有骨架（给错误或重试）'],
  related: ['empty-state', 'table', 'stat-card'],
  en: {
    title: 'Skeleton',
    summary: 'A placeholder block for first-load content (fill-strong fill, pulsing; no pulse with reduced motion). Size and corner radius come from class, widths computed from data from style, so the blocks take the shape of the real content and nothing jumps when data arrives. A load that ends quickly should not flash a skeleton: delayed keeps it transparent for SKELETON_DELAY (300ms) after it mounts.',
    examples: {
      SkeletonUsage: { title: 'Usage', description: 'One Skeleton is one block: give it the same height and width as the real text line with h-* / w-*.' },
      SkeletonListRow: { title: 'List row', description: 'The avatar uses rounded-full; the title and subtitle are one long, one short. The row height matches a real ListRow.' },
      SkeletonCard: { title: 'Card', description: 'The stat card’s title, value and change each get a block; the card frame is drawn as usual.' },
      SkeletonRowsBlock: { title: 'Grouped blocks with SkeletonRows', description: 'Record cards, candidates or ticket cards still loading: variant="block", height matches the real card and gap matches the real list spacing; the radius follows the height, the same as Card from 56 up and a list row below 48. The whole group pulses together. delayed keeps it transparent for 300ms after it mounts; Reload mounts it again.' },
      SkeletonRowsMedia: { title: 'Icon with two lines', description: 'variant="media": notifications use a square icon, the chat list uses a round avatar with a fixed row height (same as the real row, no gap between rows), and call groups have no leading image.' },
      SkeletonRowsLines: { title: 'Title with two lines', description: 'variant="lines": a title, a short meta line and a line of body text, as in knowledge base entries.' },
      SkeletonLoading: { title: 'Loading transition', description: 'The first load shows a skeleton, replaced by real content when data arrives; placeholder and content are the same height, so nothing jumps.' },
    },
    a11y: ['Skeleton blocks are not in the accessibility tree. SkeletonRows and PanelLoading report “Loading…” and busy themselves; for a layout built from Skeleton, put accessible, accessibilityLabel and accessibilityState={{ busy: true }} on its container.'],
    dos: ['Match the row height and column width of the real content', 'Use skeletons only on first load (when there is no previous data)', 'Show about as many skeleton rows as the real content fills, and only what is in view', 'Show the skeleton only after SKELETON_DELAY of loading (delayed, or delayed(when) for your own state)', 'Let one container pulse a group of bars, with pulse={false} on each bar', 'Use SkeletonRows for grouped blocks, icon-with-two-lines rows and title-with-two-lines rows; build other shapes from Skeleton'],
    donts: ['Swap the whole block for a skeleton on paging or refresh (keep the old data and show loading)', 'Use brand colors or custom animation on skeleton blocks', 'Show only a skeleton after several seconds of loading (show an error or retry)'],
  },
}
