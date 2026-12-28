import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'progress-ring',
  title: '进度环 ProgressRing',
  summary: '一个比例，例如解决率、目标完成度。大环圆心写百分比，小环放在文字旁边。',
  status: 'experimental',
  components: ['ProgressRing'],
  usage: { fn: 'ProgressRingUsage', title: '进度环', description: '一个比例（解决率、目标完成度）。换值时从原位置过渡 300ms。环自己不写字：大环圆心写百分比、旁边写名称，小环把名称和数值都写在旁边。' },
  examples: [
    { fn: 'ProgressRingTones', title: '进度环的颜色', description: '默认 brand；达标 success，没达标 warning，超限 destructive，不参与比较的 neutral。' },
  ],
  a11y: [
    '只读 accessibilityLabel，数值要写进去。',
    '描出和变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。',
  ],
  dos: [
    '超过 100% 时在圆心写真实的数，环停在一整圈',
  ],
  donts: [
    '表示几类的占比（用环形图）',
    '表示正在加载、还要多久（用进度条）',
  ],
  related: ['charts', 'donut-chart', 'progress', 'stat-card'],
  en: {
    title: 'ProgressRing',
    summary: 'One ratio, such as a resolution rate or progress to a goal. Large rings carry the percentage in the middle, small ones sit beside text.',
    examples: {
      ProgressRingUsage: { title: 'Progress ring', description: 'One ratio (resolution rate, progress to a goal). A new value moves from where it was over 300ms. The ring writes no text of its own: a large one has the percentage in the middle and its name beside it, a small one has both beside it.' },
      ProgressRingTones: { title: 'Ring colors', description: 'brand by default; success when the target is met, warning when it is not, destructive when over the limit, neutral when it takes no part in the comparison.' },
    },
    a11y: [
      'It reads only accessibilityLabel, so put the value in it.',
      'It draws in and morphs through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion it appears complete.',
    ],
    dos: [
      'Past 100%, write the real number in the middle; the ring stays full',
    ],
    donts: [
      'Show shares across categories (use a donut)',
      'Show loading or time left (use Progress)',
    ],
  },
}
