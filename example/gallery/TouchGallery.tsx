import { Image, Text, View, safeArea, signal } from 'nsh'
import { createNavStack, NavPage, NavStack } from 'nsh/base'
import { touchPageValue, touchTextStyle, Icon, ToastHost, TouchAction, TouchNavigationBar, TouchTabBar } from 'nacre-ui'
import { brandLogo } from './brandArt'
import { tx } from '../../docs/i18n'
import { g } from './lang'
import { createCatalogState } from './catalogData'
import { hasTouchPage, pageAt, touchCatalog, touchLabel, touchRoute } from './touchCategories'
import { categoryTitle, TouchCatalog, TouchCategory, TouchGuides } from './TouchCatalog'
import { DocActions, TouchDocs } from './TouchDocs'
import { TouchAppearance } from './TouchAppearance'
import { TouchHome } from './TouchHome'
import { labTitle, TouchWorkbench } from './TouchWorkbench'

type Tab = 'overview' | 'catalog' | 'docs'
const isTab = (key: string): key is Tab => key === 'overview' || key === 'catalog' || key === 'docs'

export function TouchGallery(props: { initialPage?: string; onNavigate?: (key: string) => void } = {}) {
  // 网站传 catalog 或具体页面。原生从首页开始，外部直达的详情返回对应根页。
  const initial = touchRoute(props.initialPage ?? 'overview')
  const root = isTab(initial) ? initial : pageAt(initial)?.doc?.kind === 'guide' ? 'docs' : initial === 'workbench' ? 'overview' : 'catalog'
  const tab = signal<Tab>(root)
  const state = createCatalogState(touchCatalog)
  const stack = createNavStack<string>(!isTab(initial) && hasTouchPage(initial) ? ['root', initial] : ['root'])
  const open = (key: string) => stack.push(touchRoute(key))
  const select = (key: Tab) => { tab.set(key); props.onNavigate?.(key) }
  const browse = () => select('catalog')
  const appearance = signal(false)
  const home = () => tab() === 'overview'
  const title = () => home() ? 'Nacre UI' : tab() === 'catalog' ? g('组件画廊') : g('文档')
  return <View testID="touch-gallery" class="flex-1 bg-plane" style={{ paddingTop: safeArea().top }}>
    <NavStack state={stack} class="flex-1" onChange={({ routes }) => {
      const route = routes[routes.length - 1]!
      props.onNavigate?.(route === 'root' ? tab() : route.split('#')[0]!)
    }}>{route => {
      if (route === 'root') return <NavPage headerVisible={false} class="flex-1 bg-plane">
        <View class="flex-row pr-2 items-center pt-2 pb-2 gap-2" style={{ paddingLeft: touchPageValue('m-page-inset'), gap: touchPageValue('m-content-gap') }}>
          <If when={home()}><Image src={brandLogo()} accessible={false} class="w-7 h-7" /></If>
          <Text role="header" class="flex-1 text-foreground" style={touchTextStyle('page')}>{title()}</Text>
          <TouchAction testID="touch-open-appearance" expanded={appearance()} label={g('外观')} onPress={() => appearance.set(true)}>
            <View class="w-9 h-9 rounded-full bg-card items-center justify-center"><Icon name="sliders-horizontal" size={20} /></View>
          </TouchAction>
        </View>
        <If when={home()}><TouchHome active={stack.routes().length === 1 && !appearance()} onOpen={open} onBrowse={browse} /></If>
        <If when={tab() === 'catalog'}><TouchCatalog state={state} onOpen={open} /></If>
        <If when={tab() === 'docs'}><TouchGuides onOpen={open} onBrowse={browse} /></If>
        <TouchTabBar value={tab()} onChange={select} tabs={[
          { value: 'overview', label: g('首页'), icon: 'sparkles', testID: 'touch-tab-home' },
          { value: 'catalog', label: tx('画廊', 'Gallery', 'ギャラリー', '畫廊'), icon: 'dashboard', testID: 'touch-tab-catalog' },
          { value: 'docs', label: g('文档'), icon: 'file', testID: 'touch-tab-docs' },
        ]} />
        <If when={appearance()}><TouchAppearance close={() => appearance.set(false)} /></If>
      </NavPage>
      const page = pageAt(route)
      const lab = route === 'workbench'
      const actions = signal(false)
      return <NavPage headerVisible={false} class="flex-1 bg-plane">
        <View class="flex-1" style={{ paddingBottom: safeArea().bottom }}>
          <TouchNavigationBar testID="touch-detail-nav" title={page ? touchLabel(page) : lab ? labTitle() : categoryTitle(route)}
            left={{ testID: 'touch-catalog-back', label: tx('返回', 'Back', '戻る', '返回'), back: true, onPress: () => stack.pop() }}
            right={page ? { testID: 'touch-more', label: tx('更多', 'More', 'その他', '更多'), onPress: () => actions.set(true) } : undefined} />
          {page ? <TouchDocs page={page} anchor={route.split('#')[1]} state={state} onOpen={open} /> : lab ? <TouchWorkbench /> : <TouchCategory route={route} state={state} onOpen={open} />}
          {page && <If when={actions()}><DocActions page={page} close={() => actions.set(false)} /></If>}
        </View>
      </NavPage>
    }}</NavStack>
    <ToastHost />
  </View>
}
