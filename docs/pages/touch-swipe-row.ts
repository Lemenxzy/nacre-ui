import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'touch-swipe-row',
  device: 'touch',
  title: '左滑行 SwipeRow',
  summary: '手机列表里左滑露出尾部动作的行：动作按钮从右缘盖上来，行身只让出头像那一截。只绑水平拖动，竖向手势照常交给列表滚动；同一时刻只开一行。',
  status: 'experimental',
  components: ['SwipeRow', 'closeSwipeRows'],
  usage: { fn: 'SwipeRowUsage', wide: true, title: '左滑露出动作', description: '向左滑过按钮总宽的一半松手就展开，否则弹回；展开后点按钮先收起再执行。点另一行、滚动列表、点已展开行的内容都会收起当前行。' },
  examples: [
    { fn: 'SwipeRowOpen', wide: true, title: '三种底色与不能用的动作', description: '第一行传 defaultOpen，挂上就是展开的，三个按钮依次是灰、主题色和红，按住变深一档。第二行往左滑，「结束」传了 disabled，变淡、按不动。' },
  ],
  keyboard: [],
  a11y: [
    '动作同时以读屏自定义动作的形式提供，名字取 label，不依赖手势。',
    '收起时按钮层对读屏隐藏，外接键盘也走不到；展开后才进入读屏树。',
    '行身自己带 role="button" 和读屏名，名字写清是哪一位。',
  ],
  dos: [
    '把列表的 onScrollDragStart 接到 closeSwipeRows()，滚动时收起展开的行',
    '行自己的点按先调 closeSwipeRows()，返回 true 就只收起、不进详情',
    '动作不超过三个，破坏性的放最右',
    'shift 取行首到文字起点再留出边距，行身只让出头像',
    '底色由外面的卡片或页面给，行身不另铺一层',
  ],
  donts: ['把唯一的操作入口放在左滑里（同一动作在详情或长按菜单里也要能到）', '给 SwipeRow 的 children 再套横向滚动'],
  related: ['list', 'dropdown-menu'],
  en: {
    title: 'Swipe row SwipeRow',
    summary: 'A phone list row that reveals trailing actions on a left swipe: the buttons slide in over the right edge and the row body only moves out of the way of its leading avatar. It binds horizontal drags only, so vertical gestures still scroll the list, and only one row is open at a time.',
    examples: { SwipeRowUsage: { title: 'Swipe to reveal actions', description: 'Release past half of the total button width to open; otherwise the row springs back. Pressing a button closes the row and then runs the action. Swiping another row, scrolling the list, or tapping an open row’s content closes it.' },
      SwipeRowOpen: { title: 'Three tones and an unavailable action', description: 'The first row passes defaultOpen and starts open. Its buttons are gray, the brand color and red, each a step darker while pressed. Swipe the second row to the left: End is disabled, so it is dimmed and can’t be pressed.' },
    },
    a11y: [
      'The actions are also exposed as screen reader custom actions named by label, so they don’t depend on the gesture.',
      'While closed, the button layer is hidden from screen readers and out of reach of an external keyboard. It enters the tree once the row is open.',
      'Give the row body role="button" and a name that says whose row it is.',
    ],
    dos: [
      'Wire the list’s onScrollDragStart to closeSwipeRows() so scrolling closes an open row',
      'Call closeSwipeRows() first in the row’s own press handler and stop if it returns true, so the press only closes',
      'Keep to three actions or fewer, destructive on the right',
      'Set shift to the distance from the row start to the text start plus a margin, so the row body only gives up its avatar',
      'Let the card or page behind supply the background instead of filling the row body',
    ],
    donts: ['Make a swipe the only way to reach an action (it must also be in the detail or a long press menu)', 'Put a horizontal scroller inside SwipeRow'],
  },
}
