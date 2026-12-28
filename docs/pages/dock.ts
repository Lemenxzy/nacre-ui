import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  device: 'desktop',
  key: 'dock',
  title: '面板组 Dock',
  summary: '可拖动组合的面板区：左右、上下分栏里嵌套页签组，拖页签可以拆组、并组、调顺序，分隔条可拖。是 NSH DockArea 套上工作台皮肤：页签栏 48 高、底部 1pt 线，组之间只有分隔条的发丝线。参照 GPUI 的 dock 与 VS Code 的编辑器组；面板不关闭、不缩放时给 panels 写 closable: false、zoomable: false。',
  status: 'experimental',
  components: ['Dock', 'DockTabs', 'DockIconTab', 'DockDragPreview', 'DockDropIndicator'],
  usage: {
    fn: 'DockUsage',
    wide: true,
    title: '用法',
    description: '布局受控：layout 传进去，onLayoutChange 报回的整份布局原样存回（id 也要留着）。renderTab 里放 DockIconTab，renderDragPreview 放 DockDragPreview，renderPanel 按面板 id 画内容，面板在组之间移动时保留状态。拖到组的边缘拆出新组，拖到中部并入该组，拖到页签栏插到那一格；onDropTarget 报出拖动中的落点。',
  },
  examples: [
    { fn: 'DockParts', title: '组成部分', description: 'DockIconTab：28 见方，选中 selected-tint 底、图标换 selection-indicator，名字在悬停提示与读屏名里；给 badge 时图标右上角亮一个点，badge.label 跟在名字后面。DockDragPreview：拖动时跟着指针的浮层胶囊，图标加面板全称。DockDropIndicator：落点上内缩 4 的淡底加 ring 描边，Dock 自己画，不用调用方传。' },
    { fn: 'DockTabsDemo', title: '页签栏 DockTabs', description: '只切换条目、不分栏时用：每个条目是一枚独立图标页签，或并排多枚图标的连体页签（浅灰底）。entries 传每个条目自上而下的面板，value 是当前条目里的任一面板，onChange 报条目第一个面板。图标可拖，拖到条目的左右半边，面板成为独立条目插在它前后，onDetach 报被拖的面板和要插到其前的面板（null 放末尾）；布局由调用方改。面板有事要看时给 badge，图标右上角亮一个点，拖到哪跟到哪。横向滚动已含在内，dockDragValue 从拖放值取出面板 id，供内容区的放置目标校验。' },
  ],
  keyboard: [
    { keys: '← → / Home / End', action: 'DockTabs：在条目之间移动，Home、End 到首尾条目。' },
    { keys: 'Tab / Shift+Tab', action: '焦点依次经过页签、工具栏和面板内容，顺序由 DockArea 定。拆组、移组没有快捷键，从调用方给的菜单走。' },
  ],
  a11y: [
    '每个组的页签栏读作 tablist，页签读作 tab，名字是 DockIconTab 的 label（有 badge 时后面接 badge.label），当前页签读 selected；面板内容读作 tabpanel。',
    '分隔条读作可调节（adjustable），名字由 handleAccessibilityLabel 给，写它调整的是什么。',
    'DockTabs 的页签栏读作 tablist，每个条目读作 tab，名字是各面板全称用「 + 」连起来，当前条目读 selected；条目里每枚图标另有自己的读屏名和悬停提示。',
    '拖拽要有菜单入口：拆组、移组这类操作另放进页签右键菜单或工具栏菜单，用 ref 的 splitAt、movePanel 执行。',
  ],
  dos: ['多个可切换的面板组合用 DockTabs，自由分栏用 Dock', '布局受控，onLayoutChange 报回的布局原样存回', '面板集合固定时给 closable: false、zoomable: false，用不到的面板 visible: false 隐藏页签', '每个拖拽动作都给一个菜单入口'],
  donts: ['用 DockTabs 做分栏（它只有一行页签栏，分栏用 Dock）', '自己改 tabBarClass、handleClass 这些皮肤属性（Dock 固定了）', '只切换内容、不需要组合时用它（用 Tabs）', '比较布局时比 id：组 id 每次启动不同'],
  related: ['tabs', 'pane-header'],
  en: {
    title: 'Dock',
    summary: 'A panel area the user arranges by dragging: tab groups nested in side-by-side or stacked splits; dragging a tab splits, joins or reorders groups, and the split handles resize them. It is NSH DockArea with the workbench skin: a 48-tall tab bar with a 1pt line below, and only the handle hairline between groups. Modeled on GPUI docks and VS Code editor groups; give closable: false and zoomable: false in panels when panels never close or zoom.',
    examples: {
      DockUsage: {
        title: 'Usage',
        description: 'The layout is controlled: pass layout and store whatever onLayoutChange reports, ids included. Put DockIconTab in renderTab and DockDragPreview in renderDragPreview; renderPanel draws each panel by id and keeps its state as it moves between groups. Drop on a group edge to split off a new group, in the middle to join it, on a tab bar to insert there; onDropTarget reports the target while dragging.',
      },
      DockParts: {
        title: 'Parts',
        description: 'DockIconTab: 28 square, selected-tint fill and a selection-indicator icon when selected; its name is in the tooltip and for screen readers. With badge, a dot shows at the icon’s top right and badge.label follows the name. DockDragPreview: the floating capsule under the pointer while dragging, icon plus full name. DockDropIndicator: a tinted fill with a ring border inset 4 over the target; Dock draws it itself.',
      },
      DockTabsDemo: {
        title: 'DockTabs',
        description: 'Use it when entries only switch and nothing splits: each entry is one icon tab, or several icons side by side in one joined tab (light gray fill). entries lists each entry’s panels top to bottom, value is any panel of the current entry, and onChange reports the entry’s first panel. Icons drag; dropping on the left or right half of an entry makes the panel its own entry before or after it, and onDetach reports the dragged panel and the panel to insert before (null for the end); the caller changes the layout. Give a panel badge while it needs attention: a dot shows at the icon’s top right and follows the panel as it is dragged. Horizontal scrolling is built in, and dockDragValue reads the panel id out of a drop value so the content area can check its own drop targets.',
      },
    },
    keyboard: ['DockTabs: ← → move between entries, Home and End go to the first and last.', 'Focus moves through the tabs, the toolbar and the panel content in DockArea’s order. Splitting and moving have no shortcuts; they go through the caller’s menus.'],
    a11y: [
      'Each tab bar is a tablist and each tab a tab named by DockIconTab’s label (followed by badge.label when it has a badge), the selected one marked selected; panel content is a tabpanel.',
      'A DockTabs bar is a tablist and each entry a tab named by its panels’ full names joined with " + ", the current one marked selected; each icon in it keeps its own name and tooltip.',
      'Split handles are adjustable elements named by handleAccessibilityLabel: say what they resize.',
      'Give every drag a menu path: put split and move actions in the tab context menu or a toolbar menu and run them with the ref’s splitAt and movePanel.',
    ],
    dos: ['Use DockTabs for switchable panel combinations and Dock for free splitting', 'Keep the layout controlled and store what onLayoutChange reports as is', 'With a fixed set of panels give closable: false and zoomable: false, and hide unused ones with visible: false', 'Give every drag a menu path'],
    donts: ['Use DockTabs to split (it is one row of tabs; use Dock for splits)', 'Restyle tabBarClass, handleClass and the other skin props (Dock fixes them)', 'Use it where tabs only switch content and never combine (use Tabs)', 'Compare layouts by id: group ids change every launch'],
  },
}
