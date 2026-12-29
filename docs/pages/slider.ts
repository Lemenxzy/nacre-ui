import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'slider',
  title: '滑条 Slider',
  summary: '在一段范围里拖出一个连续数值：音量、录音播放进度。拖动中走 onChange，seek 这类只在松手时做的走 onChangeEnd。',
  status: 'stable',
  components: ['Slider'],
  usage: { fn: 'SliderUsage', title: '用法' },
  examples: [
    { fn: 'SliderSeek', title: '松手才生效', description: '拖动时只更新显示的时间，松手（onChangeEnd）才跳转播放位置，避免拖动中反复 seek。' },
    { fn: 'SliderMarks', title: '标记', description: 'marks 在轨道上标出几处位置，比如录音里命中的问题，分中性、警示、出错，颜色不同，越严重的越高。按一下标记，把手跳到它那里，调用 onChange 和 onMarkPress，跳转写在 onMarkPress 里；没给 onMarkPress 时才调用 onChangeEnd，两个不会都调用。从标记上开始拖，和平常一样；按住标记往上或往下移出滑条再松手，就是取消。按住还没拖起来时，和取消时，一个回调都不调用。标记左右各 12 都算按在它上面，靠两头的往里多让一些，合起来一样是 24；挨在一起时算最近的，一样近算严重的，一样严重算 marks 里排在最后的。指针到了哪个标记旁，哪个就变深，停半秒，上面写出它的 label，按下去就跳到它。标记不进 Tab；滑条聚焦时按 ⌥← / ⌥→ 逐个跳，和按标记一样。旁边要另列一份清单，写明每一处是什么、在哪一刻，每一条都能点进去。', touch: 'marks 在轨道上标出几处位置，比如录音里命中的问题，分中性、警示、出错，颜色不同，越严重的越高。点一下标记，滑块跳到它那里，调用 onChange 和 onMarkPress，跳转写在 onMarkPress 里；没给 onMarkPress 时才调用 onChangeEnd，两个不会都调用。从标记上开始拖，和平常一样。标记左右各 22 都算点在它上面，靠两头的往里多让一些，合起来一样是 44；挨在一起时算离手指最近的，一样近算严重的，一样严重算 marks 里排在最后的。手指按住时，会跳到的那个变深，手指上方写着它的 label；松手才跳。横着滑开就是接着拖滑条，往上或往下滑出滑条就是取消，两种都不跳到标记，名字收起。按住还没拖起来时，和取消时，一个回调都不调用。滑条上面留出约 90，不够高时名字会翻到手指下面，被手挡住。旁边要另列一份清单，写明每一处是什么、在哪一刻，每一条都能点进去。' },
    { fn: 'SliderStep', title: '步长', description: 'min / max / step 定范围与步长，键盘每按一次走一个 step。', touch: 'min / max / step 定范围与步长，拖动时按 step 吸附。' },
    { fn: 'SliderDisabled', title: '禁用', description: '不响应拖动与键盘，降到 40% 不透明度；为什么不能拖写在旁边。', touch: '不响应拖动，降到 40% 不透明度；为什么不能拖写在旁边。' },
    { fn: 'SliderTable', states: true, wide: true, title: '全部状态', description: '最小、中间、最大 × 平常、禁用。把手到两头时和轨道的端点齐平；悬停把手的边深一档，按住、拖着再深一档。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到滑块' },
    { keys: '← → / ↑ ↓', action: '按 step 减小 / 增大' },
    { keys: 'Home / End', action: '跳到最小 / 最大' },
    { keys: '⌥← / ⌥→', action: '有标记时，跳到上一个 / 下一个标记；到头了不动' },
  ],
  a11y: ['accessibilityLabel 必填，是滑块的读屏名；读屏把它读成可调节控件并报当前值。', '旁边显示当前值的文字，不只靠滑块位置。', '读屏念标记时先念中性、警示，最后念出错，不按位置先后；每个标记的 label 要写明在哪一刻。指针停在标记旁、手指按住标记时，写出来的也是这句，读屏不会多念一遍。按 ⌥← / ⌥→ 跳过去以后，读屏会念一遍它的 label。'],
  dos: ['seek 类用 onChangeEnd', '旁边显示当前值', '有标记时，页面自己在旁边列一份清单：每一处一行，写明是什么、在哪一刻，每行都能点进去，一处不漏。标记挨得近，按不满 24（手机 44）时，靠它兜底', '给不足命中区的标记，四样都要有：页面上的那份清单；键盘能逐个走到（⌥← / ⌥→）；按下之前写出会跳到哪一处（指针停在旁边，手机是按住还没松手）；完全叠在一起时跳到最严重的那处，一样严重的跳到 marks 里排在最后的那处。后三样滑条已经做好，清单要页面来做'],
  donts: ['要精确输入的数值（用输入框）', '只有几个离散档位（用分段）'],
  related: ['switch', 'segmented', 'text-field'],
  en: {
    title: 'Slider',
    summary: 'Drags out a continuous value within a range: volume, recording playback position. Use onChange while dragging; actions like seek that should happen only on release go in onChangeEnd.',
    examples: {
      SliderUsage: { title: 'Usage' },
      SliderSeek: { title: 'Apply on release', description: 'Dragging only updates the displayed time; the playback position jumps on release (onChangeEnd), avoiding repeated seeks mid-drag.' },
      SliderMarks: { title: 'Marks', description: 'marks points out places on the track, such as issues found in a recording, as neutral, warning or error: each has its own color, and the more severe, the taller. Pressing a mark moves the thumb there and calls onChange, then onMarkPress, where the jump belongs. onChangeEnd is called only when onMarkPress is not given, never both. Dragging that starts on a mark works like any other drag; moving up or down off the slider before releasing cancels it. No callback runs while a mark is held and not yet dragged, or when the press is cancelled. A press within 12 points of a mark counts as pressing it, and a mark near either end reaches further inwards, so its area is still 24 wide; when marks sit close together it goes to the nearest one, to the more severe one at equal distance, and to the last one in marks when they are equally severe. Point near a mark and it darkens; rest there for half a second and its label shows above it, so it is clear where a press would go. Marks are not in the Tab order; with the slider focused, ⌥← / ⌥→ step through them, the same as pressing one. Also list what each one is and when it happens, and let each entry open its place.', touch: 'marks points out places on the track, such as issues found in a recording, as neutral, warning or error: each has its own color, and the more severe, the taller. Tapping a mark moves the thumb there and calls onChange, then onMarkPress, where the jump belongs. onChangeEnd is called only when onMarkPress is not given, never both. Dragging that starts on a mark works like any other drag. A tap within 22 points of a mark counts as tapping it, and a mark near either end reaches further inwards, so its area is still 44 wide; when marks sit close together it goes to the nearest one, to the more severe one at equal distance, and to the last one in marks when they are equally severe. While a finger rests on a mark, the one it would go to darkens and its label shows above the finger. The jump happens on release. Sliding sideways carries on as a normal drag, and sliding up or down off the slider cancels; either way the label goes away and nothing jumps to the mark. No callback runs while a mark is held and not yet dragged, or when the press is cancelled. Leave about 90 points free above the slider: without the room, the label flips below and the finger covers it. Also list what each one is and when it happens, and let each entry open its place.' },
      SliderStep: { title: 'Step', description: 'min / max / step set the range and step; each key press moves one step.', touch: 'min / max / step set the range and step; dragging snaps to each step.' },
      SliderDisabled: { title: 'Disabled', description: 'Ignores dragging and the keyboard, and drops to 40% opacity; say why next to it.', touch: 'It ignores dragging and drops to 40% opacity; say why next to it.' },
      SliderTable: { title: 'All states', description: 'Minimum, middle and maximum, enabled and disabled. At either end the thumb is flush with the track; hovering darkens the thumb’s edge one step, holding or dragging one step further.' },
    },
    keyboard: ['Focus the slider', 'Decrease / increase by one step', 'Jump to the minimum / maximum', 'With marks, go to the previous / next one; nothing happens past the last'],
    a11y: ['accessibilityLabel is required and is the slider’s accessible name; screen readers read it as an adjustable control and announce the current value.', 'Show the current value as text next to it, not just through the thumb position.', 'Screen readers read neutral marks first, then warnings, then errors, not in track order, so each mark’s label must say when it happens. The same label shows when the pointer rests near the mark or a finger holds it, and is not read a second time. After ⌥← / ⌥→ jumps to a mark, screen readers announce its label.'],
    dos: ['Use onChangeEnd for seeking', 'Show the current value next to it', 'With marks, list them next to the slider yourself: one row per place, saying what it is and when it happens, every row opens its place, and none is left out. It is the way in when marks sit too close together for a full 24-point target (44 on touch)', 'Marks without a full target need all four: that list; every mark reachable from the keyboard (⌥← / ⌥→); the place a press would go to named before it happens (when the pointer rests nearby, or on touch while the finger is still down); and, where marks sit exactly on top of each other, a press that goes to the most severe one, or to the last one in marks when they are equally severe. The slider does the last three; the list is up to the page'],
    donts: ['Values that need precise input (use a text field)', 'Only a few discrete steps (use a segmented control)'],
  },
}
