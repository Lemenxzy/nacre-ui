import { Scroll, Text, View, computed } from 'nsh'
import { touchContentInset, touchPageValue, touchTextStyle, Button, Icon, Segmented, TouchGroup, TouchRow, TouchSearchField, touchTabBarInset } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { g } from './lang'
import type { CatalogState } from './catalogData'
import type { GalleryPage } from './pages'
import { categories, categoryAt, guides, touchCatalog, touchLabel } from './touchCategories'

export { hasTouchPage } from './touchCategories'

type CatalogProps = { state: CatalogState; onOpen: (key: string) => void }
const all = () => tx('全部组件', 'All components', 'すべて', '全部元件')
const favorites = () => tx('我的收藏', 'Favorites', 'お気に入り', '我的收藏')
export const categoryTitle = (route: string) => route === 'favorites' ? favorites() : route === 'components' ? all() : g(categoryAt(route)!.group)

function FamilyRows(props: { pages: readonly GalleryPage[]; query?: string; onOpen: CatalogProps['onOpen'] }) {
  return <TouchGroup>
    <Each of={props.pages} key={page => page.key}>
      {page => {
        const name = () => page().components.find(api => api.toLowerCase().includes(props.query?.trim().toLowerCase() ?? '')) ?? page().components[0]
        return <TouchRow testID={`touch-go-${page().key}`} label={touchLabel(page())}
          description={name() === touchLabel(page()) ? undefined : name()} chevron
          onPress={() => props.onOpen(page().key)} />
      }}
    </Each>
  </TouchGroup>
}

export function TouchCategory(props: CatalogProps & { route: string }) {
  const state = props.state
  const group = categoryAt(props.route)
  const pages = computed(() => state.results().filter(p => props.route === 'favorites'
    ? state.favorites().includes(p.key) : !group || p.group === group.group))
  return <Scroll testID={`touch-category-page-${group?.key ?? props.route}`} class="flex-1">
    <View class="pt-2 pb-8" style={{ gap: touchPageValue('m-section-gap') }}>
      <If when={pages().length > 0} else={
        <Text class="my-6 text-muted-foreground" style={{ ...touchTextStyle('body'), marginHorizontal: touchContentInset() }}>
          {tx('在组件页点星标，收藏会显示在这里。', 'Star a component to save it here.', 'コンポーネントに星を付けるとここに表示されます。', '在元件頁點星號，收藏會顯示在這裡。')}
        </Text>
      }>
        <View style={{ marginHorizontal: touchPageValue('m-page-inset') }}>
          <Segmented fill testID="touch-order" accessibilityLabel={tx('排序', 'Sort', '並べ替え', '排序')}
            options={[{ value: 'featured', label: tx('精选优先', 'Featured', 'おすすめ順', '精選優先') }, { value: 'name', label: 'A – Z' }]}
            value={state.order()} onChange={state.order.set} />
        </View>
        <FamilyRows pages={pages()} onOpen={props.onOpen} />
      </If>
    </View>
  </Scroll>
}

export function TouchCatalog(props: CatalogProps) {
  const state = props.state
  return <View class="flex-1 gap-3">
    <View style={{ paddingHorizontal: touchPageValue('m-page-inset') }}>
      <TouchSearchField testID="touch-catalog-search" surface="card" placeholder={g('搜索组件')} value={state.query()} onChange={state.query.set} />
    </View>
    <Scroll testID="touch-catalog-list" keyboardShouldPersistTaps="handled" class="flex-1">
      <View class="pt-1" style={{ gap: touchPageValue('m-section-gap'), paddingBottom: touchTabBarInset() }}>
        <If when={!state.query().trim()} else={
          <If when={state.results().length} else={
            <View class="items-start" style={{ marginHorizontal: touchContentInset(), gap: touchPageValue('m-content-gap') }}>
              <Text accessibilityLiveRegion="polite" class="text-muted-foreground" style={touchTextStyle('body')}>{tx('没有匹配的组件', 'No matching components', '一致するコンポーネントはありません', '沒有相符的元件')}</Text>
              <Button testID="touch-catalog-clear-query" variant="link" class="px-0" onPress={state.clear}>{tx('清除搜索', 'Clear search', '検索をクリア', '清除搜尋')}</Button>
            </View>
          }>
            <FamilyRows pages={state.results()} query={state.query()} onOpen={props.onOpen} />
          </If>
        }>
          <TouchGroup>
            <TouchRow testID="touch-all" label={all()} leading={<Icon name="dashboard" />} detail={String(touchCatalog.components.length)} chevron onPress={() => props.onOpen('components')} />
            <TouchRow testID="touch-favorites" label={favorites()} leading={<Icon name="star" />} detail={String(state.saved().length)} chevron onPress={() => props.onOpen('favorites')} />
          </TouchGroup>
          <TouchGroup title={tx('分类', 'Categories', 'カテゴリー', '分類')}>
            <Each of={categories} key={section => section.key}>
              {section => <TouchRow testID={`touch-category-${section().key}`} chevron label={g(section().group)}
                detail={String(section().items.length)} onPress={() => props.onOpen('category/' + section().key)} />}
            </Each>
          </TouchGroup>
        </If>
      </View>
    </Scroll>
  </View>
}

export function TouchGuides(props: { onOpen: CatalogProps['onOpen']; onBrowse: () => void }) {
  return <Scroll class="flex-1" testID="touch-guides">
    <View class="pt-1" style={{ gap: touchPageValue('m-section-gap'), paddingBottom: touchTabBarInset() }}>
      <TouchGroup title={tx('指南', 'Guides', 'ガイド', '指南')}>
        <Each of={guides} key={page => page.key}>
          {page => <TouchRow testID={`touch-guide-${page().key}`} label={touchLabel(page())} chevron
            leading={<Icon name={page().icon} />} onPress={() => props.onOpen(page().key)} />}
        </Each>
      </TouchGroup>
      <TouchGroup>
        <TouchRow testID="touch-docs-catalog" label={g('组件画廊')} detail={String(touchCatalog.components.length)} chevron onPress={props.onBrowse} />
      </TouchGroup>
    </View>
  </Scroll>
}
