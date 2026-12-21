import { Storage, computed, signal } from 'nsh'
import { toast } from 'nacre-ui'
import gallery from '../../docs/gallery.json'
import { tx } from '../../docs/i18n'
import { examplesForDevice, type PreviewDevice } from '../../docs/types'
import { GROUPS, PAGES, type GalleryPage } from './pages'
import { matchingPages } from './search'

const { featured } = gallery
const favoriteKey = 'nacre.gallery.favorites'
const families = PAGES.filter(p => p.doc?.kind === 'component')

export function catalogFor(device: PreviewDevice) {
  const components = families.filter(p => p.doc?.kind === 'component' && (!p.doc.device || p.doc.device === device))
  const categories = GROUPS.map(group => ({
    group, items: components.filter(p => p.group === group),
  })).filter(section => section.items.length)
  const exampleCount = (page: GalleryPage) => page.doc?.kind === 'component' ? examplesForDevice(page.doc, device).length : 0
  return { device, components, categories, exampleCount }
}

export const componentName = (page: GalleryPage) => (page.doc?.kind === 'component' && page.doc.components[0]) || page.components[0] || page.label
const rank = (page: GalleryPage) => featured.includes(page.key) ? featured.indexOf(page.key) : featured.length

/** 离开目录查文档时保留检索条件，只有收藏跨窗口重启保存。 */
export function createCatalogState({ components, device }: ReturnType<typeof catalogFor>) {
  const query = signal('')
  const group = signal('')
  const order = signal<'featured' | 'name'>('featured')
  const favorites = signal<string[]>([])
  const restored = Storage.getItem(favoriteKey).then(raw => {
    const keys = JSON.parse(raw ?? '[]')
    if (Array.isArray(keys)) favorites.set(families.filter(page => keys.includes(page.key)).map(page => page.key))
  }).catch(() => {})
  const toggle = async (key: string) => {
    await restored
    favorites.update(keys => keys.includes(key) ? keys.filter(id => id !== key) : [...keys, key])
    try {
      await Storage.setItem(favoriteKey, JSON.stringify(favorites()))
    } catch {
      toast.show({ tone: 'warning', message: tx('收藏仅在本次会话有效', 'Favorites are available for this session only', 'お気に入りは今回のみ有効です', '收藏僅在本次工作階段有效') })
    }
  }
  const results = computed(() => {
    const scope = group()
    const filtered = components.filter(p => !scope || (scope === '*' ? favorites().includes(p.key) : p.group === scope))
    const priority = order() === 'featured'
    return [...matchingPages(filtered, query(), device)].sort((a, b) =>
      (priority ? rank(a) - rank(b) : 0) || componentName(a).localeCompare(componentName(b)))
  })
  const saved = computed(() => components.filter(p => favorites().includes(p.key)))
  return {
    query, group, order, results, favorites, saved, toggle,
    clear() { query.set(''); group.set('') },
  }
}
export type CatalogState = ReturnType<typeof createCatalogState>
