import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component', key: 'call-panel-header', title: '通话表头 CallPanelHeader',
  summary: '来电、拨号浮层的表头：标题、热线或外显号码、可选的关闭等操作，沿用浮层表面，用分隔线和内容分开。',
  status: 'experimental', components: ['CallPanelHeader'],
  usage: { fn: 'CallPanelHeaderExample', title: '来电与拨号表头', description: '来电显示标题和热线，拨号面板显示外显号码与关闭按钮。表头沿用弹框表面，图标直接给图标名。' },
  examples: [
    { fn: 'CallPanelHeaderText', title: '只有标题，和很长的字', description: '没有操作时高 40，有操作时高 48。热线名、号码太长时各自省略，悬停看全文；行尾的热线名最多占六成，标题总看得见。' },
  ],
  keyboard: [{ keys: 'Tab', action: '移动到表头里的操作' }],
  a11y: ['标题与热线是文字，读屏照读。', '关闭等操作各有自己的名称。', '用键盘收起面板以后，焦点交给 returnFocus：打开面板的那颗按钮。'],
  dos: ['业务负责拨号、接听、挂断和计时', '有操作时放进 actions，表头自动加高到 48'], donts: ['给弹框表头铺整块品牌色'],
  related: ['sidebar-status-entry', 'toolbar-button', 'popover'],
  en: {
    title: 'CallPanelHeader', summary: 'The header of the incoming-call and dialer panels: a title, the hotline or caller ID, and optional actions such as close. It shares the panel surface and is separated from the content by a divider.',
    examples: {
      CallPanelHeaderExample: { title: 'Incoming and dialing headers', description: 'Show a title and hotline for incoming calls, or a caller ID and close action on the dialer. The header shares the panel surface, and icon takes an icon name.' },
      CallPanelHeaderText: { title: 'Title only, and long text', description: 'The header is 40 high without actions and 48 with them. Long hotline names and numbers are truncated on their own, with the full text on hover. The hotline takes at most 60% of the width, so the title always shows.' },
    },
    keyboard: ['Move to the actions in the header'], a11y: ['The title and hotline are text and are read as is.', 'Give the close button and every other action an accessible name.', 'After the panel is closed from the keyboard, focus moves to returnFocus: the button that opened it.'],
    dos: ['Handle call events and timekeeping in the application', 'Put actions in actions; the header grows to 48 when it has them'], donts: ['Use a full brand fill for the panel header'],
  },
}
