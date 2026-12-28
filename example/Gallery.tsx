import { canonicalPageKey } from '../docs/page-aliases'
// 组件库画廊：库测试与截图都开它，不开主应用。
import { Scroll, Text, View, cleanup, computed, keymap, signal, windowSize } from 'nsh'
import type { InputRef, ViewRef } from 'nsh'
import { Button, Card, FocusRegion, IconButton, Kbd, ScrollArea, SearchField, SelectMenu, SelectTrigger, Sidebar, SidebarGroup, SidebarItem, Tag, ToastHost, ContextMenuHost, animateLayout, scrollbarTheme, SeparatorDot } from 'nacre-ui'
import { g, galleryLocale, pageLabel } from './gallery/lang'
import { matchingPages } from './gallery/search'
import type { DesktopShell } from './gallery/DesktopGallery'
import { GROUPS, DESKTOP_PAGES } from './gallery/pages'
import type { GalleryPage } from './gallery/pages'
import { ApiSection } from './gallery/ApiSection'
import { ComponentDocPage, GuideDocPage } from './gallery/DocPage'
import type { DocNav } from './gallery/DocPage'
import { ReadingPane, readingScroll } from './gallery/ReadingPane'
import { visibleRange } from './gallery/tiles/TileStage'
import type { ReadingNav } from './gallery/ReadingPane'
import { GalleryToolbar, type Scheme } from './gallery/GalleryToolbar'
import { Overview } from './gallery/Overview'
import { tx } from '../docs/i18n'

/** 分类页的页头：用途、覆盖的组件、该用 / 不该用（总览页只有用途） */
function PageHeader(props: { page: GalleryPage }) {
  return (
    <View testID={`gallery-page-${props.page.key}`} class="gap-4 pb-2">
      <Text class="text-heading font-semibold text-foreground">{pageLabel(props.page.key, props.page.label)}</Text>
      <Text class="text-body text-muted-foreground">{props.page.summary}</Text>
      <If when={props.page.components.length > 0}>
        <View class="flex-row flex-wrap gap-1.5">
          <Each of={props.page.components} key={(name) => name}>
            {(name) => <Tag tone="neutral" label={name()} />}
          </Each>
        </View>
      </If>
      <If when={props.page.dos.length > 0}>
        <View class="flex-row gap-4">
          <Rules title="该用" tone="success" items={props.page.dos} />
          <Rules title="不该用" tone="destructive" items={props.page.donts} />
        </View>
      </If>
    </View>
  )
}

function Rules(props: { title: string; tone: 'success' | 'destructive'; items: string[] }) {
  return (
    <Card variant="muted" size="sm" class="flex-1">
      <View class="flex-row">
        <Tag tone={props.tone} label={props.title} />
      </View>
      <Each of={props.items} key={(item) => item}>
        {(item) => <View class="flex-row gap-2"><Text class="text-small text-foreground"><SeparatorDot textSize="small" color="inherit" /></Text><Text class="flex-1 text-small text-foreground">{item()}</Text></View>}
      </Each>
    </Card>
  )
}

/** 上一页 / 下一页：按导航顺序 */
function pageNav(PAGES: readonly GalleryPage[], key: string): { prev: DocNav; next: DocNav } {
  const i = PAGES.findIndex((p) => p.key === key)
  const at = (n: number): DocNav => (PAGES[n] ? { key: PAGES[n]!.key, label: pageLabel(PAGES[n]!.key, PAGES[n]!.label) } : null)
  return { prev: at(i - 1), next: at(i + 1) }
}

/** embedded：嵌在文档站里，站点顶栏已有品牌，侧栏不再重复。onOpenDoc：给了就是站点里的精简组件页（只留示例，文字在站点组件文档页，见 ComponentDocPage）。autoFocus：首帧把焦点放到侧栏当前项（原生画廊总是这样；嵌入时只有整页画廊要，刷新后直接按键就能用） */
export function Gallery(props: { desktop?: DesktopShell; initialPage?: string; scheme?: Scheme; onNavigate?: (key: string) => void; embedded?: boolean; autoFocus?: boolean; onOpenDoc?: (key: string) => void } = {}) {
  const desktop = props.desktop
  const PAGES = desktop?.pages ?? DESKTOP_PAGES
  const initialPage = canonicalPageKey(props.initialPage ?? 'overview')
  const current = signal(PAGES.some((p) => p.key === initialPage) ? initialPage! : 'overview')
  // 侧栏高亮与正文分开：高亮跟键盘立即走，正文在连按时等停下再换（换页要重建整页，
  // 每按一下都换会在重页上掉帧，↑↓ 连按显得拖，2026-11-30 用户反馈）
  const highlighted = signal(current())
  const closedGroups = signal<string[]>([])
  // 窄窗才换成下拉导航。手动收起走 Sidebar 的图标态，保留同一棵导航和右侧正文。
  const narrow = () => windowSize().width < 720
  const sidebarCollapsed = signal(false)
  const toggleSidebar = () => {
    animateLayout('spatial')
    sidebarCollapsed.set(!sidebarCollapsed())
  }
  let settleTimer: ReturnType<typeof setTimeout> | undefined
  let lastChoice = 0
  const navigate = (key: string) => {
    if (settleTimer) { clearTimeout(settleTimer); settleTimer = undefined }
    highlighted.set(key)
    const group = PAGES.find((p) => p.key === key)?.group
    if (group && closedGroups().includes(group)) closedGroups.update((groups) => groups.filter((item) => item !== group))
    if (key === current()) return
    current.set(key)
    props.onNavigate?.(key)
  }
  const choose = (key: string) => {
    const now = Date.now()
    const rapid = now - lastChoice < 260
    lastChoice = now
    if (!rapid) return navigate(key)
    highlighted.set(key)
    if (settleTimer) clearTimeout(settleTimer)
    settleTimer = setTimeout(() => navigate(key), 160)
  }
  const query = signal('')
  const groupOpen = (group: string) => !!query().trim() || !closedGroups().includes(group)
  const toggleGroup = (group: string) => {
    closedGroups.update((groups) => groups.includes(group) ? groups.filter((g) => g !== group) : [...groups, group])
  }
  cleanup(() => { if (settleTimer) clearTimeout(settleTimer) })
  const results = computed(() => matchingPages(PAGES, sidebarCollapsed() ? '' : query()))
  const match = (p: GalleryPage) => results().includes(p)
  const page = () => PAGES.find((p) => p.key === current()) ?? PAGES[0]!
  // 区域①的入口：当前页那一项；它被搜索过滤掉时落在搜索框
  const navItems = new Map<string, ViewRef>()
  let navSearch: InputRef | undefined
  let searchButton: ViewRef | undefined
  let compactNav: ViewRef | undefined
  let focusAfterExpand = false
  const searchNav = () => {
    if (sidebarCollapsed()) {
      focusAfterExpand = true
      toggleSidebar()
      return
    }
    navSearch?.focus()
    navSearch?.setSelection(0, query().length)
  }
  // 键盘遍历只聚焦当前可见的控件。激活搜索按钮或按 ⌘K 才展开侧栏。
  const focusSearchControl = () => sidebarCollapsed() ? searchButton?.focus() : searchNav()
  const navEntry = () => {
    if (desktop && current() === 'catalog' && !narrow()) return desktop.focusGroup
    if (narrow()) return compactNav ? () => compactNav?.focus() : null
    const item = (sidebarCollapsed() || groupOpen(page().group)) && match(page()) ? navItems.get(current()) : undefined
    if (item) return () => item.focus()
    return (sidebarCollapsed() ? searchButton : navSearch) ? focusSearchControl : null
  }
  const focusNav = () => navEntry()?.()
  // 进了正文的示例（页签、代码块、控件）之后 ←→ 归控件自己：Esc 从正文任何位置回到侧栏当前项。
  // 弹层开着时 Esc 先被弹层的取消接走；输入框里不抢 Esc（notEditing）
  keymap.bind({ escape: () => focusNav() }, { when: 'notEditing' })
  keymap.bind({ 'mod+k': () => {
    if (desktop && current() === 'catalog') return desktop.focusSearch()
    if (narrow()) return compactNav?.focus()
    searchNav()
  } })
  let firstLayout = true
  let pane: ViewRef | undefined
  let pendingPage: string | undefined
  const atReadingEntry = signal(false)
  const readingNav = (key: string): ReadingNav => ({
    backToNav: focusNav,
    onEntryFocus: (focused) => atReadingEntry.set(focused),
    paneReady(node) {
      if (current() !== key) return
      pane = node
      if (pendingPage === key) { pendingPage = undefined; node.focus() }
    },
  })
  let initialAnchor: string | undefined
  const focusPage = (destination: string) => {
    const [key = '', anchor] = destination.split('#')
    initialAnchor = anchor
    if (current() === key && pane) return pane.focus()
    pendingPage = key
    navigate(key)
  }
  return (
    <View testID="ui-gallery" class="flex-1 bg-background antialiased">
    {desktop ? <GalleryToolbar scheme={props.scheme} leading={desktop.navigation({
      current, onNavigate: focusPage, collapsed: sidebarCollapsed, toggle: toggleSidebar,
    })} /> : null}
    <View class="flex-1 min-h-0" classList={{ 'flex-row': !narrow() }} onLayout={() => {
      if (firstLayout) { firstLayout = false; if (!props.embedded || props.autoFocus) focusNav() }
    }}>
      <If when={narrow()} else={
      <View class={desktop ? 'bg-sidebar border-r border-border' : 'm-2 rounded-xl bg-sidebar border border-border overflow-hidden'}>
      <Sidebar variant={sidebarCollapsed() ? 'collapsed' : 'default'} testID="gallery-shell-nav">
        <FocusRegion id="gallery-nav" order={1} class="flex-1 min-h-0" entry={navEntry}>
        <If when={!!desktop && current() === 'catalog'} else={
        <View class="flex-1 min-h-0">
        <View class="pb-2">
          <If when={!sidebarCollapsed()} else={
            <IconButton testID="gallery-search-expand" icon="search" size="md" label={g('搜索组件')}
              viewRef={(node) => { searchButton = node }} onPress={searchNav} />
          }>
            <View onLayout={() => {
              if (!focusAfterExpand) return
              focusAfterExpand = false
              searchNav()
            }}>
              <SearchField testID="gallery-nav-search" inputRef={(node) => (navSearch = node)} size="md" variant="filled"
                trailing={<If when={!query()}><Kbd variant="plain">⌘ K</Kbd></If>} value={query()} onChange={query.set}
                placeholder={g('搜索组件')} accessibilityLabel={g('搜索组件')} onSubmit={() => {
                  const first = results()[0]
                  if (first) { navigate(first.key); navItems.get(first.key)?.focus() }
                }} />
            </View>
          </If>
        </View>
        {/* 导航单独滚动 */}
        <View role="navigation" accessibilityLabel={g('组件')} class="flex-1 min-h-0">
        <ScrollArea fade class="flex-1 min-h-0">
          <If when={!results().length}>
            <View class="gap-2 items-center py-4">
              <Text class="text-small text-muted-foreground">{tx('未找到组件或示例', 'No matching pages', '該当するページなし', '找不到元件或範例')}</Text>
              <Button variant="outline" size="sm" testID="gallery-clear" onPress={() => { query.set(''); navSearch?.focus() }}>
                {tx('清空搜索', 'Clear search', '検索をクリア', '清除搜尋')}
              </Button>
            </View>
          </If>
          <Each of={[...GROUPS]} key={(group) => group}>
            {(group) => (
              <If when={PAGES.some((p) => p.group === group() && match(p))}>
                <SidebarGroup testID={`gallery-group-${group()}`} title={g(group())}
                  collapsible={!query().trim()} open={groupOpen(group())} onOpenChange={() => toggleGroup(group())}
                  expandLabel={tx('展开', 'Expand', '展開', '展開') + ' ' + g(group())}
                  collapseLabel={tx('收起', 'Collapse', '折りたたむ', '收合') + ' ' + g(group())}>
                  <Each of={PAGES.filter((p) => p.group === group() && match(p))} key={(p) => p.key}>
                    {(p) => (
                      <SidebarItem
                        testID={`gallery-go-${p().key}`}
                        buttonRef={(node) => navItems.set(p().key, node)}
                        icon={p().icon}
                        label={pageLabel(p().key, p().label)}
                        selected={highlighted() === p().key}
                        // 画廊：↑↓ 直接切页（像 Finder 侧栏）
                        arrowActivates
                        navGroup="gallery"
                        onPress={() => choose(p().key)}
                        onEnterContent={() => focusPage(p().key)}
                        // 组件列表只占一个 Tab 停点，Tab 进正文，Shift+Tab 回搜索入口
                        tabOut={{ next: () => focusPage(highlighted()), previous: focusSearchControl }}
                      />
                    )}
                  </Each>
                </SidebarGroup>
              </If>
            )}
          </Each>
        </ScrollArea>
        </View>
        <If when={!sidebarCollapsed()}><Text class="px-2 pt-1 text-caption text-muted-foreground">
          {g(!atReadingEntry() ? '↑↓ 选组件　→ 看正文' : page().doc?.kind === 'component' ? '← / Esc 回侧栏　→ 进示例' : '← / Esc 回侧栏　Tab 走控件')}
        </Text></If>
        </View>
        }>
          {desktop?.catalogSidebar(sidebarCollapsed)}
        </If>
        </FocusRegion>
      </Sidebar>
      </View>
      }>
        <FocusRegion id="gallery-nav" order={1} class="shrink-0" entry={navEntry}>
          <View class="px-3 pt-2">
            <SelectMenu
              block
              testID="gallery-compact-nav"
              accessibilityLabel={g('搜索组件')}
              options={PAGES.map((p) => ({ value: p.key, label: pageLabel(p.key, p.label) }))}
              value={current()}
              onChange={(key) => navigate(key)}
              trigger={(open) => <SelectTrigger block testID="gallery-compact-nav" expanded={open()} viewRef={(node) => { compactNav = node }} prefix={g('组件库')} value={pageLabel(page().key, page().label)} accessibilityLabel={g('搜索组件')} />}
            />
          </View>
        </FocusRegion>
      </If>
      <View class="flex-1 min-h-0 min-w-0">
        <View class="flex-1">
          <View class="flex-1 overflow-hidden">
            {desktop ? null : <GalleryToolbar scheme={props.scheme} />}
            {/* 换页、换语言重建内容：每页的示例状态各自独立，滚动回顶；示例里的 tx() 初值跟着换 */}
            <Each of={[`${current()}|${galleryLocale()}`]} key={(key) => key}>
              {() => {
                pane = undefined
                const p = page()
                const navigation = readingNav(p.key)
                const anchor = initialAnchor
                initialAnchor = undefined
                if (p.doc) {
                  const nav = pageNav(PAGES, p.key)
                  return p.doc.kind === 'guide' ? (
                    <GuideDocPage doc={p.doc} prev={nav.prev} next={nav.next} onNavigate={focusPage} navigation={navigation} />
                  ) : (
                    <ComponentDocPage initialAnchor={anchor} doc={p.doc} group={p.group} examples={p.examples ?? {}} extras={p.sections}
                      prev={nav.prev} next={nav.next} onNavigate={focusPage} navigation={navigation} onOpenDoc={props.onOpenDoc}
                      labelOf={(key) => { const match = PAGES.find((item) => item.key === key); return match ? pageLabel(key, match.label) : key }} />
                  )
                }
                const reading = readingScroll()
                return (
                  <ReadingPane nav={navigation} label={pageLabel(p.key, p.label)} scroll={reading}>
                    <Scroll testID="gallery-scroll" class="flex-1" scrollbar={scrollbarTheme()} ref={reading.ref} scrollEventThrottle={50}
                      onLayout={(e) => { reading.onLayout(e); visibleRange.set({ top: 0, height: e.bounds.size.height }) }}
                      onScroll={(e) => { reading.onScroll(e); visibleRange.set({ top: e.offset.y, height: e.size.height }) }}>
                      <View class="p-5 gap-6">
                        {desktop?.render(p, focusPage, narrow) ?? (p.key === 'overview' ? <Overview onNavigate={focusPage} /> : <PageHeader page={p} />)}
                        <Each of={p.sections} key={(_, index) => index}>
                          {(Section) => {
                            const Render = Section()
                            return <Render />
                          }}
                        </Each>
                        <ApiSection components={p.components} />
                      </View>
                    </Scroll>
                  </ReadingPane>
                )
              }}
            </Each>
          </View>
        </View>
      </View>
    </View>
      <ToastHost />
      <ContextMenuHost />
    </View>
  )
}
