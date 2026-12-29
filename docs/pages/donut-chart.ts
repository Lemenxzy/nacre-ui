import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'donut-chart',
  title: '环形图 DonutChart',
  summary: '几类各占多少，圆心放总数。旁边配 ChartLegend 图例，或者用 labels 把名称和占比写在环外；可以指向、点击，也能和旁边的列表联动。',
  status: 'experimental',
  components: ['DonutChart', 'ChartLegend'],
  usage: { fn: 'DonutUsage', title: '环形图', description: '几类的占比（渠道分布）。圆心放总数，旁边用 ChartLegend 一类一行列色点、名称、占比、个数；要强调的那段 tone="brand"，同方向次一级再加 soft，其余用 series 或 neutral；几段都不给颜色时按默认系列色依次取。环和图例用同一个 active：指着哪边，两边的同一类都亮，其余的变淡，圆心换成它。段数多、要看清每一段时用下面的 labels。换数据时每段按 key 从原来的角度走到新角度（300ms）：删掉的段在原处收到 0，换了顺序的段在旧位置收掉、同时在新位置长出来，途中始终是完整的一圈。' },
  examples: [
    { fn: 'DonutPickUsage', title: '可以指向和点击的环形图', description: '给 labels 后图占满容器，每段的名称和占比写在环外；小于 4% 的不写，超过 8 段或放不下时改成清单，段数不限。指着一段它抬起、其余变淡，圆心换成它的占比；onOpen 打开这一类。要和旁边的列表联动时，两边用同一个 active。', wide: true },
  ],
  keyboard: [
    { keys: 'Tab', action: '环停一次，给了 onOpen 的图例和清单再停一次：落在亮着的那一行，没有就是上次停的那一行' },
    { keys: '← → ↑ ↓', action: '能指向时：移到上一段、下一段；在图例和清单里用上下键换行' },
    { keys: 'Home / End', action: '移到第一段、最后一段，或第一行、最后一行' },
    { keys: 'Return', action: '给了 onOpen 的环形图和图例：打开选中的那一段或一行' },
    { keys: 'Esc', action: '焦点在图上、正指着时取消指向；图在对话框、抽屉、气泡里时，图最多用掉一下，再按就关外面那层；亮着的是固定住的（只给 active、不给 onActiveChange），图一下也不占。图上面还开着别的层，先关那一层' },
  ],
  a11y: [
    '环是一个读屏元素（describe 说每一段）；能指向时进键盘焦点，读选中那一段的值、占比和第几段。',
    '指向时其余的段降到 40%，150ms 淡出淡入，名称和数值不变淡；圆心占固定高度，换字不跳。',
    '描出和变形用原生动画值驱动 Canvas，播放时 JS 不逐帧重画；减少动态效果时直接画完。',
  ],
  dos: [
    '同一类在每张图里用同一种颜色：报表作者选过的给 color，没选的不给，图会自动取色并避开已选的；自己排的几类用 series',
    '环形图和图例的 active 由外面给时，onActiveChange 报一次就当场照着改一次；要晚，也要在用户下一次指向或按键之前改完。晚过了头，移开后可能还有一项亮着，再指一下别的、移开就灭；也可能指着却不亮，比如移开后的清空还没改完就又指回同一项，移开再指一次就好。外面改选成图没报过的一项，用户没再指、点或按键，图就不换掉它；换了数据、别的一项到了不动的指针下面也不换，指针移进另一项才换。没答应的那一项，焦点或指针还在图上时外面自己又选了它，失焦或移开时会被清掉',
    '图例的行给了 onOpen 才点得了。手机上没有指向，只给 onActiveChange 时点了没有反应，要两个都给',
    '点开一类后要固定住它，就留着 active、撤下 onActiveChange：亮着的那一项算外面选的，图不再清它，按 Esc 直接关图所在的那一层',
  ],
  donts: [
    '用品牌色画所有类别（品牌色只给要强调的那一档）',
    '比较大小相近的几类（差几个百分点在环上看不出来，用横条）',
  ],
  related: ['charts', 'bar-list', 'progress-ring', 'chart-frame'],
  en: {
    title: 'DonutChart',
    summary: 'Shares across a few categories, with the total in the middle. Put a ChartLegend beside it, or write names and shares outside the ring with labels; it can be pointed at, pressed, and linked with a list.',
    examples: {
      DonutUsage: { title: 'Donut chart', description: 'Shares across a few categories (chats by channel). Put the total in the middle and a ChartLegend beside it, one row per category with dot, name, share, and count; tone="brand" for the segment to emphasize, add soft for the next one in the same direction, and series or neutral for the rest; when no segment has a color they take the default series colors in order. Give the ring and the legend the same active: point at either side and that category lights up on both, the rest fade, and the middle switches to it. With many segments, or when each must be read, use labels as below. New data moves each segment, matched by key, from its old angle to the new one (300ms): a removed segment shrinks to 0 where it was, a reordered one shrinks at its old place while it grows at the new one, and the ring stays whole throughout.' },
      DonutPickUsage: { title: 'A donut to point at and press', description: 'With labels the chart fills its container and writes each name and share outside the ring; shares under 4% are left out, and past 8 segments or in tight space it switches to a list, with no limit on segments. The segment you point at lifts, the rest fade and the center shows its share; onOpen opens it. To link it with a list beside it, give both the same active.' },
    },
    keyboard: [
      'The ring is one stop, and a legend or list with onOpen is one more: it lands on the lit row, or on the row you left',
      'When it can be pointed at: move to the previous or next segment; in a legend or list, Up and Down move between rows',
      'Move to the first or last segment, or to the first or last row',
      'With onOpen on the ring or the legend: open the selected segment or row',
      'Stop pointing, while the chart has the focus; in a dialog, drawer or popover the chart uses Esc at most once, and the next press closes that layer. When the lit item is pinned (active without onActiveChange), the chart does not use Esc at all. A layer open above the chart closes first',
    ],
    a11y: [
      'The ring is one screen-reader element (describe tells each segment); when it can be pointed at it takes focus and reads the selected segment’s value, share and position.',
      'Pointing dims the other segments to 40%, fading over 150ms; names and values stay as they are. The center keeps its height, so changing text does not jump.',
      'It draws in and morphs through a native animated value the Canvas reads, so JS does not redraw each frame; with reduced motion it appears complete.',
    ],
    dos: [
      'Keep one color per category across charts: pass color when the author chose one and leave it out otherwise; the chart then picks colors that avoid the chosen ones; for categories you lay out yourself, use series',
      'When you control active on a donut or a legend, apply each onActiveChange right away, or at least before the next pointer move or key press. Later than that, an item can stay lit after the pointer leaves, until you point at another one and leave; or an item can stay unlit under the pointer, for example when you point at it again before the clear from leaving it was applied, until you leave and point again. When you select a key the chart did not report, the chart keeps it until people point, click or press a key. New data that puts another item under a still pointer does not count; moving into another item does. If you turned a key down and then select it yourself while the pointer or the focus is still on the chart, leaving or losing focus clears it',
      'Legend rows can be tapped only when onOpen is set. There is no pointing on a phone, so with onActiveChange alone a tap does nothing: pass both',
      'To pin a segment after it is opened, keep active and drop onActiveChange: the lit one now counts as yours, the chart no longer clears it, and Esc goes straight to the layer the chart is in',
    ],
    donts: [
      'Paint every category in the brand color (it is for the one to emphasize)',
      'Compare categories of similar size (a few points are hard to see on a ring; use a bar list)',
    ],
  },
}
