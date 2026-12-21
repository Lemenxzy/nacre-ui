import { Text, View, mount, signal } from 'nsh'
import { Cascader, ComboboxPopover, HelpTip, SelectMenu, SelectTrigger, TouchCascaderSheet, TouchGroup, TouchComposer, TouchValueRow, TextField } from 'nacre-ui'
import type { CascaderNode } from 'nacre-ui'

// 选择类控件的两端夹具：同一份代码，platform: 'ios' 打开走底部面板，'macos' 打开走贴边浮层
const status = signal('')
const path = signal<string[]>([])
const tags = signal<string[]>([])
const remark = signal('')
/** 外部回填的超长备注（超出 maxLength 两个字） */
const longRemark = signal('一二三四五六七八九十十一')
const sheetOpen = signal(false)
const draft = signal('')
const composerOpen = signal(false)
const sent = signal('')
const rowPath = signal<string[]>([])
const tree: CascaderNode[] = [
  { value: 'fund', label: '资金', children: [{ value: 'in', label: '入金', children: [] }, { value: 'out', label: '出金', children: [] }] },
  { value: 'account', label: '账户', children: [] },
]
mount(() => (
  <View class="p-4 gap-3 flex-1 bg-background">
    <SelectMenu
      testID="status"
      accessibilityLabel="问题状态"
      options={[
        { value: 'done', label: '已解决' },
        { value: 'doing', label: '解决中' },
      ]}
      value={status()}
      onChange={(v) => status.set(v)}
      block
      trigger={<SelectTrigger testID="status-trigger" accessibilityLabel="问题状态" value={status() ? (status() === 'done' ? '已解决' : '解决中') : null} placeholder="问题状态" block />}
    />
    <Cascader testID="category" label="问题分类" tree={tree} value={path()} onChange={(p) => path.set(p)} clearable />
    <ComboboxPopover
      testID="tags"
      title="标签"
      multiple
      searchable
      options={[
        { value: 'a', label: '甲' },
        { value: 'b', label: '乙' },
        { value: 'review', label: '待人工复核的跨市场证券转仓与历史交易记录，需要与原托管机构核实账户和成交凭据后联系客户确认。' },
      ]}
      value={tags()}
      onChange={(v) => tags.set(v)}
      trigger={
        <View role="button" testID="tags-trigger" class="p-2 bg-muted self-start">
          <Text>标签</Text>
        </View>
      }
    />
    <HelpTip testID="help" text="近 30 天的平均首响时长" />
    <TouchGroup>
      <TouchValueRow testID="row-category" label="分类" value={rowPath().join('/')} placeholder="请选择" onPress={() => sheetOpen.set(true)} />
      <TextField testID="remark" multiline accessibilityLabel="备注" placeholder="备注" value={remark()} onChange={(v) => remark.set(v)} maxLength={10} counter />
      <TextField testID="remark-long" multiline accessibilityLabel="回填备注" value={longRemark()} onChange={(v) => longRemark.set(v)} maxLength={10} counter />
    </TouchGroup>
    <TouchGroup>
      <TouchComposer
        testID="composer"
        label="添加备注"
        value={draft()}
        onChange={(v) => draft.set(v)}
        maxLength={10}
        expanded={composerOpen()}
        onExpand={() => composerOpen.set(true)}
        submitLabel="保存"
        canSubmit={draft().trim().length > 0}
        onSubmit={() => {
          sent.set(draft())
          draft.set('')
          composerOpen.set(false)
        }}
        onCancel={() => composerOpen.set(false)}
      />
    </TouchGroup>
    <Text testID="sent">{`sent:${sent()}`}</Text>
    <TouchCascaderSheet testID="row-sheet" label="分类" tree={tree} value={rowPath()} onChange={(p) => rowPath.set(p)} open={sheetOpen()} onClose={() => sheetOpen.set(false)} />
    <Text testID="state">{`${status()}|${path().join('/')}|${tags().join(',')}`}</Text>
  </View>
))
