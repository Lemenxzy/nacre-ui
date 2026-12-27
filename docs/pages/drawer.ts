import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'drawer',
  title: '抽屉 Drawer',
  summary: '浮在页面右侧的详情面：不压暗、不改页面宽度，左缘可拖宽。多级时由调用方把新的一层叠在同一块面里，DrawerHeader 显示「返回 上一层」。',
  status: 'experimental',
  components: ['Drawer', 'DrawerHeader'],
  usage: { fn: 'DrawerUsage', title: '用法', description: 'Drawer 放在要被覆盖的区域里，靠右绝对定位，只占自己那一块；页面露出的部分仍可点。room 传所在区域的宽度。' },
  examples: [
    { fn: 'DrawerDismiss', title: 'Esc 与点外面收起', description: 'onDismiss(reason, at)：Esc 报 cancel，在抽屉外按下报 pressOutside 并带落点（调用方可再按区域筛，比如点在表格行上不关）。落在抽屉上、有浮层开着时的按下不报；不给 onDismiss 就不监听。' },
    { fn: 'DrawerStack', title: '多级', description: '第 2 层盖住第 1 层，同宽；返回回到上一层，关闭整栈。' },
    { fn: 'DrawerNarrow', title: '窄容器', description: '放不下时先压 drawer，最小 480，再窄就盖住更多页面。' },
    { fn: 'DrawerWidth', title: '拖宽', description: '拖左缘时一条参考线跟手，松手后定宽，onWidthChange 交给调用方记忆。' },
  ],
  keyboard: [
    { keys: 'Esc', action: 'onDismiss 收到 cancel：调用方退一层，只剩一层时关闭' },
    { keys: '⌥↑ / ⌥↓', action: '有 stepper 时上一条 / 下一条，由调用方绑定' },
  ],
  a11y: ['返回、上一条、下一条、关闭都是带读屏名的按钮，悬停有提示。', '拖宽手柄的读屏名由 handleAccessibilityLabel 给。'],
  dos: ['详情、检查器这类边看列表边看的内容用它', '多级时整栈同宽', '关闭按钮放在头部最右', 'Esc 与点外面收起交给 onDismiss；同一窗口叠着几块时只给当前那块', '抽屉里放表单用 FormPane：正文滚动、按钮行固定，保存中（busy）关不掉；自己排版时调 useDrawerLock(() => saving())'],
  donts: ['需要用户先完成的任务用它（用 Dialog）', '加遮罩压暗页面', '多级时每层不同宽', '自己挂 0 尺寸的 Overlay 接 Esc 与点外面'],
  related: ['form-pane', 'dialog', 'card'],
  en: {
    title: 'Drawer',
    summary: 'A detail surface floating at the right of the page: no dimming, and the page keeps its width; the left edge drags to resize. For more levels the caller stacks the next one on the same surface, and DrawerHeader shows “Back to” the previous one.',
    examples: {
      DrawerUsage: { title: 'Usage', description: 'Put Drawer inside the area it covers; it is absolutely positioned on the right and takes only its own part, so the uncovered page stays clickable. Pass that area’s width as room.' },
      DrawerDismiss: { title: 'Dismiss with Escape or a press outside', description: 'onDismiss(reason, at): Escape reports cancel; a press outside the drawer reports pressOutside with where it landed (the caller can filter further, e.g. keep it open for a press on a table row). Presses on the drawer, or while a popover is open, are not reported; without onDismiss nothing listens.' },
      DrawerStack: { title: 'Levels', description: 'Level 2 covers level 1 at the same width; Back returns to the previous level, Close closes the whole stack.' },
      DrawerNarrow: { title: 'Narrow area', description: 'When it doesn’t fit, the drawer narrows first, down to 480; narrower still, it covers more of the page.' },
      DrawerWidth: { title: 'Resizing', description: 'Dragging the left edge shows a guide line under the pointer; on release the width is set and handed to onWidthChange for the caller to remember.' },
    },
    keyboard: ['onDismiss hears cancel: the caller goes back one level, or closes the last one', 'Previous / next item when there is a stepper; the caller binds them'],
    a11y: ['Back, Previous, Next and Close are buttons with screen reader names and tooltips.', 'The resize handle’s screen reader name comes from handleAccessibilityLabel.'],
    dos: ['Use it for details and inspectors read alongside a list', 'Keep every level of a stack the same width', 'Put Close at the far right of the header', 'Leave Escape and presses outside to onDismiss; with several in one window, give it only to the current one', 'For a form in a drawer use FormPane: the body scrolls, the actions stay put, and busy keeps the drawer open while saving; with a layout of your own, call useDrawerLock(() => saving())'],
    donts: ['Use it for tasks the user must finish first (use Dialog)', 'Dim the page behind it', 'Give each level a different width', 'Mount your own zero-size Overlay for Escape and presses outside'],
  },
}
