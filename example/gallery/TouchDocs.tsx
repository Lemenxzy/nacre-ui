import { Scroll, Text, View, computed, signal } from 'nsh'
import { touchContentInset, touchPageValue, touchTextStyle, Button, Icon, Segmented, TouchAction, TouchGroup, TouchRow, TouchSearchField, TouchSheet, joinText } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import { chromeOf, localizeDoc } from '../../docs/locale'
import { examplesForDevice, type ComponentDoc } from '../../docs/types'
import { PAGE_IMPORTS } from '../../docs/generated/imports'
import { apiTables } from './ApiSection'
import { CodeBlock, ExampleBlock, Prose, copyForAi, phoneText, type PhoneLayout } from './DocPage'
import { galleryLocale } from './lang'
import type { CatalogState } from './catalogData'
import type { GalleryPage } from './pages'
import { pageAt, touchLabel } from './touchCategories'

const c = () => chromeOf(galleryLocale())
/** 示例自己就是整行或分组卡的，不再套一层留白白卡（见 ExampleBlock 的 PhoneLayout） */
const PHONE_LAYOUT: Record<string, PhoneLayout> = {
  TextFieldTouchNote: 'bare', ListTouchActions: 'bare', ComboboxTouchLabels: 'bare', FilterBarCollapsed: 'flush', RadioWithDescription: 'flush',
  // 列表、单选整行、滚动区、骨架行：手机上去掉示例自带的描边，直接铺在白卡里
  ...Object.fromEntries(['ListUsage', 'ListTwoLine', 'ListManage', 'ListDisabledCompound', 'ListFixedHeight', 'RadioRows',
    'ScrollAreaUsage', 'ScrollAreaPlain', 'ScrollAreaHorizontal', 'SkeletonListRow'].map((fn) => [fn, 'flush' as const])),
  ComboboxTouchForm: 'flush', TouchNavigationUsage: 'bare',
  // 指标卡放在 plane 上（看板的版式），手机页底就是 plane，示例直接放在页底上
  StatCardUsage: 'bare', StatCardDetail: 'bare', StatCardSelectable: 'bare', StatCardStates: 'bare', CardTile: 'bare',
  // 示例自带描边框（会话流、空态区、列表框、输入外框…）：套进白卡后两层圆角不同心，只留两侧边距放在灰底上
  ...Object.fromEntries([
    'CardUsage', 'CardSurfaces', 'CardFlush', 'InviteCard', 'TrafficReport', 'ReplyEditor',
    'FilterBarUsage', 'FilterBarOverflow',
    'SkeletonCard',
    'TabsUsage', 'TabsOverflow', 'ComposerUsage', 'ComposerStreaming', 'ComposerDisabled',
  ].map((fn) => [fn, 'framed' as const])),
  // 设置项示例本身是整行 TouchRow
  SwitchSettings: 'flush',
}


export function DocActions(props: { page: GalleryPage; close: () => void }) {
  const copy = (uri: boolean) => {
    void copyForAi(props.page.key, uri)
    props.close()
  }
  return <TouchSheet open testID="touch-doc-actions" title={touchLabel(props.page)} onClose={props.close} contentHeight={112}
    left={{ testID: 'actions-close', label: tx('关闭', 'Close', '閉じる', '關閉'), onPress: props.close }}>
    <TouchGroup>
      <TouchRow testID="touch-copy-ai" label={c().copyForAi} detail="Markdown" leading={<Icon name="sparkles" />} onPress={() => copy(false)} />
      <TouchRow testID="touch-copy-uri" label={tx('复制 MCP 资源地址', 'Copy MCP URI', 'MCP URI をコピー', '複製 MCP 資源位址')} leading={<Icon name="copy" />} onPress={() => copy(true)} />
    </TouchGroup>
  </TouchSheet>
}

function ApiList(props: { components: string[] }) {
  const query = signal('')
  const required = signal(false)
  const tables = computed(() => apiTables(props.components, query(), required()))
  return <View class="flex-1 gap-3">
    <View class="flex-row items-center" style={{ marginHorizontal: touchPageValue('m-page-inset'), gap: touchPageValue('m-content-gap') }}>
      <View class="flex-1"><TouchSearchField testID="touch-api-search" surface="card" value={query()} onChange={query.set}
        placeholder={tx('搜索属性和类型', 'Find a prop or type', '属性・型を検索', '搜尋屬性和類型')} /></View>
      <Button testID="touch-required" variant="subtle" pressed={required()} onPress={() => required.set(!required())}>{c().required}</Button>
    </View>
    <Scroll class="flex-1" testID="touch-api" keyboardShouldPersistTaps="handled">
      <View class="pt-2 pb-8" style={{ gap: touchPageValue('m-section-gap') }}>
        <Each of={tables()} key={table => table.name}>
          {table => <TouchGroup title={table().name}>
            <If when={!table().rows.length}><TouchRow label={c().noProps} /></If>
            <Each of={table().rows} key={row => row.name}>
              {row => <TouchRow testID={`prop-${table().name}-${row().name}`} content={
                <View style={{ gap: touchPageValue('m-label-gap') }}>
                  <Text class="text-foreground" style={touchTextStyle('row')}>{joinText([row().name, row().required ? c().required : null])}</Text>
                  <Text class="text-m-small font-mono text-text-secondary">{row().type}</Text>
                  <If when={row().default}><Text class="text-m-small text-muted-foreground">{joinText([c().default, row().default])}</Text></If>
                  <If when={row().doc}><Text class="text-m-small text-text-secondary">{row().doc}</Text></If>
                </View>
              } />}
            </Each>
          </TouchGroup>}
        </Each>
        <If when={!tables().length}>
          <View class="items-center gap-2">
            <Text accessibilityLiveRegion="polite" class="text-m-body text-muted-foreground">{tx('没有匹配的属性', 'No matching props', '該当する属性なし', '沒有符合的屬性')}</Text>
            <Button variant="link" onPress={() => { query.set(''); required.set(false) }}>{tx('清空筛选', 'Clear filters', '絞り込みを解除', '清除篩選')}</Button>
          </View>
        </If>
      </View>
    </Scroll>
  </View>
}

function Guidance(props: { doc: ComponentDoc; onOpen: (key: string) => void }) {
  const doc = props.doc
  const sections = [
    { title: c().dos, lines: doc.dos },
    { title: c().donts, lines: doc.donts },
    { title: c().accessibility, lines: doc.a11y ?? [] },
    { title: c().keyboard, lines: doc.keyboard?.map(item => joinText([item.keys, item.action])) ?? [] },
  ].filter(section => section.lines.length)
  const related = doc.related?.map(pageAt).filter((page): page is GalleryPage => !!page) ?? []
  return <Scroll class="flex-1" testID="touch-guidance">
    <View class="pt-2 pb-8" style={{ gap: touchPageValue('m-section-gap') }}>
      <Text class="text-foreground" style={{ ...touchTextStyle('body'), paddingHorizontal: touchContentInset() }}>{doc.touchSummary ?? phoneText(doc.summary)}</Text>
      <If when={PAGE_IMPORTS[doc.key]}>{code =>
        <View class="px-2 pb-2 bg-card rounded-3xl" style={{ marginHorizontal: touchPageValue('m-page-inset'), borderCurve: 'continuous' }}><CodeBlock phone testID="touch-import" code={code()} /></View>}
      </If>
      <Each of={sections}>{section => <TouchGroup title={section().title}>
        <Each of={section().lines}>{line => <TouchRow label={line()} />}</Each>
      </TouchGroup>}</Each>
      <If when={related.length}>
        <TouchGroup title={c().related}>
          <Each of={related}>{p => <TouchRow chevron label={touchLabel(p())} onPress={() => props.onOpen(p().key)} />}</Each>
        </TouchGroup>
      </If>
    </View>
  </Scroll>
}

export function TouchDocs(props: { page: GalleryPage; anchor?: string; state: CatalogState; onOpen: (key: string) => void }) {
  const page = props.page
  const doc = localizeDoc(page.doc!, galleryLocale()).doc
  if (doc.kind === 'guide') return <Scroll testID={'touch-detail-' + page.key} class="flex-1">
    <View class="mt-2 mb-8 rounded-3xl bg-card" style={{ marginHorizontal: touchPageValue('m-page-inset'), padding: touchPageValue('m-card-inset'), gap: touchPageValue('m-section-gap'), borderCurve: 'continuous' }}>
      <Text class="text-foreground" style={touchTextStyle('row')}>{doc.summary}</Text>
      <Prose phone markdown={doc.markdown} testID="touch-guide-body" />
    </View>
  </Scroll>

  const tab = signal(props.anchor === 'api' ? 'api' : 'examples')
  const saved = () => props.state.favorites().includes(page.key)
  const examples = examplesForDevice(doc, 'touch')
  // 分享到某个示例时，把它置顶，保留同家族的其他示例。
  const target = examples.findIndex(ex => ex.fn === props.anchor)
  if (target > 0) examples.unshift(...examples.splice(target, 1))
  return <View class="flex-1 gap-3">
    <View class="flex-row items-center pr-2 gap-1" style={{ paddingLeft: touchPageValue('m-page-inset') }}>
      <View class="flex-1">
        <Segmented testID="touch-doc-tab" fill tabs accessibilityLabel={touchLabel(page)} value={tab()} onChange={tab.set}
          options={[{ value: 'examples', label: c().examples }, { value: 'usage', label: c().description }, { value: 'api', label: 'API' }]} />
      </View>
      <TouchAction testID="touch-save" accessibilityLabel={saved() ? tx('取消收藏', 'Remove favorite', 'お気に入り解除', '取消收藏') : tx('收藏', 'Add favorite', 'お気に入りに追加', '收藏')}
        onPress={() => props.state.toggle(page.key)}>
        <Icon name={saved() ? 'star-filled' : 'star'} size={20} color={saved() ? 'brand' : 'foreground'} />
      </TouchAction>
    </View>
    <View class="flex-1" classList={{ hidden: tab() !== 'examples' }}>
      <Scroll testID={'touch-detail-' + page.key} class="flex-1" keyboardShouldPersistTaps="handled">
        <View class="pb-8" style={{ gap: touchPageValue('m-section-gap') }}>
          <View style={{ paddingHorizontal: touchContentInset(), gap: touchPageValue('m-label-gap') }}>
            <Text class="text-m-caption text-text-secondary">{joinText(page.components)}</Text>
            <Text class="text-m-small text-muted-foreground">{doc.touchSummary ?? phoneText(doc.summary)}</Text>
          </View>
          <Each of={examples} key={ex => ex.fn}>
            {ex => <ExampleBlock pageKey={doc.key} example={ex()} render={page.examples?.[ex().fn]} phone phoneLayout={PHONE_LAYOUT[ex().fn]} />}
          </Each>
        </View>
      </Scroll>
    </View>
    <If when={tab() === 'usage'}><Guidance doc={doc} onOpen={props.onOpen} /></If>
    <If when={tab() === 'api'}><ApiList components={doc.components} /></If>
  </View>
}
