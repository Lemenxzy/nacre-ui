import { Text, View, signal } from 'nsh'
import type { DockAreaLayout } from 'nsh/base'
import { Dock, DockDragPreview, DockDropIndicator, DockIconTab, DockTabs, DropdownMenu, IconButton, Segmented, TEXT_SIZE } from 'nacre-ui'
import type { DockDropTarget, DockGroupSize, DropdownEntry, IconName } from 'nacre-ui'
import { tx } from '../i18n'

type Panel = 'member' | 'copilot' | 'knowledge' | 'note' | 'quickReply'

const ICONS: Record<Panel, IconName> = { member: 'user', copilot: 'sparkles', knowledge: 'search', note: 'pencil', quickReply: 'zap' }

const labelOf = (panel: Panel) =>
  ({
    member: tx('客户资料', 'Profile', '顧客情報', '客戶資料'),
    copilot: tx('AI 助手', 'AI assistant', 'AI アシスタント', 'AI 助手'),
    knowledge: tx('知识库', 'Knowledge base', 'ナレッジベース', '知識庫'),
    note: tx('小记', 'Notes', 'メモ', '小記'),
    quickReply: tx('快捷语', 'Quick replies', '定型文', '快捷語'),
  })[panel]

/** 菜单里每点一次，分栏动多少 */
const STEP = 40

// 分隔条只能拖，菜单里给一份同样的操作；这个方向上没有别的组就不列
function sizeItems(group: DockGroupSize): DropdownEntry[] {
  const row = (label: string, axis: 'horizontal' | 'vertical', by: number): DropdownEntry => ({ label, disabled: !group.canResize(axis, by), onSelect: () => group.resize(axis, by) })
  const has = (axis: 'horizontal' | 'vertical') => group.canResize(axis, STEP) || group.canResize(axis, -STEP)
  return [
    ...(has('horizontal') ? [row(tx('加宽', 'Wider', '幅を広げる', '加寬'), 'horizontal', STEP), row(tx('变窄', 'Narrower', '幅を狭める', '變窄'), 'horizontal', -STEP)] : []),
    ...(has('vertical') ? [row(tx('加高', 'Taller', '高くする', '加高'), 'vertical', STEP), row(tx('变矮', 'Shorter', '低くする', '變矮'), 'vertical', -STEP)] : []),
  ]
}

export function DockUsage() {
  const layout = signal<DockAreaLayout>({
    center: {
      type: 'split',
      axis: 'horizontal',
      children: [
        { type: 'split', axis: 'vertical', children: [{ type: 'tabs', panels: ['member', 'copilot', 'knowledge'] }, { type: 'tabs', panels: ['note'] }] },
        { type: 'tabs', panels: ['quickReply'] },
      ],
    },
  })
  const changes = signal(0)
  const target = signal<DockDropTarget | null>(null)
  return (
    <View class="gap-2">
      <View class="h-100 rounded-xl border border-border overflow-hidden">
        <Dock
          testID="dock-demo"
          class="flex-1"
          variant="split"
          layout={layout()}
          onLayoutChange={(e) => {
            layout.set(e.layout)
            changes.update((n) => n + 1)
          }}
          onDropTarget={(t) => target.set(t)}
          handleAccessibilityLabel={tx('调整面板大小', 'Resize panels', 'パネルのサイズを変更', '調整面板大小')}
          panels={(['member', 'copilot', 'knowledge', 'note', 'quickReply'] as Panel[]).map((id) => ({ id, closable: false, zoomable: false }))}
          renderTab={(tab) => (
            <DockIconTab
              testID={`dock-demo-tab-${tab.panel}`}
              icon={ICONS[tab.panel as Panel]}
              accessibilityLabel={labelOf(tab.panel as Panel)}
              selected={tab.active}
            />
          )}
          renderToolbar={(tab, group) => (
            <DropdownMenu
              align="end"
              items={() => sizeItems(group)}
              trigger={(open) => (
                <IconButton testID={`dock-demo-more-${tab.panel}`} icon="more" size="sm" label={tx('调整这一组的大小', 'Resize this group', 'このグループのサイズを変更', '調整這一組的大小')} expanded={open()} />
              )}
            />
          )}
          renderDragPreview={(tab) => <DockDragPreview icon={ICONS[tab.panel as Panel]} label={labelOf(tab.panel as Panel)} />}
          renderPanel={(panel) => (
            <View testID={`dock-demo-panel-${panel.id}`} class="flex-1 p-(--space-panel)">
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{labelOf(panel.id as Panel)}</Text>
            </View>
          )}
        />
      </View>
      <Text testID="dock-demo-changes" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {`${tx('布局变化', 'Layout changes', 'レイアウト変更', '佈局變化')} ${changes()}`}
      </Text>
      <Text testID="dock-demo-target" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {`${tx('落点', 'Drop target', 'ドロップ先', '落點')} ${target() ? target()!.side ?? 'center' : '-'}`}
      </Text>
    </View>
  )
}

export function DockParts() {
  return (
    <View class="flex-row items-center gap-4">
      <View class="flex-row items-center gap-1">
        <DockIconTab icon="user" accessibilityLabel={tx('客户资料', 'Profile', '顧客情報', '客戶資料')} selected />
        <DockIconTab icon="sparkles" accessibilityLabel={tx('AI 助手', 'AI assistant', 'AI アシスタント', 'AI 助手')} selected={false} />
        <DockIconTab icon="pencil" accessibilityLabel={tx('小记', 'Notes', 'メモ', '小記')} selected={false} />
      </View>
      <DockDragPreview testID="dock-parts-preview" icon="pencil" label={tx('小记', 'Notes', 'メモ', '小記')} />
      <View class="w-40 h-24 rounded-xl border border-border">
        <DockDropIndicator testID="dock-parts-indicator" />
      </View>
    </View>
  )
}

type Entry = Panel[]

/** 面板拆出来成为独立条目，插到 `before` 前面；null 放末尾 */
function detach(entries: Entry[], panel: Panel, before: Panel | null): Entry[] {
  const rest = entries.map((entry) => entry.filter((p) => p !== panel)).filter((entry) => entry.length > 0)
  const at = before === null ? rest.length : rest.findIndex((entry) => entry.includes(before))
  return [...rest.slice(0, at), [panel], ...rest.slice(at)]
}

export function DockTabsDemo() {
  const entries = signal<Entry[]>([['member'], ['copilot', 'note'], ['knowledge']])
  const value = signal<Panel | null>('member')
  const detached = signal('-')
  const item = (panel: Panel) => ({ value: panel, label: labelOf(panel), icon: ICONS[panel] })
  return (
    <View class="w-70 max-w-full gap-2">
      <View class="h-12 flex-row items-center px-2 rounded-xl border border-border">
        <DockTabs
          testID="dock-tabs-demo"
          accessibilityLabel={tx('工具', 'Tools', 'ツール', '工具')}
          entries={entries().map((entry) => entry.map(item))}
          value={value()}
          onChange={(panel) => value.set(panel)}
          onDetach={(panel, before) => {
            entries.set(detach(entries(), panel, before))
            detached.set(`${panel} ${before ?? '-'}`)
          }}
          itemTestID={(panel) => `dock-tabs-demo-${panel}`}
          groupTestID={(first) => `dock-tabs-demo-combo-${first}`}
        />
      </View>
      <Text testID="dock-tabs-demo-detached" class={`${TEXT_SIZE.small} text-muted-foreground`}>
        {`${tx('拖出', 'Detached', '分離', '拖出')} ${detached()}`}
      </Text>
    </View>
  )
}

const DEFAULT_ENTRIES: Entry[] = [['member'], ['copilot'], ['knowledge'], ['note'], ['quickReply']]

export function DockTabsMoreDemo() {
  const entries = signal(DEFAULT_ENTRIES)
  const value = signal<Panel>('member')
  const width = signal<'narrow' | 'wide'>('narrow')
  const item = (panel: Panel) => ({
    value: panel,
    label: labelOf(panel),
    icon: ICONS[panel],
    badge: panel === 'quickReply' ? { label: tx('3 条未读', '3 unread', '未読 3 件', '3 條未讀') } : undefined,
  })
  return (
    <View class="w-70 max-w-full items-start gap-3">
      <Segmented
        testID="dock-more-width"
        size="sm"
        accessibilityLabel={tx('栏宽', 'Width', '幅', '欄寬')}
        value={width()}
        options={[{ value: 'narrow', label: tx('放不下', 'Tight', '狭い', '放不下') }, { value: 'wide', label: tx('放得下', 'Roomy', '広い', '放得下') }]}
        onChange={(next) => width.set(next)}
      />
      <View class="h-12 flex-row items-center px-2 rounded-xl border border-border" style={{ width: width() === 'narrow' ? 160 : 240 }}>
        <DockTabs
          testID="dock-more-demo"
          accessibilityLabel={tx('工具', 'Tools', 'ツール', '工具')}
          entries={entries().map((entry) => entry.map(item))}
          value={value()}
          onChange={(panel) => value.set(panel)}
          onDetach={(panel, before) => entries.set(detach(entries(), panel, before))}
          itemTestID={(panel) => `dock-more-demo-${panel}`}
          more={{
            label: tx('更多工具', 'More tools', 'その他のツール', '更多工具'),
            testID: 'dock-more-demo-more',
            items: () => [{ label: tx('恢复默认顺序', 'Reset order', '並び順を元に戻す', '恢復預設順序'), onSelect: () => entries.set(DEFAULT_ENTRIES) }],
          }}
        />
      </View>
    </View>
  )
}

export function DockSingle() {
  const mode = signal<'single' | 'split'>('single')
  return (
    <View class="w-105 max-w-full items-start gap-3">
      <Segmented
        testID="dock-single-mode"
        size="sm"
        accessibilityLabel={tx('怎么摆', 'Arrangement', '配置', '怎麼擺')}
        value={mode()}
        options={[{ value: 'single', label: tx('并成一组', 'One group', '1 グループ', '併成一組') }, { value: 'split', label: tx('分栏', 'Split', '分割', '分欄') }]}
        onChange={(value) => mode.set(value)}
      />
      <View class="self-stretch h-60 rounded-xl border border-border overflow-hidden">
        <Dock
          testID="dock-single"
          class="flex-1"
          variant={mode()}
          defaultLayout={{
            center: { type: 'split', axis: 'horizontal', children: [{ type: 'tabs', panels: ['member', 'copilot'] }, { type: 'tabs', panels: ['note'] }] },
          }}
          handleAccessibilityLabel={tx('调整面板大小', 'Resize panels', 'パネルのサイズを変更', '調整面板大小')}
          panels={(['member', 'copilot', 'note'] as const).map((id) => ({ id, closable: false, zoomable: false }))}
          renderTab={(tab) => <DockIconTab testID={`dock-single-tab-${tab.panel}`} icon={ICONS[tab.panel as Panel]} accessibilityLabel={labelOf(tab.panel as Panel)} selected={tab.active} />}
          renderPanel={(panel) => (
            <View testID={`dock-single-panel-${panel.id}`} class="flex-1 p-(--space-panel)">
              <Text class={`${TEXT_SIZE.body} text-foreground`}>{labelOf(panel.id as Panel)}</Text>
            </View>
          )}
        />
      </View>
    </View>
  )
}
