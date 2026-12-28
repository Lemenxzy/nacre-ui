import { Image, Text, View, windowSize } from 'nsh'
import type { JSX } from 'nsh'
import { Button, FOCUS_OUTLINE, IconButton } from 'nacre-ui'
import { brandLogo } from './brandArt'
import { tx } from '../../docs/i18n'
import { Gallery } from '../Gallery'
import { g } from './lang'
import { DESKTOP_PAGES, type GalleryPage } from './pages'
import { DesktopHome } from './DesktopHome'
import { Catalog, CatalogSidebar, createCatalog } from './Catalog'

type Navigation = {
  current: () => string
  onNavigate: (key: string) => void
  collapsed: () => boolean
  toggle: () => void
}

export type DesktopShell = {
  pages: readonly GalleryPage[]
  navigation: (props: Navigation) => JSX.Element
  catalogSidebar: (collapsed: () => boolean) => JSX.Element
  focusGroup: () => void
  focusSearch: () => void
  render: (page: GalleryPage, navigate: Navigation['onNavigate'], compact: () => boolean) => JSX.Element | undefined
}

// 桌面启动页与组件验收基线分开。Web 播放器仍按原有锚点打开示例，不打包桌面首页。
const pages = DESKTOP_PAGES.filter(page => page.key !== 'ai').flatMap((page): GalleryPage[] => page.key === 'overview' ? [
  DESKTOP_PAGES.find(item => item.key === 'ai')!,
  { ...page, key: 'catalog', label: '组件画廊', icon: 'columns', summary: '', sections: [] },
  { ...page, label: '首页', summary: 'Nacre UI', sections: [] },
  { ...page, key: 'baseline', icon: 'clipboard-check', label: '组件基线', get summary() { return page.summary } },
] : [page])

function NavigationBar(props: Navigation) {
  const primary = [
    { key: 'catalog', label: '组件画廊' },
    { key: 'quick-start', label: '文档' },
    { key: 'ai', label: 'AI 与 MCP' },
  ]
  const active = () => ['overview', 'catalog', 'ai'].includes(props.current()) ? props.current() : 'quick-start'
  return (
    <View class="flex-row items-center gap-2 flex-1">
      <If when={windowSize().width >= 720}>
        <IconButton testID="desktop-sidebar" icon="sidebar-left" size="md" expanded={!props.collapsed()} onPress={props.toggle}
          label={props.collapsed() ? tx('展开侧栏', 'Expand sidebar', 'サイドバーを展開', '展開側欄') : tx('收起侧栏', 'Collapse sidebar', 'サイドバーを折りたたむ', '收合側欄')} />
      </If>
      <View testID="desktop-home" role="button" accessibilityLabel={g('首页')} onPress={() => props.onNavigate('overview')}
        class={`flex-row items-center gap-2 rounded-lg pr-2 ${FOCUS_OUTLINE}`}>
        <Image src={brandLogo()} accessible={false} class="w-7 h-7" />
        <If when={windowSize().width >= 620 && (windowSize().width < 1100 || windowSize().width >= 1180)}>
          <Text class="text-heading font-bold text-foreground">Nacre UI</Text>
        </If>
      </View>
      <If when={windowSize().width >= 880}>
        <Each of={primary} key={(item) => item.key}>
          {(item) => (
            <Button testID={`desktop-link-${item().key}`} size="md" variant={active() === item().key ? 'secondary' : 'ghost'}
              onPress={() => props.onNavigate(item().key)}>{g(item().label)}</Button>
          )}
        </Each>
      </If>
    </View>
  )
}

export function DesktopGallery() {
  const catalog = createCatalog()
  const category = (group: string) => {
    catalog.clear()
    catalog.group.set(group)
  }
  const shell: DesktopShell = {
    pages,
    navigation: (props) => <NavigationBar {...props} />,
    catalogSidebar: (collapsed) => <CatalogSidebar state={catalog} collapsed={collapsed()} />,
    focusGroup: catalog.focusGroup,
    focusSearch: catalog.focusSearch,
    render(page, navigate, compact) {
      if (page.key === 'catalog') return <Catalog state={catalog} compact={compact()} onNavigate={navigate} />
      if (page.key === 'overview') return <DesktopHome onNavigate={navigate} onBrowse={(group) => {
        category(group)
        navigate('catalog')
      }} />
    },
  }
  return <Gallery desktop={shell} />
}
