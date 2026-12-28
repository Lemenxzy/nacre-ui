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
    { fn: 'SliderStep', title: '步长', description: 'min / max / step 定范围与步长，键盘每按一次走一个 step。', touch: 'min / max / step 定范围与步长，拖动时按 step 吸附。' },
    { fn: 'SliderDisabled', title: '禁用', description: '不响应拖动与键盘，降到 40% 不透明度；为什么不能拖写在旁边。', touch: '不响应拖动，降到 40% 不透明度；为什么不能拖写在旁边。' },
    { fn: 'SliderTable', states: true, wide: true, title: '全部状态', description: '最小、中间、最大 × 平常、禁用。把手到两头时和轨道的端点齐平；悬停把手的边深一档，按住、拖着再深一档。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '聚焦到滑块' },
    { keys: '← → / ↑ ↓', action: '按 step 减小 / 增大' },
    { keys: 'Home / End', action: '跳到最小 / 最大' },
  ],
  a11y: ['accessibilityLabel 必填，是滑块的读屏名；读屏把它读成可调节控件并报当前值。', '旁边显示当前值的文字，不只靠滑块位置。'],
  dos: ['seek 类用 onChangeEnd', '旁边显示当前值'],
  donts: ['要精确输入的数值（用输入框）', '只有几个离散档位（用分段）'],
  related: ['switch', 'segmented', 'text-field'],
  en: {
    title: 'Slider',
    summary: 'Drags out a continuous value within a range: volume, recording playback position. Use onChange while dragging; actions like seek that should happen only on release go in onChangeEnd.',
    examples: {
      SliderUsage: { title: 'Usage' },
      SliderSeek: { title: 'Apply on release', description: 'Dragging only updates the displayed time; the playback position jumps on release (onChangeEnd), avoiding repeated seeks mid-drag.' },
      SliderStep: { title: 'Step', description: 'min / max / step set the range and step; each key press moves one step.', touch: 'min / max / step set the range and step; dragging snaps to each step.' },
      SliderDisabled: { title: 'Disabled', description: 'Ignores dragging and the keyboard, and drops to 40% opacity; say why next to it.', touch: 'It ignores dragging and drops to 40% opacity; say why next to it.' },
      SliderTable: { title: 'All states', description: 'Minimum, middle and maximum, enabled and disabled. At either end the thumb is flush with the track; hovering darkens the thumb’s edge one step, holding or dragging one step further.' },
    },
    keyboard: ['Focus the slider', 'Decrease / increase by one step', 'Jump to the minimum / maximum'],
    a11y: ['accessibilityLabel is required and is the slider’s accessible name; screen readers read it as an adjustable control and announce the current value.', 'Show the current value as text next to it, not just through the thumb position.'],
    dos: ['Use onChangeEnd for seeking', 'Show the current value next to it'],
    donts: ['Values that need precise input (use a text field)', 'Only a few discrete steps (use a segmented control)'],
  },
}
