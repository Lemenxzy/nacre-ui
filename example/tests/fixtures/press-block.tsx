import { Text, View, host, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { Button, Card, CheckBox, CheckRow, ChoiceChip, DisclosureRow, FilterChip, FixedTextField, IconButton, InlineAction, ListActionRow, ListRow, MediaButton, PaneHeader, Popover, RadioGroup, RadioRow, Segmented, SelectMenu, SelectTrigger, Slider, Switch, TEXT_SIZE, Tabs, TextField, TimeField, ToolbarButton, TouchAction, TouchGroup, TouchRow, TouchValueRow } from 'nacre-ui'
import { ChatDeliveryIndicator, ChatReplyReference } from 'nacre-ui/chat'

/** 可按的卡片、列表行、手机分组行（`kind`）里放着加载中、置灰的控件：按在控件上不能执行整张卡、整行 */
mount(() => {
  const log = signal<string[]>([])
  const add = (what: string) => log.set([...log(), what])
  const loading = signal(false)
  const picked = signal(false)
  const open = signal(false)
  const none = () => {}
  const kind = host.params.kind as 'card' | 'row' | 'touch'
  const box = (id: string, children: () => JSX.Element) => kind === 'row'
    ? <ListRow testID={id} onPress={() => add(id)} content={children()} />
    : kind === 'touch' ? <TouchRow testID={id} accessibilityLabel={id} onPress={() => add(id)} content={children()} />
    : <Card testID={id} size="sm" accessibilityLabel={id} onPress={() => add(id)}>{children()}</Card>
  const label = (text: string) => <Text class={`${TEXT_SIZE.small} text-foreground`}>{text}</Text>
  const cell = (id: string, children: JSX.Element) => <View testID={id} class="self-start">{children}</View>
  return (
    <View class="flex-1 bg-background p-4 gap-3">
      <Text testID="log" class={`${TEXT_SIZE.small} text-foreground`}>{log().join(' ') || '-'}</Text>
      {box('busy', () => <View class="flex-row items-center gap-3">{label('开启转写')}<Button testID="start" size="sm" loading={loading()} onPress={() => { add('start'); loading.set(true) }}>启用</Button></View>)}
      {/* 分两页，窗口里一次放得下：more 是行、卡片和触控行这些 */}
      <If when={host.params.more !== true}>{box('off', () => (
        <View class="gap-2">
          <View class="flex-row flex-wrap items-center gap-3">
            {cell('c-button', <Button size="sm" disabled onPress={none}>停用</Button>)}
            {cell('c-icon', <IconButton icon="more" label="更多" disabled onPress={none} />)}
            {cell('c-switch', <Switch accessibilityLabel="开关" checked={false} disabled onChange={none} />)}
            {cell('c-check', <CheckBox label="勾选" checked={false} disabled onChange={none} />)}
            {cell('c-checkrow', <CheckRow label="勾选行" checked={false} disabled onChange={none} />)}
            {cell('c-radio', <RadioGroup accessibilityLabel="单选"><RadioRow label="单选行" checked={false} disabled onSelect={none} /></RadioGroup>)}
            {cell('c-chip', <ChoiceChip label="标签" checked={false} disabled onChange={none} />)}
            {cell('c-tool', <ToolbarButton icon="more" label="工具" disabled onPress={none} />)}
            {cell('c-inline', <InlineAction label="行内" disabled onPress={none}>{label('行内')}</InlineAction>)}
          </View>
          <View class="flex-row flex-wrap items-center gap-3">
            {cell('c-segment', <Segmented accessibilityLabel="分段" options={[{ value: 'a', label: '全部' }, { value: 'b', label: '未读' }]} value="a" disabled onChange={none} />)}
            {cell('c-select', <SelectTrigger value="全部" disabled />)}
            {cell('c-field', <View class="w-40"><TextField accessibilityLabel="名称" value="" disabled onChange={none} /></View>)}
            {cell('c-time', <TimeField accessibilityLabel="时间" value="09:00" disabled onChange={none} />)}
            {cell('c-slider', <View class="w-24"><Slider label="音量" value={3} max={10} disabled /></View>)}
            {cell('c-media', <MediaButton label="图片" width={40} height={40} disabled onPress={none} />)}
          </View>
          <View class="flex-row flex-wrap items-center gap-3">
            {cell('c-tab', <View class="w-32"><Tabs accessibilityLabel="页签" items={[{ value: 'b', label: '停用的页签', disabled: true }]} value="a" onChange={none} /></View>)}
            {cell('c-filter', <FilterChip field={{ key: 'status', label: '状态', type: 'text', disabled: true }} value="" open={false} onOpenChange={none} onChange={none} onRemove={none} />)}
            {cell('c-fold', <DisclosureRow accessibilityLabel="折叠行" expanded={false} disabled onPress={none}>{label('折叠行')}</DisclosureRow>)}
          </View>
        </View>
      ))}</If>
      <If when={host.params.more === true}>{box('off', () => (
        <View class="gap-2">
          <View class="flex-row flex-wrap items-center gap-3">
            {cell('c-listrow', <View class="w-32"><ListRow title="置灰的行" disabled onPress={none} /></View>)}
            {cell('c-actionrow', <View class="w-32"><ListActionRow title="置灰的筛选" disabled onPress={none} action={null} /></View>)}
            {cell('c-card', <Card size="xs" accessibilityLabel="置灰的卡片" disabled onPress={none}>{label('置灰的卡片')}</Card>)}
            {cell('c-fixed', <View class="w-40"><FixedTextField accessibilityLabel="固定文字" fixedText="编号" disabled onChange={none} /></View>)}
            {cell('c-menu', <SelectMenu testID="own" accessibilityLabel="自带触发器" options={[{ value: 'a', label: '全部' }]} value="a" disabled onChange={none} trigger={<View testID="own-trigger" class="h-7 px-2 justify-center">{label('自带触发器')}</View>} />)}
          </View>
          <View class="flex-row flex-wrap items-center gap-3">
            {cell('c-touchrow', <View class="w-32"><TouchRow label="触控行" disabled onPress={none} /></View>)}
            {cell('c-touchvalue', <View class="w-40"><TouchValueRow label="地区" value="香港" disabled onPress={none} /></View>)}
            {cell('c-touchaction', <TouchAction label="触控操作" disabled onPress={none}>{label('操作')}</TouchAction>)}
            {cell('c-back', <PaneHeader title="详情" back={{ label: '返回列表', disabled: true, onPress: none }} testID="pane" />)}
            {cell('c-reply', <View class="w-32"><ChatReplyReference author="客户" preview="引用" disabled onPress={none} /></View>)}
            {cell('c-delivery', <ChatDeliveryIndicator status="failed" label="没有发出" retryDisabled onRetry={none} />)}
          </View>
        </View>
      ))}</If>
      {box('live', () => <View class="flex-row items-center gap-3">{label('可用的控件')}<Switch testID="live-switch" accessibilityLabel="接听" checked={picked()} onChange={(value) => { picked.set(value); add('switch') }} /></View>)}
      <ListActionRow testID="saved" title="常用筛选" onPress={() => add('saved')} action={<IconButton testID="saved-off" icon="close" size="xs" label="删除" disabled onPress={none} />} />
      <ListRow testID="tail" title="行尾操作悬停才显现" onPress={() => add('tail')} actions={<IconButton testID="tail-off" icon="more" label="更多" disabled onPress={none} />} />
      <TouchGroup><TouchRow testID="touch-tail" label="免打扰" onPress={() => add('touch-tail')} trailing={<Switch testID="touch-tail-off" accessibilityLabel="免打扰" checked={false} disabled onChange={none} />} /></TouchGroup>
      <Popover testID="pop" accessibilityLabel="详情" open={open()} onOpenChange={(value) => open.set(value)}
        trigger={(state) => <Card testID="trigger" size="sm" accessibilityLabel="点开看详情" onPress={state.press} expanded={state.open()} viewRef={state.ref}><View class="flex-row items-center gap-3">{label('点开看详情')}<Button testID="trigger-off" size="sm" disabled onPress={none}>停用</Button></View></Card>}>
        <Button testID="pop-off" size="sm" disabled onPress={none}>浮层里停用的</Button>
      </Popover>
    </View>
  )
})
