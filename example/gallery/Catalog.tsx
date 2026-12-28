import type { InputRef, ViewRef } from 'nsh'
import { Text, View, cleanup, effect, lifecycle, reduceMotion, signal } from 'nsh'
import { Button, EmptyState, FOCUS_OUTLINE, Icon, IconButton, Kbd, ScrollArea, SearchField, Segmented, SidebarGroup, SidebarItem } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { g, pageLabel } from './lang'
import { TILE_HEIGHT } from './tiles/scene'
import { NOTES } from './tiles/notes'
import { TileStage } from './tiles/TileStage'
import { createTurns } from './tiles/turns'
import { catalogFor, componentName, createCatalogState } from './catalogData'

const catalog = catalogFor('desktop')
export const { components, categories, exampleCount } = catalog
export { componentName }

export function createCatalog() {
  const state = createCatalogState(catalog)
  const navItems = new Map<string, ViewRef>()
  let input: InputRef | undefined
  return {
    ...state, navItems,
    inputRef(node: InputRef) { input = node },
    focusSearch() { input?.focus(); input?.setSelection(0, state.query().length) },
    focusGroup() { navItems.get(state.group())?.focus() },
  }
}

type CatalogState = ReturnType<typeof createCatalog>
const allLabel = () => tx('全部组件', 'All components', 'すべて', '全部元件')
const savedLabel = () => tx('我的收藏', 'Favorites', 'お気に入り', '我的收藏')
export function CatalogSidebar(props: { state: CatalogState; collapsed: boolean }) {
  const state = props.state
  const count = (n: number) => <Text class="text-small text-muted-foreground tabular-nums">{String(n)}</Text>
  return (
    <ScrollArea class="flex-1 min-h-0" fade>
      <View class="gap-2">
        <SidebarGroup>
          <SidebarItem icon="dashboard" label={allLabel()} testID="catalog-all" navGroup="categories" arrowActivates
            buttonRef={node => state.navItems.set('', node)} selected={!state.group()} onPress={state.clear} onEnterContent={state.focusSearch}
            trailing={props.collapsed ? undefined : count(components.length)} />
          <SidebarItem icon="star" label={savedLabel()} testID="catalog-favorites" navGroup="categories" arrowActivates
            buttonRef={node => state.navItems.set('*', node)} selected={state.group() === '*'} onPress={() => state.group.set('*')} onEnterContent={state.focusSearch}
            trailing={props.collapsed ? undefined : count(state.saved().length)} />
        </SidebarGroup>
        <SidebarGroup title={tx('分类', 'Categories', 'カテゴリー', '分類')}>
          <Each of={categories} key={item => item.group}>
            {item => (
              <SidebarItem testID={`catalog-group-${item().group}`} navGroup="categories" arrowActivates
                icon={item().items[0]!.icon} label={g(item().group)} selected={state.group() === item().group}
                buttonRef={node => state.navItems.set(item().group, node)}
                trailing={props.collapsed ? undefined : count(item().items.length)}
                onPress={() => state.group.set(item().group)} onEnterContent={state.focusSearch} />
            )}
          </Each>
        </SidebarGroup>
      </View>
    </ScrollArea>
  )
}

const COLUMN_GAP = 20
const CAPTION = 56
/** 正文四周的留白，Gallery 的 p-5 */
const PAGE_INSET = 20
const ROW_GAP = 24

export function Catalog(props: { state: CatalogState; compact: boolean; onNavigate: (id: string) => void }) {
  const state = props.state
  const width = signal(800)
  const gridTop = signal(0)
  // 一格至少 320 宽，和文档站的目录同一套；行高固定，滚到哪一行直接算得出
  const columns = () => Math.max(1, Math.floor((width() + COLUMN_GAP) / (320 + COLUMN_GAP)))
  const cell = () => Math.floor((width() + COLUMN_GAP) / columns()) - COLUMN_GAP
  const clear = () => state.clear()
  const all = allLabel()
  const saved = savedLabel()
  const count = () => state.results().length
  // 每格放到第几圈，0 是停着
  const rounds = signal<Record<string, number>>({})
  const turns = createTurns({
    play: (key) => rounds.update((all) => ({ ...all, [key]: (all[key] ?? 0) + 1 })),
    halt: (key) => rounds.update((all) => ({ ...all, [key]: 0 })),
  })
  effect(() => turns.allow(!reduceMotion() && lifecycle() !== 'background'))
  cleanup(turns.stop)
  const title = () => !state.group() ? all : state.group() === '*' ? saved : g(state.group())
  return (
    <View testID="gallery-page-catalog" class="gap-5" onLayout={e => width.set(e.bounds.size.width)}>
      <View class="flex-row items-center flex-wrap gap-3">
        <Text class="text-heading font-semibold text-foreground">{g('组件画廊')}</Text>
        <View class="flex-1" />
        <Segmented testID="catalog-sort" accessibilityLabel={tx('顺序', 'Sort', '並び順', '排序')}
          value={state.order()} onChange={state.order.set} size="xs"
          options={[{ value: 'featured', label: tx('精选优先', 'Featured', 'おすすめ順', '精選優先') }, { value: 'name', label: 'A – Z' }]} />
      </View>
      <View class="flex-row gap-2 items-center">
        <View class="flex-1 min-w-0">
          <SearchField testID="catalog-search" inputRef={state.inputRef} trailing={<If when={!state.query()}><Kbd variant="plain">⌘ K</Kbd></If>} placeholder={tx('搜索组件名、导出或示例', 'Find components, exports or examples', '名前・エクスポート・使用例を検索', '搜尋元件名稱、匯出或範例')}
            value={state.query()} onChange={state.query.set} onSubmit={() => { const first = state.results()[0]; if (first) props.onNavigate(first.key) }} />
        </View>
        <If when={props.compact}><Button testID="catalog-favorites" icon={state.group() === '*' ? 'star-filled' : 'star'}
          variant={state.group() === '*' ? 'primary' : 'outline'} onPress={() => state.group.set(state.group() === '*' ? '' : '*')}>
          {`${saved}  ${state.saved().length}`}
        </Button></If>
      </View>
      <If when={props.compact}>
        <View class="flex-row flex-wrap gap-1.5">
          <Button size="xs" testID="catalog-all" variant={!state.group() ? 'primary' : 'ghost'} onPress={clear}>{all}</Button>
          <Each of={categories} key={item => item.group}>
            {item => <Button size="xs" testID={`catalog-group-${item().group}`}
              variant={state.group() === item().group ? 'primary' : 'ghost'} onPress={() => state.group.set(item().group)}>
              {`${g(item().group)}  ${item().items.length}`}
            </Button>}
          </Each>
        </View>
      </If>
      <Text class="text-small text-muted-foreground">{`${title()}   /   ${count()}`}</Text>
      <If when={!count()}>
        <EmptyState
          icon={state.group() === '*' ? 'star' : 'search'}
          title={state.group() === '*' && !state.saved().length
            ? tx('点选卡片上的星标，收藏常用组件。', 'Star a component to save it here.', '星印でお気に入りに追加できます。', '點選卡片上的星號，收藏常用元件。')
            : tx('未找到匹配的组件', 'No matching components', '該当するコンポーネントなし', '找不到相符的元件')}
          action={<Button testID="catalog-clear" onPress={clear}>{all}</Button>}
        />
      </If>
      <View class="flex-row flex-wrap" style={{ columnGap: COLUMN_GAP, rowGap: ROW_GAP }} onLayout={(e) => gridTop.set(e.bounds.origin.y)}>
        <Each of={state.results()} key={item => item.key}>
          {(item, index) => {
            const page = item()
            const favorite = () => state.favorites().includes(page.key)
            const label = componentName(page)
            let card: ViewRef | undefined
            let star: ViewRef | undefined
            let last: 'card' | 'star' = 'star'
            return (
              <View class="relative" style={{ width: cell() }}>
                <View role="button" testID={`catalog-open-${page.key}`} accessibilityLabel={label} ref={(node) => (card = node)}
                  onFocus={() => { last = 'card'; turns.hold(page.key) }} onBlur={() => turns.release(page.key)}
                  onMouseEnter={() => turns.hold(page.key)} onMouseLeave={() => turns.release(page.key)}
                  onPress={() => props.onNavigate(page.key)} class={`rounded-2xl ${FOCUS_OUTLINE}`}>
                  <TileStage page={page.key} top={PAGE_INSET + gridTop() + Math.floor(index() / columns()) * (TILE_HEIGHT + CAPTION + ROW_GAP)}
                    turns={turns} round={rounds()[page.key] ?? 0} onFocusIn={() => (last === 'card' ? star : card)?.focus()} />
                  <View class="pl-1 pr-9 pt-3 gap-0.5" style={{ height: CAPTION }}>
                    <Text class="text-body-lg text-foreground font-semibold truncate">{pageLabel(page.key, page.label)}</Text>
                    <Text class="text-small text-muted-foreground truncate">{tx(...NOTES[page.key]!)}</Text>
                  </View>
                </View>
                <View class="absolute right-0" style={{ top: TILE_HEIGHT + 9 }}>
                  <IconButton icon="star" size="xs" pressed={favorite()} pressedIcon="star-filled" testID={`catalog-star-${page.key}`} viewRef={(node) => (star = node)} onFocus={() => (last = 'star')}
                    label={(favorite() ? tx('取消收藏', 'Unstar', 'お気に入りから削除', '取消收藏') : tx('收藏', 'Star', 'お気に入りに追加', '收藏')) + ' ' + label}
                    onPress={() => state.toggle(page.key)} />
                </View>
              </View>
            )
          }}
        </Each>
      </View>
    </View>
  )
}
