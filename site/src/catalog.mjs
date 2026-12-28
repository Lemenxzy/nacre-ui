import catalog from '../../docs/generated/catalog.json' with { type: 'json' }

export const pageAliases = new Map(Object.entries(catalog.aliases))
export const pages = catalog.pages
// 组件总数由 ui-docs 写进 catalog.json；站点不直接引用画廊里的 TS（那边的 tsconfig 依赖本地 .nsh，CI 构建解析不到）
export const componentCount = catalog.componentCount
export const groups = {
  '开始': 'Guides', '基础': 'Foundations', '操作': 'Actions', '输入与选择': 'Inputs & selection',
  '展示': 'Display', '图表': 'Charts', '布局与容器': 'Layout', '列表与查询': 'Lists and queries', '导航': 'Navigation',
  '菜单': 'Menus', '浮层': 'Overlays', '反馈': 'Feedback', '聊天': 'Messaging',
}
export const pagePath = (page) => (page.kind === 'guide' ? 'guides/' : 'components/') + page.key
export const titleOf = (page, english) => english ? page.en : page.title

// Localized titles may include a TSX name, e.g. “图标钮 IconButton”.
export function componentLabel(title) {
  const parts = /^(.+\p{Script=Han}) ([A-Z][\w /]*)$/u.exec(title)
  return parts ? { label: parts[1], identifier: parts[2] } : { label: title }
}
