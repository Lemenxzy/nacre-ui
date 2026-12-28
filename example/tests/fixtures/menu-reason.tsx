import { Text, View, host, mount, signal } from 'nsh'
import { Button, ContextMenuHost, DropdownMenu, GrowMenu, LongPressMenu, QueryTable, actionMenu, openContextMenu } from 'nacre-ui'
import type { RowAction } from 'nacre-ui'

/** 不能选的原因（disabledReason）与外链标记（external）：下拉菜单、账号菜单和它的子菜单、手机长按菜单、表格行尾的按钮和「更多」、右键菜单、批量栏 */
type Row = { id: string; name: string }
const LONG = '这张看板正在被另一位同事编辑，等对方保存或退出之后才能修改。着急的话可以先复制一份，在副本上改好，再请对方合并回来，副本不会影响原来的看板'

mount(() => {
  const table = host.params.table === true
  const last = signal('-')
  const allowed = signal(false)
  const grow = signal(false)
  // 「推送」「编辑」要跑一会儿，点「完成」才结束
  let finish = () => {}
  const start = (what: string) => {
    last.set(what)
    return new Promise<void>((resolve) => { finish = resolve })
  }
  const actions = (row: Row): RowAction[] => [
    { key: 'view', label: '查看', run: () => last.set(`view ${row.id}`) },
    { key: 'push', label: '推送', disabled: !allowed(), disabledReason: '没有推送权限', run: () => start(`push ${row.id}`) },
    { key: 'edit', label: '编辑', disabled: !allowed(), disabledReason: '没有编辑权限', run: () => start(`edit ${row.id}`) },
    { key: 'copy', label: '复制', run: () => last.set(`copy ${row.id}`) },
  ]
  if (table) return (
    <View class="flex-1 bg-background p-4 gap-3">
      <View class="flex-row gap-3"><Button testID="allow" onPress={() => allowed.set(true)}>给权限</Button><Button testID="finish" onPress={() => finish()}>完成</Button><Text testID="last">{last()}</Text></View>
      <View class="h-72 w-180 max-w-full">
        <QueryTable
          testID="table"
          columns={[{ key: 'name', title: '名称', width: 120 }]}
          rows={[{ id: 'a', name: '售后' }, { id: 'b', name: '开户' }]}
          rowKey={(row: Row) => row.id}
          rowActions={actions}
          inlineActions={2}
          selection={{ actions: () => [
            { key: 'batch-push', label: '推送', disabled: !allowed(), disabledReason: '选中的看板里有没有推送权限的', run: () => last.set('batch') },
            { key: 'batch-copy', label: '复制', disabled: true, run: () => {} },
          ] }}
          onRowContextMenu={(row: Row, _index: number, at) => void openContextMenu(actionMenu(actions(row), row, at), at)}
        />
      </View>
      <ContextMenuHost />
    </View>
  )
  return (
    <View testID="page" class="flex-1 bg-background p-4 gap-2 items-start">
      <Text testID="last">{last()}</Text>
      <DropdownMenu
        testID="menu"
        align="start"
        trigger={<Button testID="menu-trigger">操作</Button>}
        items={() => [
          { label: '查看', icon: 'eye', onSelect: () => last.set('view') },
          { label: '推送', icon: 'send', detail: '每天', disabled: !allowed(), disabledReason: '没有推送权限', onSelect: () => last.set('push') },
          { label: '修改看板', icon: 'pencil', disabled: true, disabledReason: LONG, onSelect: () => last.set('edit') },
          { label: '移到分组', disabled: true, disabledReason: '还没有分组', submenu: [] },
          { label: '导出', disabled: true },
          { label: '允许', testID: 'menu-allow', onSelect: () => allowed.set(true) },
        ]}
      />
      <DropdownMenu
        testID="links"
        align="start"
        trigger={<Button testID="links-trigger">外链</Button>}
        items={() => [
          { label: '拨号', shortcut: '⌘D', onSelect: () => {} },
          { label: '产品使用指南', icon: 'file', external: true, onSelect: () => last.set('guide') },
        ]}
      />
      <DropdownMenu
        testID="checks"
        align="start"
        trigger={<Button testID="checks-trigger">带勾</Button>}
        items={() => [
          { label: '紧凑', checked: true, onSelect: () => {} },
          { label: '宽松', checked: false, shortcut: '⌘2', onSelect: () => {} },
          { label: '产品使用指南', external: true, onSelect: () => {} },
          { label: '帮助中心', testID: 'checks-help', external: true, shortcut: '⌘3', onSelect: () => {} },
          { label: '公告', testID: 'checks-news', external: true, checked: false, onSelect: () => {} },
        ]}
      />
      <LongPressMenu testID="long" items={() => [
        { label: '复制', icon: 'copy', onSelect: () => last.set('copied') },
        { label: '撤回', icon: 'undo', testID: 'long-recall', disabled: true, disabledReason: '超过两分钟就不能撤回了，可以改发一条更正，说明前面那条写错了，再把正确的内容和办理时间重新发给客户，请对方以后面这条为准', onSelect: () => last.set('recalled') },
      ]}><Text>长按这条消息</Text></LongPressMenu>
      <LongPressMenu testID="ink" variant="inverse" items={() => [
        { type: 'heading', label: '可以做的' },
        { label: '转发', detail: '3 人已读', onSelect: () => last.set('forwarded') },
        { label: '编辑', disabled: true, disabledReason: '只能改自己发的消息' },
      ]}><Text class="text-foreground">长按反色菜单</Text></LongPressMenu>
      <Button testID="grow-trigger" onPress={() => grow.set(true)}>账号</Button>
      <GrowMenu testID="grow" open={grow()} onClose={() => grow.set(false)} left={16} bottom={24} width={240}
        items={[
          { label: '空闲', checked: true, onSelect: () => {} },
          { label: '小休', checked: false, disabled: true, disabledReason: '还有 2 个进行中的会话，全部结束或者转给别的同事之后才能小休，现在可以先停止接新会话', onSelect: () => {} },
          { label: '离开', testID: 'grow-away', submenu: [
            { label: '用餐', disabled: true, disabledReason: LONG, onSelect: () => {} },
            { label: '培训', onSelect: () => last.set('training') },
          ] },
          { label: '换班', testID: 'grow-shift', disabled: true, disabledReason: '今天没有可换的班次', submenu: [{ label: '早班', onSelect: () => last.set('early') }] },
          { type: 'separator' },
          { label: '帮助中心', testID: 'grow-help', external: true, shortcut: '⌘3', onSelect: () => {} },
          { label: '意见反馈', icon: 'chat', external: true, onSelect: () => last.set('feedback') },
          { label: '退出登录', icon: 'logout', onSelect: () => {} },
        ]}
      />
    </View>
  )
})
