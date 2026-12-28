import { canonicalPageKey } from '../../docs/page-aliases'
import { catalogFor } from './catalogData'
import { PAGES, type GalleryPage } from './pages'
import { pageLabel } from './lang'

// 分类和成员来自文档，短地址保留旧版画廊分享链接。
const paths: Record<string, string> = {
  基础: 'foundations', 操作: 'actions', 输入与选择: 'input', 展示: 'visual', 图表: 'charts', 布局与容器: 'layout',
  列表与查询: 'data', 导航: 'navigation', 菜单: 'menus', 浮层: 'overlays', 反馈: 'feedback', 聊天: 'chat',
}
const aliases = new Map([
  ['touch-action', 'list#ListTouchActions'],
  ['touch-picker', 'combobox#ComboboxTouchLabels'],
  ['touch-cascader', 'cascader#CascaderTouchPicker'],
  ['touch-textarea', 'text-field#TextFieldTouchNote'],
])

export const touchCatalog = catalogFor('touch')
export const categories = touchCatalog.categories.map(section => ({ ...section, key: paths[section.group]! }))
export const guides = PAGES.filter(page => page.doc?.kind === 'guide')
export const touchLabel = (page: GalleryPage) => shortLabel(pageLabel(page.key, page.label))
function shortLabel(label: string) {
  return label.replace(/^(.+[\u3000-\u9fff])\s+[A-Za-z][A-Za-z0-9 /-]*$/, '$1')
}

export function touchRoute(route: string) {
  const [key, anchor] = route.split('#')
  return aliases.get(key!) ?? (canonicalPageKey(key!) + (anchor ? '#' + anchor : ''))
}

export const categoryAt = (route: string) => categories.find(section => route === 'category/' + section.key)
export const pageAt = (route: string) => {
  const key = touchRoute(route).split('#')[0]
  return touchCatalog.components.find(p => p.key === key) ?? guides.find(p => p.key === key)
}
export function hasTouchPage(route: string) {
  return ['catalog', 'overview', 'docs', 'workbench', 'favorites', 'components'].includes(route) || !!categoryAt(route) || !!pageAt(route)
}
