import catalog from '../../docs/generated/catalog.json' with { type: 'json' }
import { HK_TITLES } from './tries.ts'

export const pageAliases = new Map(Object.entries(catalog.aliases))
export const pages = catalog.pages
// 组件总数由 ui-docs 写进 catalog.json；站点不直接引用画廊里的 TS（那边的 tsconfig 依赖本地 .nsh，CI 构建解析不到）
export const componentCount = catalog.componentCount
/** 文末带现场对照的指南：主题的颜色、字阶、层级、尺寸，都从正在跑的组件库里画出来 */
export const liveGuides = new Set(['tokens', 'typography', 'surface', 'sizes'])
export const groups = {
  '开始': 'Guides', '基础': 'Foundations', '操作': 'Actions', '输入与选择': 'Inputs & selection',
  '展示': 'Display', '图表': 'Charts', '布局与容器': 'Layout', '列表与查询': 'Lists and queries', '导航': 'Navigation',
  '菜单': 'Menus', '浮层': 'Overlays', '反馈': 'Feedback', '聊天': 'Messaging',
}
export const pagePath = (page) => (page.kind === 'guide' ? 'guides/' : 'components/') + page.key
export const titleOf = (item, t) => t(item.title, item.en, item.en, HK_TITLES[item.title] ?? item.title)

// Localized titles may include a TSX name, e.g. “图标钮 IconButton”.
export function componentLabel(title) {
  const parts = /^(.+\p{Script=Han}) ([A-Z][\w /]*)$/u.exec(title)
  return parts ? { label: parts[1], identifier: parts[2] } : { label: title }
}
