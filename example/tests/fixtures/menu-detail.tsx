import { View, mount, signal } from 'nsh'
import { Button, DropdownMenu, GrowMenu } from 'nacre-ui'

// 菜单项的 detail（行尾补充说明）：GrowMenu 与 DropdownMenu 各一份，macos、ios 都用它打开
mount(() => {
  const grow = signal(false)
  return (
    <View class="flex-1 justify-end items-start p-6 gap-2 bg-background">
      <DropdownMenu
        trigger={<Button testID="dropdown-trigger">热线</Button>}
        align="start"
        items={() => [
          { label: '热线 A', detail: '登录中', checked: true, onSelect: () => {} },
          { label: '热线 B', checked: false, shortcut: '⌘1', onSelect: () => {} },
        ]}
      />
      {/* 一行放得下，但写了换行：菜单里只画第一行 */}
      <DropdownMenu
        trigger={<Button testID="two-line-trigger">核对</Button>}
        align="start"
        items={() => [
          { testID: 'two-line', label: '核对', detail: '下班前处理完\n确认后才发给客户', onSelect: () => {} },
          { testID: 'one-line', label: '归档', detail: '下班前处理完确认后才发给客户', onSelect: () => {} },
        ]}
      />
      {/* 带外链图标的放不下，不带的放得下 */}
      <DropdownMenu
        trigger={<Button testID="external-trigger">帮助</Button>}
        align="start"
        items={() => [
          { testID: 'external-row', label: '指南', detail: '在浏览器里打开需要先登录公司的账号再查看，没有账号先找管理员开通，开通以后再来看', external: true, onSelect: () => {} },
          { testID: 'plain-row', label: '公告', detail: '在这个窗口里打开不用再登录', onSelect: () => {} },
        ]}
      />
      <Button testID="grow-trigger" onPress={() => grow.set(true)}>话务状态</Button>
      <GrowMenu testID="grow-menu" open={grow()} onClose={() => grow.set(false)} left={24} bottom={24} width={240}
        items={[
          { label: '空闲', detail: '可接来电', checked: true, onSelect: () => {} },
          { label: '小休', detail: '不接呼入，可外呼', checked: false, onSelect: () => {} },
        ]}
      />
    </View>
  )
})
