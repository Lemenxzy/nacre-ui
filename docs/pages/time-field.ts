import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'time-field',
  title: '时间输入 TimeField',
  summary: '以 24 小时制分段编辑小时和分钟，可以先空着。用于免打扰时段、上下班时间和日期筛选。',
  status: 'experimental',
  components: ['TimeField'],
  usage: { fn: 'TimeFieldUsage', title: '用法' },
  examples: [
    { fn: 'TimeFieldStates', title: '没填、出错、只读、禁用', description: 'value 给空串是没填，显示「--:--」，敲数字或按 ↑ ↓ 就填上；填上以后要能清空，由调用方另放按钮。出错给 invalid，怎么改写在 Field 的 error 里；只读没有框，能选中、复制；禁用跳过键盘焦点，原因写在旁边。' },
    { fn: 'TimeFieldTable', states: true, title: '全部状态', description: '6 种状态 × 4 档尺寸，和同档的 TextField 一样高、字一样大。焦点点进去看。' },
  ],
  keyboard: [{ keys: '← / →', action: '选择小时或分钟' }, { keys: '↑ / ↓', action: '调整当前段的值' }],
  a11y: ['放在 Field 里会自己读标签和错误；没有可见标签时用 accessibilityLabel 区分开始和结束时间。没填时读屏名后面跟「未填写」。整个字段显示焦点环，正在编辑的段显示淡底和内描边。'],
  dos: ['在 onChange 中写回 HH:mm 值', '用 Field 给标签，框宽给 w-24 左右'],
  donts: ['用分钟输入代替只允许整点的选择菜单'],
  related: ['select', 'filter'],
  en: {
    title: 'TimeField',
    summary: 'Edit hours and minutes in 24-hour time, starting empty if needed. Used for quiet hours, working hours and date filters.',
    examples: { TimeFieldUsage: { title: 'Usage' }, TimeFieldStates: { title: 'Empty, error, read-only and disabled', description: 'An empty string shows “--:--”; typing digits or pressing ↑ ↓ fills it in. If people need to clear it again, add your own button. Pass invalid for an error and say how to fix it in Field’s error. Read-only has no box and its text can be selected and copied. Disabled skips keyboard focus, with the reason next to it.' }, TimeFieldTable: { title: 'All states', description: '6 states × 4 sizes, the same heights and text sizes as TextField. Click into a field to see focus.' } },
    keyboard: ['Select the hour or minute segment', 'Adjust the selected segment'],
    a11y: ['Inside a Field it reads the label and error by itself; without a visible label, use accessibilityLabel to distinguish start and end times. An empty field adds “Not filled” to its name. The ring surrounds the field and a soft fill and inset stroke mark the active segment.'],
    dos: ['Write the HH:mm value back in onChange', 'Label it with Field and give the box a width of about w-24'],
    donts: ['Use a minute field when only whole hours are available'],
  },
}
