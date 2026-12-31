import { Text, View, host, mount, setTheme, signal } from 'nsh'
import { Button, MenuContent, QueryTable } from 'nacre-ui'
import theme from 'nacre-ui/theme.json'
import whale from '../../../theme/whale.json'

setTheme({ cssVars: { ...theme.cssVars, light: { ...theme.cssVars.light, ...whale.cssVars.light }, dark: { ...theme.cssVars.dark, ...whale.cssVars.dark } } })
const noop = () => {}
const remove = { key: 'remove', label: '删除', destructive: true, run: noop }
const view = { key: 'view', label: '查看', run: noop }
const edit = { key: 'edit', label: '编辑', run: noop }
const rows = [
  { name: '可用', actions: [view, remove] },
  { name: '普通', actions: [view] },
  { name: '收在更多里', actions: [view, edit, remove] },
  { name: '禁用', actions: [view, { ...remove, disabled: true }] },
]
// 单独挂载菜单，避免让表格的页面方向键处理同一次按键。
const menu = Boolean(host.params.menu)
const selected = signal(-1)
host.on('open', (value) => selected.set(Number(value)))
mount(() => (
  <View class="flex-1 p-5 gap-4 bg-background">
    <Text testID="title">操作</Text>
    <View class="flex-row items-center gap-4">
      <Button testID="held" size="sm" tone="destructive" pressed onPress={noop}>删除</Button>
      <Button testID="rest" size="sm" tone="destructive" onPress={noop}>删除</Button>
      <View class="flex-row gap-1">
        <View testID="fill" class="w-4 h-4 bg-danger-action/28" />
        <View class="bg-danger-action/28"><View testID="stroke" class="w-4 h-4 bg-danger-action/45" /></View>
        <View testID="ordinary" class="w-4 h-4 bg-menu-current" />
        <View testID="action" class="w-4 h-4 bg-danger-action-current" />
        <View testID="selected" class="w-4 h-4 bg-selected-tint" />
      </View>
      <If when={menu}>
        <MenuContent width={160} entries={[
          { label: '查看', testID: 'inspect', onSelect: noop },
          { label: '删除', testID: 'remove', destructive: true, onSelect: noop },
          { label: '禁用', testID: 'disabled', destructive: true, disabled: true, onSelect: noop },
        ]} />
      </If>
    </View>
    <View class="flex-1">
      <If when={!menu}>
        <QueryTable testID="table" columns={[{ key: 'name', title: '名称', width: 240 }]} rows={rows} arrowKeys="page"
          opened={selected()} onOpen={noop} rowActions={(row) => row.actions} inlineActions={2} actionsOverflow="strict" openOnPress={false} />
      </If>
    </View>
  </View>
))
