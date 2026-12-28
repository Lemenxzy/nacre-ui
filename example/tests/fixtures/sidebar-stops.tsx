import { Text, View, mount, signal } from 'nsh'
import type { JSX, ViewRef } from 'nsh'
import { Button, Sidebar, SidebarGroup, SidebarItem } from 'nacre-ui'

/** 侧栏前后各有一个按钮；两组导航项中间夹着一个能开合的组标题，当前页是最后一项 */
const at = signal('')
const page = signal('b2')
const nodes = new Map<string, ViewRef>()
const Mark = (props: { name: string; children: JSX.Element }) => <View onFocusIn={() => at.set(props.name)} onFocusOut={() => at.set('')}>{props.children}</View>
const Item = (props: { name: string; right?: string }) => (
  <Mark name={props.name}>
    <SidebarItem testID={props.name} icon="chat" label={props.name} selected={page() === props.name} buttonRef={(node) => nodes.set(props.name, node)}
      onPress={() => page.set(props.name)} onEnterContent={props.right ? () => nodes.get(props.right!)?.focus() : undefined} />
  </Mark>
)

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <Mark name="before"><Button testID="before" onPress={() => {}}>before</Button></Mark>
    <View class="h-64">
      <Sidebar>
        <SidebarGroup><Item name="a1" right="b1" /><Item name="a2" /></SidebarGroup>
        <SidebarGroup title="B" collapsible testID="group-b"><Item name="b1" /><Item name="b2" /></SidebarGroup>
      </Sidebar>
    </View>
    <Mark name="after"><Button testID="after" onPress={() => {}}>after</Button></Mark>
    <Text testID="at">{`at ${at()}`}</Text>
    <Text testID="page">{`page ${page()}`}</Text>
  </View>
))
