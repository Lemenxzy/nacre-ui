import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'bar-list',
  title: '横条 BarList',
  summary: '一类一行的横条，用来看分布、比排名，名称长也放得下。给 target 会画一条贯穿全部行的目标线，没达标的行换警示色。',
  status: 'experimental',
  components: ['BarList'],
  usage: { fn: 'BarListUsage', title: '横条列表', description: '每行名称、底轨上的条、条末端的数值、行尾一列。数值总写在条外（前景色）：条里写字在各皮肤的品牌色上对比度保证不了，条右侧留了放数值的位置，到 100% 也放得下。tone：要强调的那一档 brand，同方向次一级再加 soft，其余 neutral，不好的档 warning / destructive。', wide: true },
  examples: [
    { fn: 'BarTargetUsage', title: '横条与目标线', description: 'target 画一条贯穿全部行的目标线。没达标的行条换警示色，数值前加 ▼（应当更高）或 ▲（应当更低），不只靠颜色。换了名次时整行滑到新位置。给 onOpen 后每行可以点。', wide: true },
    { fn: 'BarTargetValueUsage', title: '只标没达标的数值', description: '看板上几张图放在一起时，整条换警示色太抢眼：missed: \'value\' 只让数值和记号变红，条保持自己的颜色。旁边已经说清楚时用 legend={false} 收起图例。', wide: true },
  ],
  keyboard: [
    { keys: 'Tab', action: '给了 onOpen 时：整份横条只停一次，再按就离开；往回走停在上次那一行' },
    { keys: '↑ ↓', action: '移到上一行、下一行，到头不绕回去' },
    { keys: 'Home / End', action: '移到第一行、最后一行' },
    { keys: 'Return', action: '给了 onOpen 时：打开选中的那一行' },
    { keys: 'Esc', action: '焦点在图上、正指着时取消指向；图在对话框、抽屉、气泡里时，图最多用掉一下，再按就关外面那层；亮着的是固定住的（只给 active、不给 onActiveChange），图一下也不占。图上面还开着别的层，先关那一层' },
  ],
  a11y: [
    '每行一个读屏元素（「满意 30.8% 4」），有目标线时读出达标还是没达标；给了 onOpen 才进键盘焦点。',
    '指向时其余的条降到 40%，150ms 淡出淡入，名称和数值不变淡；读数行占固定高度，换字不跳。',
    '条的长短用原生变换过渡 300ms（软落定）；减少动态效果时直接落位。',
    '换数据后指针下面没有行了就取消指向，读数回到默认。',
  ],
  dos: [
    '比例和数值由调用方算好、格式化好',
    '判断达标时会去掉乘除算出来的尾差，例如 (1 - 95 / 100) * 100 对 5 算正好达标。保证对的范围是金额到万亿、精确到分，比例精确到 0.01%；更细的差不保证精度。数特别小时先换单位，1.9 纳秒传 1.9，不传 0.0000000019',
  ],
  donts: [
    '用品牌色画所有类别（品牌色只给要强调的那一档）',
    '自己用 View 拼底轨或进度条当图',
  ],
  related: ['charts', 'donut-chart', 'combo-chart', 'progress'],
  en: {
    title: 'BarList',
    summary: 'One bar per row, for a distribution or a ranking, with room for long names. Give it a target to draw one line through all the rows; rows that miss it turn to the alert color.',
    examples: {
      BarListUsage: { title: 'Bar list', description: 'Each row has a name, a bar on a track, its value at the bar’s end and a trailing column. The value always sits outside the bar in the foreground color: text inside the bar cannot keep its contrast on every skin’s brand color, so the track leaves room on the right and the value fits even at 100%. tone: brand for the one to emphasize, add soft for the next one in the same direction, neutral for the rest, warning / destructive for the bad ones.' },
      BarTargetUsage: { title: 'Bars with a target line', description: 'target draws one line through all the rows. Rows that miss it turn to the alert color and get ▼ (should be higher) or ▲ (should be lower) before the value, so color is not the only sign. When the order changes, whole rows slide to their new place. With onOpen each row can be pressed.' },
      BarTargetValueUsage: { title: 'Mark only the values that miss', description: 'On a dashboard with several charts, whole bars in the alert color draw too much attention. missed: \'value\' turns only the value and its mark red and leaves the bars in their own color. Use legend={false} when the page already explains the target.' },
    },
    keyboard: [
      'With onOpen: the whole list is one stop, and the next press leaves it; coming back lands on the row you left',
      'Move to the previous or next row, without wrapping',
      'Move to the first or last row',
      'With onOpen: open the selected row',
      'Stop pointing, while the chart has the focus; in a dialog, drawer or popover the chart uses Esc at most once, and the next press closes that layer. When the lit item is pinned (active without onActiveChange), the chart does not use Esc at all. A layer open above the chart closes first',
    ],
    a11y: [
      'Each row is one element (“Satisfied 30.8% 4”) and, with a target, says whether it meets it; rows take focus only with onOpen.',
      'Pointing dims the other bars to 40%, fading over 150ms; names and values stay as they are. The readout line keeps its height, so changing text does not jump.',
      'Bars change length with a native transform over 300ms (soft settle); with reduced motion they jump into place.',
      'With no row left under the pointer after a data change, pointing clears and the readout returns to its default.',
    ],
    dos: [
      'Compute and format ratios and values in the caller',
      'The target check ignores the rounding residue of computed numbers, so (1 - 95 / 100) * 100 exactly meets a target of 5. They are exact for amounts up to trillions with two decimals and for ratios to 0.01%; anything finer is not guaranteed. Change the unit for very small numbers: pass 1.9 nanoseconds as 1.9, not 0.0000000019',
    ],
    donts: [
      'Paint every category in the brand color (it is for the one to emphasize)',
      'Build tracks or bars out of Views yourself',
    ],
  },
}
