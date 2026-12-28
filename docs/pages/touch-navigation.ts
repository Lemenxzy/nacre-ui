import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'touch-navigation',
  title: '标题栏与底部导航',
  summary: '手机一级页面用 TouchNavigationBar 显示当前标题，用 TouchTabBar 在底部切换目的地，右侧单独的圆钮（如搜索）给它的 action。底部导航为安全区留白，支持显示未读计数。',
  status: 'experimental',
  device: 'touch',
  components: ['TouchNavigationBar', 'TouchTabBar', 'TouchTabBarAction'],
  usage: { fn: 'TouchNavigationUsage', title: '切换一级页面', description: '点底部「会话」或「我的」切换页面。顶部标题和底部选中项都取自同一份状态。右侧圆钮是 action：有它时胶囊靠左，两边各占各的位置。', wide: true },
  examples: [
    { fn: 'TouchNavigationDetail', title: '返回和「完成」', description: '二级页左侧给 back 画返回箭头，右侧的主操作给 primary。没有可保存的改动时禁用它：改了昵称「完成」才能点，点「返回」放弃改动。', wide: true },
    { fn: 'TouchNavigationLongTitle', title: '标题很长', description: '标题居中，两侧操作占去的宽度两头一起让，放不下就截断。', wide: true },
    { fn: 'TouchNavigationFourTabs', title: '四个目的地', description: '每格最宽 88，放不下一起收窄。未读数画在图标右上角，超过 99 写 99+。', wide: true },
    { fn: 'TouchTabBarActionAlone', title: '单独的圆钮', description: '页面用系统 tab 栏时，用 TouchTabBarAction 补右侧那颗圆钮，bottom 传系统栏的底边距。旁边是 TouchTabBar 时用它的 action。', wide: true },
  ],
  a11y: ['每个目的地提供文字标签。当前项在底部导航的页签组中读作选中。', '有未读数时，读屏名写「会话，3 条未读」。', 'tab 栏旁的圆钮只有图标，要给 label，读屏读它。'],
  dos: ['在内容容器的底部使用 touchTabBarInset() 留出滚动空间。', '每个目的地提供易辨认的短名和图标。', '底部有 TouchTabBar 时，圆钮写进它的 action。'],
  donts: ['用底部导航切换某一块内容里的局部视图。'],
  related: ['tabs'],
  en: {
    title: 'Title and tab bars',
    summary: 'Use TouchNavigationBar for the current title and TouchTabBar for top-level destinations on phones. Put a separate round button such as search in its action. The bottom bar accounts for the safe area and supports unread counts.',
    examples: { TouchNavigationUsage: { title: 'Switch destinations', description: 'Tap Chats or Me in the bottom bar. The title and the selected tab both follow the same state. The round button on the right is action: with it the capsule moves to the left so neither covers the other.' },
      TouchNavigationDetail: { title: 'Back and Done', description: 'On a second-level page, back on the left draws the back arrow and primary marks the main action on the right. Disable it while there is nothing to save: Done becomes available once the nickname changes, and Back discards the change.' },
      TouchNavigationLongTitle: { title: 'Long title', description: 'The title stays centered, both sides give up as much room as the wider action takes, and it truncates when it doesn’t fit.' },
      TouchNavigationFourTabs: { title: 'Four destinations', description: 'Each cell is up to 88 wide and they all narrow when there isn’t room. The unread count sits at the top right of the icon; above 99 it reads 99+.' },
      TouchTabBarActionAlone: { title: 'A round button on its own', description: 'With the system tab bar, use TouchTabBarAction for the round button on the right and pass the system bar’s bottom inset as bottom. Next to TouchTabBar, use its action instead.' } },
    a11y: ['Give each destination a text label. The bottom tab list exposes the current destination as selected.', 'With unread items the name reads “Chats, 3 unread”.', 'The round button beside the tab bar shows only an icon, so give it a label for screen readers.'],
    dos: ['Use touchTabBarInset() to leave room below scrollable content.', 'Give each destination a short label and a recognizable icon.', 'With TouchTabBar at the bottom, put the round button in its action.'],
    donts: ['Use a bottom bar to switch between sections of one view.'],
  },
}
