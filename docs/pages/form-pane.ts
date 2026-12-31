import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'form-pane',
  title: '表单版面 FormPane',
  summary: '一屏放不下的表单：正文滚动，操作行固定在底部。抽屉表单和整页表单共用它，操作行里放 FormActions。',
  status: 'experimental',
  components: ['FormPane'],
  usage: { wide: true, fn: 'FormPageUsage', title: '整页表单', description: 'variant 默认 page：字段和按钮行收成同一列居中。下面还有内容没露出来时，操作行上缘出一条分隔线，滚到底就没有。未保存提示写在 FormActions 的 hint，在按钮左边，出现时按钮不动。' },
  examples: [
    { wide: true, fn: 'FormDrawerUsage', title: '抽屉表单', description: 'variant="drawer"：字段靠左、间距收紧；header 放 DrawerHeader，note 是保存前要知道的后果。busy 为真时抽屉关不掉：Esc、点外面不报 onDismiss，返回和关闭都禁用，存完恢复。' },
    { fn: 'FormPaneNarrow', title: '很窄、很长', description: '窄到 280：note 写不下就换行；hint 只占按钮左边剩下的地方，放不下时截断，悬停看全文，按钮不动。' },
  ],
  a11y: [
    '保存中提交按钮报「正在忙」，焦点留在原处；抽屉头部的返回、上一条、下一条和关闭报「已禁用」。',
    '保存发出去就停不下来的，保存时给 FormActions 传 cancelDisabled：放开会让人以为取消成功了。',
    'hint 出现时读屏会读出来。',
  ],
  dos: ['按钮用 FormActions size="md"', '没有改动时给 submitDisabled、cancelDisabled', '只读时 footer 放一个「关闭」，或不给'],
  donts: ['短表单用它（用 Dialog）', '在正文里再套一层纵向滚动', '提交按钮放进正文，跟着滚走'],
  related: ['drawer', 'field', 'form-group', 'dialog'],
  en: {
    title: 'FormPane',
    summary: 'For forms that don’t fit on one screen: the body scrolls and the actions stay at the bottom. Drawer forms and full-page forms share it, with FormActions in the footer.',
    examples: {
      FormPageUsage: { title: 'Full-page form', description: 'variant defaults to page: the fields and the actions share one centered column. A divider appears above the actions while more content is below, and goes away at the end. Put the unsaved note in FormActions’ hint: it sits left of the buttons, which don’t move when it appears.' },
      FormDrawerUsage: { title: 'Drawer form', description: 'variant="drawer" aligns the fields to the left with tighter spacing. Put DrawerHeader in header, and in note what the user should know before saving. While busy is true the drawer can’t be closed: Escape and outside presses don’t reach onDismiss, and Back and Close are disabled until the save finishes.' },
      FormPaneNarrow: { title: 'Narrow and long', description: 'At 280 wide, note wraps when it doesn’t fit. hint only takes the space left of the buttons: it is truncated when it doesn’t fit, shows in full on hover, and the buttons don’t move.' },
    },
    a11y: [
      'While saving, the submit button is announced as busy and keeps the focus. Back, Previous, Next and Close in the drawer header are announced as disabled.',
      'If a save can’t be stopped once it is sent, pass cancelDisabled to FormActions while saving: leaving Cancel enabled suggests it worked.',
      'Screen readers announce hint when it appears.',
    ],
    dos: ['Use FormActions with size="md"', 'Pass submitDisabled and cancelDisabled while nothing has changed', 'For a read-only form, put a single Close button in footer, or leave it out'],
    donts: ['Use it for a short form (use Dialog)', 'Nest another vertical scroll area in the body', 'Put the submit button in the body, where it scrolls away'],
  },
}
