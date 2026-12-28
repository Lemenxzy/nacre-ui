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
    { fn: 'FieldVertical', title: '竖排：说明与错误', description: '标签在上；description 写在控件下方，有 error 时被替换成红字，左边和控件对齐。required 在标签前加红星。' },
    { fn: 'FieldAction', title: '标签旁的操作', description: 'action 放字段级操作（「AI 填写」），只在竖排显示；size="sm" 用在右栏与浮层（标签 12）。' },
    { fn: 'FormActionsExample', title: '表单底部按钮 FormActions', description: '内联表单（右栏、浮层、设置页）底部的「取消 + 提交」：靠右，取消一律 secondary。提交中给 loading：提交按钮转圈、不会重复提交，取消照常能点，由调用方停下这次提交；发出去就停不下来的给 cancelDisabled。hint 是按钮左边的一句提示（有未保存的修改），leading 放次要动作。整页和抽屉里固定在底部的按钮行用 FormPane。对话框的按钮行交给 Dialog 的 footer。' },
    { fn: 'FormActionsPlain', title: '不转圈的提交与不抢眼的禁用态', description: '不给 loading 时提交按钮不为转圈预留位置，和同文案的普通按钮一样宽；quietWhenDisabled 让提交在不可点时是 secondary、可点了才是主色，适合嵌在输入框底栏、空着时不抢眼的表单。' },
    { fn: 'FormActionsTable', states: true, title: '表单按钮的全部状态', description: '6 种情况 × sm、md 两档。' },
    { fn: 'FieldHorizontal', title: '横排', description: '标签在左定宽（默认 96），设置页一行一项；说明与错误落在控件列下方。' },
    { fn: 'FieldSettingRow', title: '设置行', description: 'labelWidth="flex"：标签和说明占满左边、长了换行，控件贴右。控件太宽、标签放不下 96 时改成上下排。' },
    { fn: 'FieldNarrow', title: '很窄、很长', description: '横排窄到标签旁边放不下 160 宽的控件时（默认标签宽是 272 以下），自动改成标签在上。定宽标签太长时截断，悬停看全文。' },
  ],
  a11y: [
    'NSH 没有 label-for：TextField、FixedTextField 放进来会自己读标签；别的控件要把 accessibilityLabel 写成和标签同一句。',
    '出错不只靠颜色：文字写清哪里不对，控件描红边并向读屏报「无效」，文字出现时读屏念一遍。输入框、搜索框、时间框和选择框没写 invalid 时跟着 error；一个字段里有几个控件、只错了一个时，对的那个写 invalid={false}。',
  ],
  dos: ['内联表单底部的取消与提交用 FormActions', '错误文字写怎么改（「请填写转派原因」）', '必填用星号，不写「（必填）」', 'TextField 以外的控件，accessibilityLabel 与标签一致'],
  donts: ['把说明写进占位符', '同一个表单里混用竖排与横排', '在 Field 外面手写标签与错误文字'],
  related: ['text-field', 'select', 'switch'],
  en: {
    title: 'Field',
    summary: 'One container for the label, required asterisk, description and error text; every form in the app is laid out with it. Vertical in dialogs and the right panel, horizontal on settings pages.',
    examples: {
      FieldUsage: { title: 'Usage' },
      FieldVertical: { title: 'Vertical: description and error', description: 'The label sits on top; description goes below the control and is replaced by red text, aligned with the control, when there is an error. required adds a red asterisk before the label.' },
      FieldAction: { title: 'Action next to the label', description: 'action holds a field-level action (“Fill with AI”) and only shows in the vertical layout; size="sm" is for the right panel and popovers (12pt label).' },
      FormActionsExample: { title: 'Form buttons: FormActions', description: 'Cancel and submit at the bottom of an inline form (right panel, popover, settings page): right-aligned, and cancel is always secondary. Pass loading while submitting: the submit button spins and won’t submit twice, while Cancel still works and the caller stops the submission; pass cancelDisabled when it can’t be stopped once sent. hint is a short note left of the buttons (unsaved changes) and leading holds a secondary action. For a bar fixed to the bottom of a page or drawer, use FormPane. Dialogs lay out their buttons with the Dialog footer.' },
      FormActionsPlain: { title: 'Submit without a spinner, quiet when disabled', description: 'Without loading, the submit button reserves no room for a spinner and is as wide as a plain button with the same label. quietWhenDisabled keeps submit secondary until it can be pressed, for forms embedded in a text field footer that should stay quiet while empty.' },
      FormActionsTable: { title: 'All form button states', description: '6 cases × sm and md.' },
      FieldHorizontal: { title: 'Horizontal', description: 'The label has a fixed width on the left (96 by default), one setting per row; the description and error sit under the control.' },
      FieldSettingRow: { title: 'Setting row', description: 'labelWidth="flex": the label and description fill the left and wrap, and the control sits at the right. It stacks when the control leaves the label less than 96.' },
      FieldNarrow: { title: 'Narrow and long', description: 'When a horizontal field is too narrow to leave 160 for the control (below 272 with the default label), the label moves on top. A long fixed-width label truncates and shows in full on hover.' },
    },
    a11y: [
      'NSH has no label-for: TextField and FixedTextField read the label by themselves; give other controls an accessibilityLabel that matches it.',
      'Errors don’t rely on color alone: the text says what is wrong, the control gets a red border and reports invalid to screen readers, and the text is announced when it appears. Text, search and time fields and select triggers follow error when invalid isn’t given; when a field holds several controls and only one is wrong, pass invalid={false} to the others.',
    ],
    dos: ['Use FormActions for cancel and submit at the bottom of an inline form', 'Say how to fix it in the error (“Enter a reason for reassigning”)', 'Mark required fields with an asterisk, not “(required)”', 'Match the accessibilityLabel of controls other than TextField to the label'],
    donts: ['Put the description in the placeholder', 'Mix vertical and horizontal layouts in one form', 'Hand-write labels and error text outside Field'],
  },
}
