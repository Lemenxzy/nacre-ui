import { Text, View, signal } from 'nsh'
import { IconButton, PresenceDot, SeparatedText, Sidebar, SidebarGroup, SidebarStatusEntry, TEXT_SIZE, joinText } from 'nacre-ui'
import type { SidebarStatusEntryProps } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

const phone = () => tx('电话', 'Phone', '電話', '電話')
const online = () => tx('在线', 'Online', 'オンライン', '在線')
const line = () => tx('香港热线', 'HK line', '香港回線', '香港熱線')

export function SidebarStatusEntryUsage() {
  const open = signal(false)
  const connected = signal(false)
  const status = () => (connected() ? [line(), online()] : [tx('离线', 'Offline', 'オフライン', '離線')])
  return (
    <View class="w-60 p-0.75 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status"
        label={phone()}
        accessibilityLabel={joinText([phone(), ...status()])}
        icon="headset"
        trailing={() => <SeparatedText class={`truncate ${TEXT_SIZE.small} text-muted-foreground`} parts={status()} />}
        overlay={(inMenu) => <If when={connected()}><PresenceDot variant="overlay" size="sm" kind="online" accessibilityLabel={joinText(status())} testID={inMenu ? undefined : 'sidebar-status-dot'} /></If>}
        action={<IconButton testID="sidebar-status-action" size="xs" surface="chrome" icon="phone" label={tx('拨号', 'Dial', 'ダイヤル', '撥號')} onPress={() => {}} />}
        onPress={() => open.set(true)}
        menu={{
          open: open(),
          onClose: () => open.set(false),
          testID: 'sidebar-status-menu',
          closeTestID: 'sidebar-status-close',
          items: [
            { label: line(), checked: connected(), keepOpen: true, onSelect: () => connected.set(!connected()) },
            { type: 'separator' },
            { label: tx('拨号…', 'Dial…', 'ダイヤル…', '撥號…'), shortcut: '⌃⌘N', disabled: !connected(), onSelect: () => {} },
          ],
        }}
      />
    </View>
  )
}

export function SidebarStatusEntryCollapsed() {
  const open = signal(false)
  const status = () => tx('小休', 'Break', '休憩', '小休')
  const call = () => tx('通话中 02:31', 'In call 02:31', '通話中 02:31', '通話中 02:31')
  return (
    <View class="flex-row gap-3 p-0.75 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status-collapsed"
        variant="collapsed"
        label={phone()}
        accessibilityLabel={joinText([phone(), status()])}
        icon="headset"
        trailing={() => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{status()}</Text>}
        overlay={(inMenu) => <PresenceDot variant="overlay" size="sm" kind="break" accessibilityLabel={status()} testID={inMenu ? undefined : 'sidebar-status-collapsed-dot'} />}
        onPress={() => open.set(true)}
        menu={{ open: open(), onClose: () => open.set(false), items: [{ label: line(), checked: true, keepOpen: true, onSelect: () => {} }] }}
      />
      <SidebarStatusEntry
        testID="sidebar-status-call"
        variant="collapsed"
        tone="success"
        label={phone()}
        accessibilityLabel={joinText([phone(), call()])}
        icon="headset"
        overlay={<PresenceDot variant="overlay" size="sm" kind="online" />}
        onPress={() => {}}
      />
    </View>
  )
}

export function SidebarStatusEntryUrgent() {
  return (
    <View class="flex-row gap-3 p-0.75 rounded-xl border border-border">
      <SidebarStatusEntry testID="sidebar-status-ringing" variant="ringing" label={phone()} accessibilityLabel={joinText([phone(), tx('来电', 'Incoming call', '着信', '來電')])} icon="phone" onPress={() => {}} />
      <SidebarStatusEntry testID="sidebar-status-solid" variant="solid" label={phone()} accessibilityLabel={joinText([phone(), tx('来电', 'Incoming call', '着信', '來電')])} icon="phone" onPress={() => {}} />
    </View>
  )
}

export function SidebarStatusEntryTable() {
  const dot = () => <PresenceDot variant="overlay" size="sm" kind="online" accessibilityLabel={online()} />
  const tail = (text: string) => () => <Text class={`truncate ${TEXT_SIZE.small} text-muted-foreground`}>{text}</Text>
  const states = (props: Partial<SidebarStatusEntryProps>) => [
    () => <View class="w-full"><SidebarStatusEntry label={phone()} icon="headset" trailing={tail(tx('离线', 'Offline', 'オフライン', '離線'))} onPress={() => {}} {...props} /></View>,
    () => <View class="w-full"><SidebarStatusEntry label={phone()} icon="headset" tone="success" overlay={dot()} trailing={tail(online())} onPress={() => {}} {...props} /></View>,
    () => <View class="w-full"><SidebarStatusEntry label={phone()} icon="headset" expanded trailing={tail(online())} onPress={() => {}} {...props} /></View>,
    () => <View class="w-full"><SidebarStatusEntry label={phone()} icon="headset" disabled trailing={tail(tx('没有权限', 'No access', '権限なし', '沒有權限'))} onPress={() => {}} {...props} /></View>,
    () => <View class="w-full"><SidebarStatusEntry label={phone()} icon="headset" trailing={tail(tx('连不上香港热线，正在重试', 'Cannot reach the HK line, retrying', '香港回線に接続できません。再試行中', '連不上香港熱線，正在重試'))} onPress={() => {}} {...props} /></View>,
  ]
  const rail = states({}).map((render) => () => <View class="w-16 h-14 bg-sidebar"><Sidebar variant="rail"><SidebarGroup>{render()}</SidebarGroup></Sidebar></View>)
  return (
    <StateGrid
      labelWidth={72}
      cellWidth={160}
      columns={[tx('平常', 'Default', '通常', '平常'), tx('已接通', 'Connected', '接続中', '已接通'), tx('打开', 'Open', '展開', '打開'), tx('禁用', 'Disabled', '無効', '禁用'), tx('很长', 'Long status', '長い状態', '很長')]}
      rows={[
        { label: 'default', cells: states({}) },
        { label: 'collapsed', cells: states({ variant: 'collapsed' }) },
        { label: 'ringing', cells: states({ variant: 'ringing' }) },
        { label: 'solid', cells: states({ variant: 'solid' }) },
        { label: 'rail', cells: rail },
      ]}
    />
  )
}
