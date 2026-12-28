import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'form-group',
  title: '分组设置 FormGroup',
  summary: '桌面设置页的分组卡：一组设置装进一张平面卡，卡上可带小标题、卡下可带说明；卡里一行一项，行间细线。手机端用 TouchGroup / TouchRow。',
  status: 'experimental',
  components: ['FormGroup', 'FormRow'],
  usage: { fn: 'FormGroupUsage', title: '用法' },
  examples: [
    { fn: 'FormGroupLayout', title: '长标签、说明与错误', description: '标签用常规字重，说明跟在标签下面；长标签换行，行尾控件不被压缩、仍贴右。error 替换 description。' },
    { fn: 'FormGroupNarrow', title: '窄到 240', description: '标签和控件并排放得下时不变，放不下时控件换到标签下面。' },
    { fn: 'FormGroupContent', title: '整行内容与高亮', description: 'content 替换标签列与控件列；给了 label 时标签与说明画在内容上方，不给时必须给 accessibilityLabel。highlighted 为真时叠一层高亮底，从别处跳过来时指给人看是哪一项；何时去掉由调用方定。' },
  ],
  a11y: [
    '行的标签由 Field 排，TextField 自动继承标签作读屏名；其余控件的 accessibilityLabel 写成和标签同一句。',
    '只有整行内容、没有标签的行，用 accessibilityLabel 给这一组内容起名。',
  ],
  dos: ['一组只放同一件事的设置', '说明写在标签下面，一句话讲清楚', '行尾控件之间间距 12'],
  donts: ['在卡里再套卡', '给设置行挂 onPress', '把弹窗挂在卡里面（卡会裁掉弹窗）'],
  related: ['card', 'field', 'list', 'tooltip'],
  en: {
    title: 'FormGroup',
    summary: 'Grouped cards for desktop settings pages: a group of settings sits in one flat card, with an optional title above and a hint below; one setting per row, with a hairline between rows. Use TouchGroup / TouchRow on touch.',
    examples: {
      FormGroupUsage: { title: 'Usage' },
      FormGroupLayout: { title: 'Long labels, descriptions and errors', description: 'Labels use regular weight and the description sits under the label. Long labels wrap and the trailing control keeps its width and stays on the right. error replaces description.' },
      FormGroupNarrow: { title: 'As narrow as 240', description: 'Label and control stay side by side while they fit; when they don’t, the control moves below the label.' },
      FormGroupContent: { title: 'Full-width content and highlight', description: 'content replaces the label and control columns. With a label, the label and description sit above the content; without one, pass accessibilityLabel. highlighted lays a highlight over the row, to point out one setting after a jump from elsewhere; the caller decides when to clear it.' },
    },
    a11y: [
      'Field lays out the label, and TextField takes it as its accessible name; give other controls an accessibilityLabel that matches the label.',
      'A row with only full-width content names the content with accessibilityLabel.',
    ],
    dos: ['Keep one topic per group', 'Write the description under the label in one sentence', 'Space trailing controls 12 apart'],
    donts: ['Nest a card inside the card', 'Make a settings row pressable', 'Mount a dialog inside the card (the card clips it)'],
  },
}
