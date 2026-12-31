/**
 * 画廊以前只有一页，看哪一块记在 ?component= 里。发出去的链接还要能用：
 * 左边是当时记的名字，右边是现在的地址，从语言那一段后面写起。地址不再变，这张表也不用加新的。
 */
import { pageAliases, pagePath, pages } from './catalog.mjs'

/** 旧手机版的分类和现在的分组 */
const CATEGORIES = {
  foundations: '基础', actions: '操作', input: '输入与选择', visual: '展示', charts: '图表', layout: '布局与容器',
  data: '列表与查询', navigation: '导航', menus: '菜单', overlays: '浮层', feedback: '反馈', chat: '聊天',
}

export const oldLinks = Object.fromEntries([
  ...pages.map((page) => [page.key, page.kind === 'component' ? 'playground/' + page.key + '/' : pagePath(page) + '/']),
  ...[...pageAliases].map(([alias, key]) => [alias, 'playground/' + key + '/']),
  // 手机示例单独成页时的名字
  ['touch-action', 'playground/list/?example=ListTouchActions'],
  ['touch-picker', 'playground/combobox/?example=ComboboxTouchLabels'],
  ['touch-cascader', 'playground/cascader/?example=CascaderTouchPicker'],
  ['touch-textarea', 'playground/text-field/?example=TextFieldTouchNote'],
  ['overview', 'components/'],
  ['type', 'guides/typography/'],
  ['docs', 'guides/quick-start/'],
  ['favorites', 'playground/#favorites'],
  ...Object.entries(CATEGORIES).map(([key, group]) => ['category/' + key, 'playground/#' + encodeURIComponent(group)]),
])
