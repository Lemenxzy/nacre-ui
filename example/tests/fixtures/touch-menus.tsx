import { Text, View, mount, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, DropdownMenu, LongPressMenu, PresenceDot } from 'nacre-ui'

// 触控菜单夹具：DropdownMenu 触控端（点按锚在按钮旁）与 LongPressMenu（长按锚在内容旁）；platform: 'ios' 打开
const log = signal<string[]>([])
const status = signal('online')
const extraAllowed = signal(true)
const push = (entry: string) => log.set([...log(), entry])
let bubble: ViewRef | undefined
mount(() => (
  <View class="p-4 gap-6 flex-1 bg-background">
    <View class="flex-row justify-end">
      <DropdownMenu
        trigger={<Button testID="status-trigger">{status()}</Button>}
        items={() => [
          { label: '在线', checked: status() === 'online', leading: <PresenceDot kind="online" />, onSelect: () => status.set('online') },
          { label: '小休', checked: status() === 'break', leading: <PresenceDot kind="break" />, onSelect: () => status.set('break') },
        ]}
      />
    </View>
    <DropdownMenu trigger={<Button testID="empty-trigger">空</Button>} items={() => [false, null]} />
    {/* 带 testID 与 selectLike：触控端 testID 同桌面生效（行区、可选的行），selectLike 只在桌面生效 */}
    <DropdownMenu
      testID="named"
      selectLike
      trigger={(open) => <Button testID="named-trigger" expanded={open()}>{status()}</Button>}
      items={() => [
        { type: 'heading', label: '状态' },
        { label: '在线', checked: status() === 'online', onSelect: () => status.set('online') },
        { label: '小休', checked: status() === 'break', onSelect: () => status.set('break') },
      ]}
    />
    {/* 子菜单：点父行原地换成子项，顶上一行返回 */}
    <DropdownMenu
      testID="nested"
      trigger={<Button testID="nested-trigger">{status()}</Button>}
      items={() => [
        { label: '在线', checked: status() === 'online', onSelect: () => status.set('online') },
        {
          label: '小休',
          checked: ['break', 'meeting'].includes(status()),
          submenu: [
            { label: '小休', checked: status() === 'break', onSelect: () => status.set('break') },
            { label: '会议', checked: status() === 'meeting', onSelect: () => status.set('meeting') },
          ],
        },
      ]}
    />
    {/* 按权限增减的项写 testID：别的项增减时它们的 id 不变；没写的仍按序号 */}
    <Button testID="stable-toggle" onPress={() => extraAllowed.set(!extraAllowed())}>{extraAllowed() ? '有附加项' : '无附加项'}</Button>
    <DropdownMenu
      testID="stable"
      trigger={<Button testID="stable-trigger">稳定</Button>}
      items={() => [
        { testID: 'stable-first', label: '第一项', onSelect: () => push('first') },
        extraAllowed() && { testID: 'stable-extra', label: '附加项', onSelect: () => push('extra') },
        { label: '最后一项', onSelect: () => push('last') },
      ]}
    />
    <LongPressMenu
      testID="row"
      items={() => [
        { label: '复制', icon: 'copy', onSelect: () => push('copy') },
        { type: 'separator' },
        { label: '删除', icon: 'trash', destructive: true, onSelect: () => push('delete') },
        { label: '不可用', disabled: true, onSelect: () => push('disabled') },
      ]}
    >
      {(openMenu) => (
        <View testID="row-body" class="h-12 px-4 justify-center" onPress={() => push('tap')} onLongPress={openMenu}>
          <Text class="text-foreground">长按我</Text>
        </View>
      )}
    </LongPressMenu>
    {/* 聊天消息的用法：不压蒙层、菜单反色 */}
    <LongPressMenu testID="inverse" variant="inverse" items={() => [{ label: '回复', icon: 'reply', onSelect: () => push('reply') }, { label: '复制', icon: 'copy', onSelect: () => push('copy') }]}>
      <View testID="inverse-body" class="h-12 px-4 justify-center">
        <Text class="text-foreground">长按我（反色）</Text>
      </View>
    </LongPressMenu>
    {/* 旧写法仍可用 */}
    <LongPressMenu testID="inverse-old" scrim={false} inverse items={() => [{ label: '回复', icon: 'reply', onSelect: () => push('reply') }]}>
      <View testID="inverse-old-body" class="h-12 px-4 justify-center">
        <Text class="text-foreground">长按我（旧写法）</Text>
      </View>
    </LongPressMenu>
    {/* 聊天消息的用法：整行接长按，只亮右侧的气泡（anchor），菜单右沿贴气泡右沿 */}
    <LongPressMenu testID="anchored" anchor={() => bubble} anchorRadius={18} anchorDecor={() => <View testID="anchored-decor" class="absolute w-2 h-3 bg-muted" style={{ right: -6, bottom: 0 }} />} align="end" items={() => [{ label: '复制', icon: 'copy', onSelect: () => push('copy') }]}>
      <View testID="anchored-row" class="py-4 flex-row justify-end">
        <View testID="anchored-bubble" ref={(r) => (bubble = r)} class="w-40 h-12 px-4 justify-center rounded-2xl bg-muted">
          <Text class="text-foreground">长按气泡</Text>
        </View>
      </View>
    </LongPressMenu>
    <LongPressMenu testID="plain" items={() => []}>
      <Text class="text-foreground">没有菜单</Text>
    </LongPressMenu>
    <Text testID="log">{log().join(',') || '-'}</Text>
  </View>
))
