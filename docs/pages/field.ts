import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'field',
  title: '表单字段 Field',
  summary: '标签、必填星号、说明、错误文字的统一容器，全应用的表单只用它排。竖排用在对话框与右栏，横排用在设置页。',
  status: 'stable',
  components: ['Field', 'FormActions'],
  usage: { fn: 'FieldUsage', title: '用法' },
  examples: [
    { fn: 'FieldVertical', title: '竖排：说明与错误', description: '标签在上；description 写在控件下方，有 error 时被替换成警示图标 + 红字。required 在标签前加红星。' },
    { fn: 'FieldAction', title: '标签旁的操作', description: 'action 放字段级操作（「AI 填写」），只在竖排显示；size="sm" 用在右栏与浮层（标签 11pt）。' },
    { fn: 'FormActionsExample', title: '表单底部按钮 FormActions', description: '内联表单（右栏、浮层、设置页）底部的「取消 + 提交」：靠右，取消一律 secondary，提交文案、提交中、禁用都可传；hint 是按钮左边的一句提示（有未保存的修改），leading 放次要动作。整页和抽屉里固定在底部的按钮行用 FormPane。对话框的按钮行交给 Dialog 的 footer。' },
    { fn: 'FormActionsPlain', title: '不转圈的提交与不抢眼的禁用态', description: '不给 loading 时提交按钮不为转圈预留位置，和同文案的普通按钮一样宽；quietWhenDisabled 让提交在不可点时是 secondary、可点了才是主色，适合嵌在输入框底栏、空着时不抢眼的表单。' },
    { fn: 'FieldHorizontal', title: '横排', description: 'labelWidth="flex" 时长标签换行，开关贴右。默认标签在左定宽（默认 96），设置页一行一项；说明与错误落在控件列下方。' },
  ],
  a11y: [
    'NSH 没有 label-for：控件自己的 accessibilityLabel 要写成和标签同一句。',
    '错误文字带警示图标，不只靠控件红边表示出错；控件同时传 invalid。',
  ],
  dos: ['内联表单底部的取消与提交用 FormActions', '错误文字写怎么改（「请填写转派原因」）', '必填用星号，不写「（必填）」', '控件的 accessibilityLabel 与标签一致'],
  donts: ['把说明写进占位符', '同一个表单里混用竖排与横排', '在 Field 外面手写标签与错误文字'],
  related: ['text-field', 'select', 'switch'],
  en: {
    title: 'Field',
    summary: 'One container for the label, required asterisk, description and error text; every form in the app is laid out with it. Vertical in dialogs and the right panel, horizontal on settings pages.',
    examples: {
      FieldUsage: { title: 'Usage' },
      FieldVertical: { title: 'Vertical: description and error', description: 'The label sits on top; description goes below the control and is replaced by a warning icon and red text when there is an error. required adds a red asterisk before the label.' },
      FieldAction: { title: 'Action next to the label', description: 'action holds a field-level action (“Fill with AI”) and only shows in the vertical layout; size="sm" is for the right panel and popovers (11pt label).' },
      FormActionsExample: { title: 'Form buttons: FormActions', description: 'Cancel and submit at the bottom of an inline form (right panel, popover, settings page): right-aligned, cancel is always secondary, and the submit label, busy and disabled states are configurable; hint is a short note left of the buttons (unsaved changes) and leading holds a secondary action. Dialogs lay out their buttons with the Dialog footer. For a bar fixed to the bottom of a page or drawer, use FormPane.' },
      FormActionsPlain: { title: 'Submit without a spinner, quiet when disabled', description: 'Without loading, the submit button reserves no room for a spinner and is as wide as a plain button with the same label. quietWhenDisabled keeps submit secondary until it can be pressed, for forms embedded in a text field footer that should stay quiet while empty.' },
      FieldHorizontal: { title: 'Horizontal', description: 'Set labelWidth="flex" for a wrapping label and a trailing switch. Fixed-width labels default to 96pt and align help with the control.' },
    },
    a11y: [
      'NSH has no label-for: give the control an accessibilityLabel that matches the label.',
      'Error text carries a warning icon, so errors aren’t shown by the control’s red border alone; also pass invalid to the control.',
    ],
    dos: ['Use FormActions for cancel and submit at the bottom of an inline form', 'Say how to fix it in the error (“Enter a reason for reassigning”)', 'Mark required fields with an asterisk, not “(required)”', 'Match the control’s accessibilityLabel to the label'],
    donts: ['Put the description in the placeholder', 'Mix vertical and horizontal layouts in one form', 'Hand-write labels and error text outside Field'],
  },
}
