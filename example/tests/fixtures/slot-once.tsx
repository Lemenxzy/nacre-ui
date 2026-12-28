import { Text, View, mount, signal } from 'nsh'
import {
  Alert, Avatar, Badge, Button, Disclosure, DropdownMenu, EmptyState, FilterBar, ListRow, MediaButton, PageIntro, Pager, Popover, SectionHeader, SelectTrigger, Sidebar, SidebarItem, SidebarStatusEntry,
  StatCard, StatStrip, Tabs, TextField, ToolbarButton,
} from 'nacre-ui'
import { CallPanelHeader } from 'nacre-ui/call'
import { ChatBubble, ChatMessage, ComposerFrame } from 'nacre-ui/chat'

/** 每个插槽放一个探针：组件函数跑一次记一次。插槽内容只该建一次（`<If when={props.x}>{props.x}</If>` 会读两次、建两份） */
const counts = signal<Record<string, number>>({})

function Probe(props: { name: string }) {
  counts.set({ ...counts(), [props.name]: (counts()[props.name] ?? 0) + 1 })
  return <Text>{props.name}</Text>
}

const ready = signal(false)
let instances = 0
function ConditionalAction() {
  const instance = ++instances
  return <If when={ready()}><Text testID="conditional-action">{`instance ${instance}`}</Text></If>
}

mount(() => (
  <View class="p-4 gap-4 flex-1 bg-background">
    <SectionHeader title="section" icon={<Probe name="section-icon" />} extra={<Probe name="section-extra" />} action={<Probe name="section-action" />} />
    <PageIntro title="intro" leading={<Probe name="intro-leading" />} aside={<Probe name="intro-aside" />}><Probe name="intro-children" /></PageIntro>
    <ListRow title="row" leading={<Probe name="row-leading" />} trailing={<Probe name="row-trailing" />} actions={<Probe name="row-actions" />} />
    <StatStrip items={[{ label: 'a', value: '1' }]} trailing={<Probe name="strip-trailing" />} />
    <EmptyState title="empty" illustration={<Probe name="empty-illustration" />} action={<Probe name="empty-action" />} />
    {/* inline 只显示标题：插画不该建 */}
    <EmptyState size="inline" title="inline" illustration={<Probe name="inline-illustration" />} />
    <Disclosure title="disc" expanded={false} onPress={() => {}} leading={<Probe name="disc-leading" />} suffix={<Probe name="disc-suffix" />}
      trailing={<Probe name="disc-trailing" />} actions={<Probe name="disc-actions" />} />
    <Tabs items={[{ value: 'a', label: 'A' }]} value="a" onChange={() => {}} trailing={<Probe name="tabs-trailing" />} />
    <StatCard title="stat" value="1" viz={<Probe name="stat-viz" />} />
    <Alert actions={<Probe name="alert-actions" />}><Probe name="alert-children" /></Alert>
    <View class="flex-row gap-2">
      <Avatar name="Ann" badge={<Probe name="avatar-badge" />} />
      <MediaButton label="media" overlay={<Probe name="media-overlay" />}><View class="w-8 h-8" /></MediaButton>
    </View>
    <View class="flex-row gap-2">
      <Button><Probe name="button-children" /></Button>
      <ToolbarButton label="tb"><Probe name="toolbar-children" /></ToolbarButton>
      <SelectTrigger value="v" trailing={<Probe name="select-trailing" />} />
    </View>
    <CallPanelHeader title="call" actions={<Probe name="call-actions" />} />
    <ComposerFrame orientation="vertical" accessibilityLabel="消息" footer={<Probe name="composer-footer" />} />
    {/* 自带编辑器的：给没给只看有没有这个属性，不能为了判断先建一份 */}
    <ComposerFrame orientation="vertical" accessibilityLabel="消息"><Probe name="composer-children" /></ComposerFrame>
    <View class="flex-row gap-2">
      <Popover open={false} onOpenChange={() => {}} trigger={<Button><Probe name="popover-trigger" /></Button>}><Text>popover</Text></Popover>
      <DropdownMenu items={() => []} trigger={<Button><Probe name="menu-trigger" /></Button>} />
    </View>
    <FilterBar variant="collapsed" fields={[{ key: 'id', label: 'ID', type: 'text' }]} values={{}} onChange={() => {}} leading={<Probe name="filter-leading" />} />
    {/* 横排没有底栏：footer 不该建 */}
    <ComposerFrame accessibilityLabel="消息" footer={<Probe name="composer-inline-footer" />} />
    <ChatMessage side="incoming" first last avatar={<Probe name="chat-avatar" />} leading={<Probe name="chat-leading" />} actions={<Probe name="chat-actions" />} actionsVisible
      below={<Probe name="chat-below" />} footer={<Probe name="chat-footer" />}>
      <ChatBubble side="incoming" first last author="Ann" status={<Probe name="bubble-status" />} quote={<Probe name="bubble-quote" />}><Probe name="bubble-children" /></ChatBubble>
    </ChatMessage>
    <TextField accessibilityLabel="单行" trailing={<Probe name="text-trailing" />} />
    <TextField accessibilityLabel="多行" multiline trailing={<Probe name="text-m-trailing" />} footer={<Probe name="text-m-footer" />} />
    {/* 单行没有 footer：不该建 */}
    <TextField accessibilityLabel="单行没有底栏" footer={<Probe name="text-single-footer" />} />
    <Pager page={1} pageSize={20} total={40} onPage={() => {}} leading={<Probe name="pager-leading" />} />
    <View class="flex-row h-24">
      <Sidebar header={<Probe name="sidebar-header" />}>
        <SidebarItem icon="chat" label="item" trailing={<Probe name="sidebar-item-trailing" />} />
        <SidebarStatusEntry label="phone" title="phone" icon="phone" collapsed={false} action={<Probe name="status-action" />} leading={<Probe name="status-leading-expanded" />} />
        <SidebarStatusEntry label="phone" title="phone" icon="phone" collapsed leading={<Probe name="status-leading" />} />
      </Sidebar>
    </View>
    <Text testID="counts">{JSON.stringify(counts())}</Text>
    <SectionHeader title="conditional" action={<ConditionalAction />} />
    <Button testID="toggle-action" onPress={() => ready.set(!ready())}>Toggle</Button>
  </View>
))
