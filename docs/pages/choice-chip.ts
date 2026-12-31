import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'choice-chip',
  title: '选择芯片 ChoiceChip',
  summary: '一组可多选的短选项，做成圆角芯片：反馈原因、兴趣标签。读作 checkbox，空格切换；选中显示淡底和勾，按下只变底色不缩放。',
  status: 'experimental',
  components: ['ChoiceChip'],
  usage: { fn: 'ChoiceChipUsage', title: '用法', description: '每个选项一枚，checked 与 onChange(checked) 受控，和 CheckBox / CheckRow 的回调一致；一组用 flex-row flex-wrap gap-1.5 排开。label 是芯片上的字，也是读屏名。' },
  examples: [
    { fn: 'ChoiceChipStates', title: '尺寸与状态', description: 'xs 24 放在表单里的一组原因，sm 28（默认）独立成行；未选是描边 + 次级字，选中是淡底和勾，按下再深一档；disabled 压到 40%、不响应，原因写在这组旁边。', touch: '手机上默认高度为 xs 28、sm 32，圆角跟随主题，点击区补到 44；未选是描边 + 加号，选中是淡底、点缀色描边和勾；disabled 压到 40%。' },
  ],
  keyboard: [
    { keys: 'Tab', action: '每枚芯片是一个停点' },
    { keys: 'Space', action: '切换勾选' },
  ],
  a11y: [
    '读作 checkbox，读屏名是 label，勾选态读 checked / not checked；禁用读 disabled。',
    '选中时加号缩小淡出，勾在原位放大淡入。取消时换回加号，相邻选项不动。',
  ],
  dos: ['一组可以多选的短选项（2–8 个字）', '选项多时折行排开', '和提交按钮一起用在表单里'],
  donts: ['当筛选条件用（用 FilterChip）', '一组只能选一个（用 Segmented 或 RadioRow）', '立即生效的开关（用 Switch）', '放长句子'],
  related: ['checkbox', 'tag', 'filter'],
  en: {
    title: 'ChoiceChip',
    summary: 'A set of short options where several can be picked, drawn as rounded chips: feedback reasons, interest tags. Reads as a checkbox and toggles with Space; the checked chip shows a checkmark on a subtle tint, and pressing only changes the fill, without scaling.',
    examples: {
      ChoiceChipUsage: { title: 'Usage', description: 'One chip per option, controlled with checked and onChange(checked), the same callback as CheckBox / CheckRow; lay a set out with flex-row flex-wrap gap-1.5. label is the text on the chip and its screen reader name.' },
      ChoiceChipStates: { title: 'Sizes and states', description: 'xs 24 for a set of reasons inside a form, sm 28 (default) on a row of its own; unchecked is an outline with secondary text, checked adds a checkmark on a subtle tint, one step darker while pressed; disabled drops to 40% and ignores presses, with the reason next to the group.', touch: 'On phones the default heights are 28 (xs) and 32 (sm). Corners follow the theme. The tap target is at least 44. Unselected shows an outline and a plus, selected a tint, an accent outline and a check; disabled drops to 40%.' },
    },
    keyboard: ['Each chip is one stop', 'Toggle'],
    a11y: [
      'Reads as a checkbox named by label, reporting checked / not checked, and disabled when disabled.',
      'On selection the plus shrinks and fades as a check grows into place. Clearing the chip brings the plus back. Neighboring options stay put.',
    ],
    dos: ['A set of short options where several can be picked (one to three words)', 'Wrap onto more rows when there are many', 'Use it in a form with a submit button'],
    donts: ['Use it as a filter (use FilterChip)', 'Allow only one choice (use Segmented or RadioRow)', 'Settings that apply immediately (use Switch)', 'Put long sentences in it'],
  },
}
