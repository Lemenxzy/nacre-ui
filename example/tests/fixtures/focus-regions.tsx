import { Text, View, mount, signal } from 'nsh'
import type { InputRef } from 'nsh'
import { Activity, Button, FocusRegion, QueryTable, SearchField, Tabs } from 'nacre-ui'

const page = signal<'a' | 'b'>('a')
const tab = signal<'one' | 'two' | 'three'>('one')
const log = signal<string[]>([])
const query = signal('')
const note = (entry: string) => log.update((list) => [...list, entry])

/** 保活的两页：各挂一个同名区域，只有激活的那页参与 F6 */
function Page(props: { name: 'a' | 'b' }) {
  let focus: (() => void) | undefined
  return (
    <Activity active={page() === props.name} class="flex-1">
      <FocusRegion id="body" order={2} entry={() => focus} class="flex-1 p-2">
        <Button testID={`body-${props.name}`} viewRef={(node) => { focus = () => node.focus() }} onPress={() => note(`body-${props.name}`)}>
          {props.name}
        </Button>
      </FocusRegion>
    </Activity>
  )
}

function FocusRegions() {
  let tabsFocus: (() => void) | undefined
  let tableFocus: (() => boolean) | undefined
  let search: InputRef | null = null
  return (
    <View class="flex-1 bg-background">
      <FocusRegion id="tabs" order={1} entry={() => tabsFocus} class="p-2">
        <Tabs
          variant="rail"
          size="sm"
          orientation="horizontal"
          testID="tabs"
          focusRef={(focus) => { tabsFocus = focus }}
          items={[
            { value: 'one', label: '一', shortLabel: '一', icon: 'user' },
            { value: 'two', label: '二', shortLabel: '二', icon: 'sparkles' },
            { value: 'three', label: '三', shortLabel: '三', icon: 'pencil' },
          ]}
          value={tab()}
          onChange={(value) => value && tab.set(value)}
        />
      </FocusRegion>
      <View class="relative h-16 flex-row">
        <Page name="a" />
        <Page name="b" />
      </View>
      {/* 表格前面是输入框：F6 从输入框进表格（FINDINGS 148） */}
      <FocusRegion id="search" order={2.5} entry={() => (search ? () => search?.focus() : null)} class="p-2">
        <SearchField testID="search" value={query()} onChange={(value) => query.set(value)} inputRef={(node) => { search = node }} />
      </FocusRegion>
      <FocusRegion id="table" order={3} entry={() => (tableFocus ? () => void tableFocus?.() : null)} class="flex-1">
        <QueryTable
          testID="sample"
          focusRef={(focus) => { tableFocus = focus }}
          columns={[{ key: 'customer', title: '客户' }]}
          rows={[{ customer: '林嘉怡' }, { customer: '陈子安' }]}
          onOpen={(row) => note(`open-${row.customer}`)}
        />
      </FocusRegion>
      <Button testID="switch-page" onPress={() => page.set(page() === 'a' ? 'b' : 'a')}>切页</Button>
      <Text testID="state">{`tab:${tab()} ${log().join(',')}`}</Text>
    </View>
  )
}

mount(FocusRegions)
