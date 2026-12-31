import { language } from './language'
import { playTiles } from './tile-film'
import { rememberWall, wallToRestore } from './wall-return'

// Without scripts every category is an ordinary list of links. Move the existing
// items into the selected section so a card has only one link and one tab stop.
function mount(root: HTMLElement) {
  const { t } = language(document.documentElement.lang)
  const heading = root.querySelector<HTMLHeadingElement>('h1')!
  const toolbar = root.querySelector<HTMLElement>('.catalog-toolbar')!
  const search = toolbar.querySelector('input')!
  const sort = toolbar.querySelector('select')!
  const count = toolbar.querySelector('output')!
  const empty = root.querySelector<HTMLElement>('.catalog-empty')!
  const unstarred = root.querySelector<HTMLElement>('.catalog-unstarred')!
  const cards = Array.from(root.querySelectorAll<HTMLLIElement>('li[data-key]'))
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('[data-category]'))
  const sections = Array.from(root.querySelectorAll<HTMLElement>('.catalog-results section'))
  const switcher = root.querySelector<HTMLAnchorElement>('.index-switch')!
  const favorites = root.querySelector<HTMLAnchorElement>('[data-category=favorites]')!
  const storage = 'nacre-favorites'
  const saved = new Set<string>()
  try {
    const values = JSON.parse(localStorage.getItem(storage) ?? '[]')
    if (Array.isArray(values)) for (const card of cards) {
      if (values.includes(card.dataset.key)) saved.add(card.dataset.key!)
    }
  } catch { /* still allow session favorites */ }

  const route = () => {
    let hash = ''
    try { hash = decodeURIComponent(location.hash.slice(1)) } catch { /* unknown hash */ }
    return sections.find(section => section.id === hash) ?? sections[0]!
  }
  const apply = () => {
    const current = route()
    const group = current.id
    const term = search.value.toLowerCase().trim()
    const results = cards.filter(item => !term || item.dataset.search!.includes(term))
    for (const link of links) {
      const category = link.dataset.category!
      const n = category === 'all' ? results.length : category === 'favorites' ? saved.size
        : results.filter(card => card.dataset.group === category).length
      link.hidden = n === 0 && category !== group && category !== 'all' && category !== 'favorites'
      link.querySelector('small')!.textContent = String(n)
      if (category === group) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
    for (const section of sections) section.hidden = section !== current
    const visible = results.filter(item => group === 'all' || (group === 'favorites' ? saved.has(item.dataset.key!) : item.dataset.group === group))
    visible.sort((a, b) => {
      const priority = sort.value === 'featured' ? Number(a.dataset.order) - Number(b.dataset.order) : 0
      return priority || a.dataset.name!.localeCompare(b.dataset.name!, 'en')
    })
    const list = current.querySelector('ul')!
    list.replaceChildren(...visible)
    heading.textContent = current.querySelector('h2')?.textContent ?? (group === 'favorites' ? heading.dataset.favorites! : heading.dataset.title!)
    switcher.hash = group === 'all' ? '' : group
    count.textContent = term ? visible.length + t(' 项', ' results', ' 件', ' 項') : ''
    unstarred.hidden = group !== 'favorites' || saved.size > 0
    empty.hidden = visible.length !== 0 || !unstarred.hidden
  }

  for (const card of cards) {
    const star = card.querySelector('button')!
    const key = card.dataset.key!
    card.querySelector('a')!.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      rememberWall({ key, query: search.value, sort: sort.value, hash: location.hash, y: scrollY })
    })
    star.hidden = false
    star.setAttribute('aria-pressed', String(saved.has(key)))
    star.addEventListener('click', () => {
      if (saved.has(key)) saved.delete(key)
      else saved.add(key)
      try { localStorage.setItem(storage, JSON.stringify([...saved])) } catch { /* storage unavailable */ }
      star.setAttribute('aria-pressed', String(saved.has(key)))
      favorites.querySelector('small')!.textContent = String(saved.size)
      if (route().id === 'favorites') {
        const target = card.nextElementSibling ?? card.previousElementSibling
        apply()
        const next = target?.querySelector('button') ?? favorites
        next.focus({ preventScroll: true })
      }
    })
  }
  toolbar.hidden = false
  root.dataset.enhanced = ''
  search.addEventListener('input', apply)
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && search.value) { search.value = ''; apply() }
  })
  sort.addEventListener('change', apply)
  const revealCategory = () => {
    root.querySelector<HTMLElement>('[aria-current=location]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  window.addEventListener('hashchange', () => {
    apply()
    revealCategory()
    window.scrollTo({ top: 0, behavior: 'instant' })
  })
  const previous = wallToRestore()
  if (previous) {
    search.value = previous.query
    sort.value = previous.sort
  }
  apply()
  revealCategory()
  playTiles(cards)
  // 回来时焦点落回原来那张卡。浏览器自己没滚到原处（图还没排好、从返回链接来的）就补一次
  window.addEventListener('pageshow', event => {
    const wall = event.persisted ? history.state?.gallery : previous
    // 刷新只留搜索和排序
    if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload' && !event.persisted) return
    const card = cards.find(item => item.dataset.key === wall?.key)
    if (!card) return
    if (Math.abs(scrollY - wall!.y) > 1) window.scrollTo({ top: wall!.y, behavior: 'instant' })
    if (document.activeElement === document.body) card.querySelector('a')!.focus({ preventScroll: true })
  })
}

const catalog = document.querySelector<HTMLElement>('.catalog')
if (catalog) mount(catalog)
