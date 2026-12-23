import { Text, View, signal } from 'nsh'
import type { DockAreaLayout } from 'nsh/base'
import { Dock, DockDragPreview, DockDropIndicator, DockIconTab, DockTabs, DropdownMenu, IconButton, TEXT_SIZE } from 'nacre-ui'
import type { DockDropTarget, IconName } from 'nacre-ui'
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
      <View class="h-100 rounded-lg border border-border overflow-hidden">
        <Dock
          testID="dock-demo"
          class="flex-1"
          compact={false}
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
              label={labelOf(tab.panel as Panel)}
              selected={tab.active}
            />
          )}
          renderToolbar={(tab) => (
            <DropdownMenu
              align="end"
              items={() => [{ label: labelOf(tab.panel as Panel), checked: true, onSelect: () => {} }]}
              trigger={(open) => (
                <IconButton testID={`dock-demo-more-${tab.panel}`} icon="more" size="sm" label={tx('更多工具', 'More tools', 'その他のツール', '更多工具')} expanded={open()} />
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
        <DockIconTab icon="user" label={tx('客户资料', 'Profile', '顧客情報', '客戶資料')} selected />
        <DockIconTab icon="sparkles" label={tx('AI 助手', 'AI assistant', 'AI アシスタント', 'AI 助手')} selected={false} />
        <DockIconTab icon="pencil" label={tx('小记', 'Notes', 'メモ', '小記')} selected={false} />
      </View>
      <DockDragPreview testID="dock-parts-preview" icon="pencil" label={tx('小记', 'Notes', 'メモ', '小記')} />
      <View class="w-40 h-24 rounded-lg border border-border">
        <DockDropIndicator testID="dock-parts-indicator" />
      </View>
    </View>
  )
}

type Entry = Panel[]

export function DockTabsDemo() {
  const entries = signal<Entry[]>([['member'], ['copilot', 'note'], ['knowledge']])
  const value = signal<Panel | null>('member')
  const detached = signal('-')
  const item = (panel: Panel) => ({ value: panel, label: labelOf(panel), icon: ICONS[panel] })
  return (
    <View class="w-70 max-w-full gap-2">
      <View class="h-12 flex-row items-center px-2 rounded-lg border border-border">
        <DockTabs
          testID="dock-tabs-demo"
          accessibilityLabel={tx('工具', 'Tools', 'ツール', '工具')}
          entries={entries().map((entry) => entry.map(item))}
          value={value()}
          onChange={(panel) => value.set(panel)}
          onDetach={(panel, before) => {
            const rest = entries()
              .map((entry) => entry.filter((p) => p !== panel))
              .filter((entry) => entry.length > 0)
            const at = before === null ? rest.length : rest.findIndex((entry) => entry.includes(before))
            entries.set([...rest.slice(0, at), [panel], ...rest.slice(at)])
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
