import { Text, View, signal } from 'nsh'
import { IconButton, PresenceDot, SidebarStatusEntry, TEXT_SIZE, SeparatedText, joinText } from 'nacre-ui'
import { tx } from '../i18n'

export function SidebarStatusEntryUsage() {
  const open = signal(false)
  const online = signal(false)
  const title = () => tx('电话', 'Phone', '電話', '電話')
  const statusParts = () => (online() ? [tx('香港热线', 'HK line', '香港回線', '香港熱線'), tx('在线', 'Online', 'オンライン', '在線')] : [tx('离线', 'Offline', 'オフライン', '離線')])
  return (
    <View class="w-60 p-2 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status"
        title={title()}
        label={joinText([title(), ...statusParts()])}
        icon="headset"
        collapsed={false}
        trailing={() => <SeparatedText class={`truncate ${TEXT_SIZE.small} text-muted-foreground`} parts={statusParts()} />}
        overlay={(inMenu) => <If when={online()}><PresenceDot ring kind="online" label={joinText(statusParts())} testID={inMenu ? undefined : 'sidebar-status-dot'} /></If>}
        action={<IconButton testID="sidebar-status-action" size="xs" surface="chrome" icon="phone" label={tx('拨号', 'Dial', 'ダイヤル', '撥號')} onPress={() => {}} />}
        onPress={() => open.set(true)}
        menu={{
          open: open(),
          onClose: () => open.set(false),
          testID: 'sidebar-status-menu',
          closeTestID: 'sidebar-status-close',
          items: [
            { label: tx('香港热线', 'HK line', '香港回線', '香港熱線'), checked: online(), keepOpen: true, onSelect: () => online.set(!online()) },
            { type: 'separator' },
            { label: tx('拨号…', 'Dial…', 'ダイヤル…', '撥號…'), shortcut: '⌃⌘N', disabled: !online(), onSelect: () => {} },
          ],
        }}
      />
    </View>
  )
}

export function SidebarStatusEntryCollapsed() {
  const open = signal(false)
  const title = () => tx('电话', 'Phone', '電話', '電話')
  const status = () => tx('小休', 'Break', '休憩', '小休')
  return (
    <View class="flex-row gap-3 p-2 rounded-xl border border-border">
      <SidebarStatusEntry
        testID="sidebar-status-collapsed"
        title={title()}
        label={joinText([title(), status()])}
        icon="headset"
        collapsed
        trailing={() => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{status()}</Text>}
        overlay={() => <PresenceDot ring kind="break" label={status()} />}
        onPress={() => open.set(true)}
        menu={{ open: open(), onClose: () => open.set(false), items: [{ label: tx('香港热线', 'HK line', '香港回線', '香港熱線'), checked: true, keepOpen: true, onSelect: () => {} }] }}
      />
      <SidebarStatusEntry
        title={title()}
        label={joinText([tx('电话', 'Phone', '電話', '電話'), tx('通话中 02:31', 'In call 02:31', '通話中 02:31', '通話中 02:31')])}
        icon="headset"
        collapsed
        leading={<Text class={`${TEXT_SIZE.caption} tabular-nums text-sidebar-foreground`}>02:31</Text>}
        onPress={() => {}}
      />
    </View>
  )
}
