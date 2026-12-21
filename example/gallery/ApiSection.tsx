import { Text, View, computed, signal } from 'nsh'
import { Button, Card, SearchField, Tag, EMPTY_VALUE } from 'nacre-ui'
import { API, UNRESOLVED } from './api.generated'
import { tx } from '../../docs/i18n'
import { propertyText } from '../../docs/property-text'
import { chromeOf } from '../../docs/locale'
import { galleryLocale } from './lang'

const c = () => chromeOf(galleryLocale())
import type { ApiProp } from './api.generated'
import { Section } from './Section'

/**
 * 组件页末尾的「API」：每个组件一张属性表（名字、类型、默认值、说明），由 scripts/ui-api.ts 从源码生成，
 * 改 props 或 JSDoc 后重新生成；CI 的 ui-check 检查生成物没过期
 */
export function ApiSection(props: { components: string[]; bare?: boolean; filter?: string; onFilter?: (value: string) => void }) {
  const names = () => props.components.filter((name) => name in API || UNRESOLVED.includes(name))
  if (!props.bare) {
    return <If when={names().length > 0}>
      <Section title="API" testID="gallery-api">
        <Each of={names()} key={(name) => name}>
          {(name) => <ApiTable name={name()} rows={rowsFor(name())} />}
        </Each>
      </Section>
    </If>
  }

  const required = signal(false)
  const tables = computed(() => apiTables(props.components, props.filter, required()))
  const reset = () => { props.onFilter?.(''); required.set(false) }
  return (
    <View testID="gallery-api" class="gap-3">
      <View class="flex-row items-center gap-2">
        <SearchField testID="doc-api-search" class="flex-1 min-w-0" size="sm" value={props.filter ?? ''} onChange={(v) => props.onFilter?.(v)}
          placeholder={tx('搜索组件、属性、类型或说明', 'Filter components, props, types or descriptions', 'コンポーネント・属性・型・説明を検索', '搜尋元件、屬性、類型或說明')} />
        <Button testID="doc-api-required" variant="outline" pressed={required()} size="sm" onPress={() => required.set(!required())}>
          {tx('只看必填', 'Required only', '必須のみ', '只看必填')}
        </Button>
      </View>
      <Each of={tables()} key={(t) => t.name}>
        {(t) => <ApiTable name={t().name} rows={t().rows} />}
      </Each>
      <If when={!tables().length}>
        <View class="items-center gap-2 py-4">
          <Text class="text-body text-muted-foreground">{tx('没有匹配的属性', 'No matching props', '該当する属性なし', '沒有符合的屬性')}</Text>
          <Button testID="doc-api-reset" variant="outline" size="sm" onPress={reset}>
            {tx('清空筛选', 'Clear filters', '絞り込みを解除', '清除篩選')}
          </Button>
        </View>
      </If>
    </View>
  )
}

export function apiTables(components: string[], filter?: string, required = false) {
  const names = components.filter(name => name in API || UNRESOLVED.includes(name))
  const query = filter?.trim().toLowerCase() ?? ''
  // 从页首点击家族成员时精确定位到对应表，避免名称也出现在其他成员的类型中。
  const exact = names.find((name) => name.toLowerCase() === query)
  return names.flatMap((name) => {
    if (exact && exact !== name) return []
    const rows = rowsFor(name).filter((row) => {
      if (required && !row.required) return false
      return exact || [name, row.name, row.type, row.default, row.doc].join(' ').toLowerCase().includes(query)
    })
    return rows.length || (!required && (!query || exact)) ? [{ name, rows }] : []
  })
}

function rowsFor(name: string) {
  return (API[name] ?? []).map((row) => ({ ...row, doc: propertyText(galleryLocale(), name, row.name, row.doc) }))
}

/** 四列（150 + 200 + 80 + 说明 ≥ 240，列距 3 × 12）放得下的最小表宽；更窄时每个属性改成上下排，不撑出卡片 */
const WIDE_MIN = 706

function ApiTable(props: { name: string; rows: ApiProp[] }) {
  const rows = () => props.rows
  const width = signal(0)
  const wide = () => width() === 0 || width() >= WIDE_MIN
  return (
    <Card variant="outline" size="sm" testID={`gallery-api-${props.name}`}>
      <View class="flex-row items-center gap-2">
        <Text class="text-body font-semibold text-foreground">{props.name}</Text>
        <Text class="text-caption text-muted-foreground">{UNRESOLVED.includes(props.name) ? c().seeSource : rows().length ? tx(`${rows().length} 个属性`, `${rows().length} props`, `${rows().length} 件の属性`, `${rows().length} 個屬性`) : c().noProps}</Text>
      </View>
      <If when={rows().length > 0}>
        <View testID={`gallery-api-${props.name}-table`} class="min-w-0" onLayout={(e) => width.set(e.bounds.size.width)}>
          <If when={wide()}>
            <View class="flex-row gap-3 py-1.5 border-b border-border">
              <Text class="w-[150px] text-caption text-muted-foreground">{c().prop}</Text>
              <Text class="w-[200px] text-caption text-muted-foreground">{c().type}</Text>
              <Text class="w-[80px] text-caption text-muted-foreground">{c().default}</Text>
              <Text class="flex-1 min-w-0 text-caption text-muted-foreground">{c().description}</Text>
            </View>
          </If>
          <Each of={rows()} key={(row) => row.name}>
            {(row, index) => (
              <If when={wide()} else={<ApiRowStacked row={row()} first={index() === 0} />}>
                <ApiRow row={row()} first={index() === 0} />
              </If>
            )}
          </Each>
        </View>
      </If>
    </Card>
  )
}

/** 行间线画在行顶（表头下已有线，第一行不再画）：最后一行底下不留线 */
function ApiRow(props: { row: ApiProp; first: boolean }) {
  return (
    <View class="flex-row items-start gap-3 py-1.5" classList={{ 'border-t border-border': !props.first }}>
      <View class="w-[150px] flex-row items-center gap-1.5">
        <Text class="shrink min-w-0 text-small font-medium text-foreground">{props.row.name}</Text>
        <If when={props.row.required}>
          <Tag size="sm" variant="text" tone="destructive" label={c().required} />
        </If>
      </View>
      <Text class="w-[200px] text-small text-muted-foreground">{props.row.type}</Text>
      <Text class="w-[80px] text-small text-muted-foreground tabular-nums">{props.row.default ?? EMPTY_VALUE}</Text>
      <Text class="flex-1 min-w-0 text-small text-foreground">{props.row.doc ?? ''}</Text>
    </View>
  )
}

/** 窄表：属性名、必填与默认值一行，类型一行，说明一行 */
function ApiRowStacked(props: { row: ApiProp; first: boolean }) {
  return (
    <View class="gap-0.5 py-2" classList={{ 'border-t border-border': !props.first }}>
      <View class="flex-row items-center gap-1.5">
        <Text class="shrink min-w-0 text-small font-medium text-foreground">{props.row.name}</Text>
        <If when={props.row.required}>
          <Tag size="sm" variant="text" tone="destructive" label={c().required} />
        </If>
        <If when={props.row.default}>
          <Text class="shrink min-w-0 text-caption text-muted-foreground tabular-nums">{`${c().default} ${props.row.default}`}</Text>
        </If>
      </View>
      <Text class="text-small text-muted-foreground">{props.row.type}</Text>
      <If when={props.row.doc}>
        <Text class="text-small text-foreground">{props.row.doc ?? ''}</Text>
      </If>
    </View>
  )
}
