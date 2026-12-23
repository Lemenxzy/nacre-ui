import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'touch-sheet',
  device: 'touch',
  title: '底部面板 TouchSheet',
  summary: '在手机底部展开一块临时操作区域。标题和搜索框固定在顶部，结果列表可滚动，选项行和底部安全区共用面板材质，行间用内缩细线分隔。',
  status: 'experimental',
  components: ['TouchSheet', 'TouchSheetFrame', 'TouchPageSheet', 'TouchSearchField', 'TouchTrigger'],
  usage: { fn: 'TouchSheetSearch', wide: true, title: '搜索并选择', description: '点按语言字段，输入关键词筛选语言。点选结果后收起面板并更新字段。' },
  examples: [{ fn: 'TouchPageSheetForm', title: '带顶栏的表单弹层', description: '点按「写备注」打开弹层，左上取消、右上完成。iOS 是系统弹层，抓手、圆角、下滑关闭和键盘避让由系统处理，顶栏是系统导航栏的关闭钮与完成钮；Android 是组件库绘制的面板。没填内容时完成不可点。' }],
  a11y: ['TouchTrigger 的 label 提供字段名和当前值，expanded 跟随面板开合。', 'TouchSheet 的 title 是面板的读屏名称。', 'TouchPageSheet 的 left、right 用 label 作读屏名称；iOS 的系统关闭钮与完成钮也读这个名字。'],
  dos: ['把搜索框传给 top，让列表滚动时仍能输入', '在 onClose 中更新打开状态', '需要停靠档位、自定义顶栏或多步确认时用 TouchSheetFrame，并按档位安排滚动视口', '「取消 / 标题 / 确认」式的表单弹层用 TouchPageSheet，iOS 自动换成系统弹层与系统顶栏', '弹层里要推入下一页（列表 → 详情）时给 TouchPageSheet 传 detents 与 pages，在 onPop 里去掉最上面一页；iOS 走系统导航栈，有系统返回钮与右滑返回，Android 返回键先退页再关弹层'],
  donts: ['用底部面板代替桌面的确认对话框', '为普通选值重写 SelectMenu 或 ComboboxPopover 已有的交互'],
  related: ['dialog', 'select', 'combobox'],
  en: {
    title: 'Bottom sheet TouchSheet',
    summary: 'Present a temporary task from the bottom of a phone screen. The title and search field stay above the scrolling results. Options and the bottom safe area share the sheet material, with inset separators between rows.',
    examples: { TouchSheetSearch: { title: 'Search and select', description: 'Tap the language field and type to filter the list. Choosing a result dismisses the sheet and updates the field.' }, TouchPageSheetForm: { title: 'Form sheet with a header', description: 'Tap Add note to open the sheet, with Cancel at the top left and Done at the top right. On iOS it is the system sheet: the grabber, corners, swipe to dismiss and keyboard avoidance come from the system, and the header shows the system close and done buttons. On Android the library draws the sheet. Done stays disabled until the note has text.' } },
    a11y: ['Give TouchTrigger a label with the field name and current value, and keep expanded in sync with the sheet.', 'TouchSheet uses its title as the accessible name.', 'TouchPageSheet uses the label of left and right as their accessible names, including the system close and done buttons on iOS.'],
    dos: ['Pass the search field to top so it stays visible while the list scrolls', 'Update the open state in onClose', 'Use TouchSheetFrame for detents, a custom header, or multi-step confirmation, and size the scrolling viewport for the active detent', 'Use TouchPageSheet for a Cancel / title / Done form sheet; on iOS it becomes the system sheet with the system header', 'To push a page inside the sheet (list → detail), give TouchPageSheet detents and pages, and drop the top page in onPop. On iOS it uses the system navigation stack with the system back button and swipe back; on Android the back button pops the page before it closes the sheet'],
    donts: ['Use a bottom sheet for desktop confirmation dialogs', 'Reimplement a standard picker already provided by SelectMenu or ComboboxPopover'],
  },
}
