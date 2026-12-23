import { Avatar, ListPreview, SectionList } from 'nacre-ui'
import { Button } from 'nacre-ui'
import { View, mount, signal } from 'nsh'

/** 列表三件套的边界：长标题、无时间、SectionList 的选中模式与条件头像 */
const ITEMS = [
  { id: 'a', day: '今天', name: '出金审核组', excerpt: '出金三天还没到账' },
  { id: 'b', day: '今天', name: '开户组', excerpt: '想开通美股期权权限，出金后再说' },
  { id: 'c', day: '昨天', name: '出金复核', excerpt: '修改绑定手机号' },
]
const LONG = '欧阳明远国际控股有限公司客户服务中心（香港）与新加坡、东京、伦敦、纽约分部联合处理的跨境出金与开户投诉专项组'

mount(() => {
  const mode = signal<'opened' | 'checked' | 'current'>('opened')
  const keyword = signal('出金')
  const avatar = signal(true)
  const cursor = signal<number | null>(0)
  return (
    <View class="flex-row gap-4 p-4 bg-background flex-1">
      <View class="w-75 gap-3">
        <ListPreview testID="lp-long" title={LONG} time="15:41" excerpt="长标题压到最窄时与时间隔 8" />
        <ListPreview testID="lp-notime" title={LONG} excerpt="没有时间时标题铺满整行" />
        <View class="flex-row gap-2">
          <Button testID="mode-checked" onPress={() => mode.set('checked')}>checked</Button>
          <Button testID="mode-current" onPress={() => mode.set('current')}>current</Button>
          <Button testID="clear-keyword" onPress={() => keyword.set('')}>clear</Button>
          <Button testID="toggle-avatar" onPress={() => avatar.set(!avatar())}>avatar</Button>
        </View>
        <View class="w-75 h-90 border border-border">
          <SectionList
            testID="polish"
            items={ITEMS}
            section={(m) => m.day}
            layout="preview"
            opened={mode() === 'opened' ? 0 : null}
            active={mode() === 'current' ? cursor : undefined}
            checked={mode() === 'checked' ? (_, index) => index === 0 : undefined}
            onOpen={() => {}}
            renderRow={(m) => ({
              testID: `polish-${m.id}`,
              leading: <If when={avatar()}><Avatar testID={`polish-avatar-${m.id}`} name={m.name} size={32} /></If>,
              content: <ListPreview testID={`polish-body-${m.id}`} title={m.name} excerpt={m.excerpt} excerptLines={1} keyword={keyword()} />,
            })}
          />
        </View>
      </View>
    </View>
  )
})
