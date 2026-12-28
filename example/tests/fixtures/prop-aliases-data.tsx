import { Storage, Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import { ColumnSettingsButton, ContextMenuHost, EmptyState, IconBadge, ListRow, Pager, Progress, RatioBar, RetryRow, RowActionsCell, SectionHeader, SegmentBar, SortMenu, StatCard, StatCardGroup, StatStrip, TouchGroup, TouchRow } from 'nacre-ui'
import type { ColumnSettings, QuerySort, RowAction, RowActionConfirm, StatDelta, TableDensity } from 'nacre-ui'

/** 数据展示、筛选、表格这几类组件改过名的属性：同一屏上新旧写法各摆一个，storage 的 case 选摆哪一组 */
const did = signal('')

function Table() {
  const settings = signal<ColumnSettings>({})
  const density = signal<TableDensity>('default')
  const open = signal(false)
  const nextDensity = signal<TableDensity>('default')
  const nextOpen = signal(false)
  const sort = signal<QuerySort | null>(null)
  const columns = [{ key: 'id', title: '编号' }, { key: 'name', title: '姓名' }]
  return (
    <View class="gap-4 items-start">
      <View testID="columns-new">
        <ColumnSettingsButton variant="icon" columns={columns} value={settings()} onChange={settings.set} onReset={() => {}}
          density={nextDensity()} onDensityChange={(next) => { nextDensity.set(next); did.set(`新行高 ${next}`) }} open={nextOpen()} onOpenChange={nextOpen.set} />
      </View>
      <View testID="columns-old">
        <ColumnSettingsButton iconOnly columns={columns} value={settings()} onChange={settings.set} onReset={() => {}}
          density={density} onDensity={(next) => { density.set(next); did.set(`旧行高 ${next}`) }} open={open} />
      </View>
      <Text testID="open">{`新${nextOpen() ? '开' : '关'} 旧${open() ? '开' : '关'}`}</Text>
      <SortMenu testID="sort-new" variant="icon" columns={columns} sort={sort()} onChange={sort.set} />
      <SortMenu testID="sort-old" compact columns={columns} sort={sort()} onChange={sort.set} />
      <View class="self-stretch"><Pager testID="pager-new" variant="minimal" page={1} pageSize={10} total={30} onPage={() => {}} /></View>
      <View class="self-stretch"><Pager testID="pager-old" compact page={1} pageSize={10} total={30} onPage={() => {}} /></View>
    </View>
  )
}

function Chart() {
  return (
    <View class="gap-3" style={{ width: 300 }}>
      <RatioBar testID="ratio-new" accessibilityLabel="额度" ratio={0.5} />
      <RatioBar testID="ratio-old" label="额度" ratio={0.5} />
      <Progress testID="progress-new" accessibilityLabel="导入" value={40} />
      <Progress testID="progress-old" label="导入" value={40} />
      <SegmentBar testID="segments-new" accessibilityLabel="时长" segments={[
        { testID: 'segment-soft-new', label: '小休', tone: 'brand', soft: true, value: 1 },
        { testID: 'segment-muted-new', label: '挂起', tone: 'neutral', value: 1 },
        { testID: 'segment-series-new', label: '网页', series: 2, value: 1 },
      ]} />
      <SegmentBar testID="segments-old" label="时长" segments={[
        { testID: 'segment-soft-old', label: '小休', tone: 'brand-soft', value: 1 },
        { testID: 'segment-muted-old', label: '挂起', tone: 'muted', value: 1 },
        { testID: 'segment-series-old', label: '网页', tone: 'chart-2', value: 1 },
      ]} />
    </View>
  )
}

function Stat() {
  const card = (id: string, delta: Omit<StatDelta, 'label'>) => <StatCard testID={id} variant="tray" title="接待量" value="1" delta={{ label: '+5%', ...delta }} />
  return (
    <View class="gap-3" style={{ width: 860 }}>
      <View class="flex-row gap-3">{card('good-new', { trend: 'up', tone: 'success' })}{card('good-old', { trend: 'up', tone: 'good' })}{card('bad-new', { trend: 'up', tone: 'destructive' })}{card('bad-old', { trend: 'up', tone: 'bad' })}</View>
      <View class="flex-row gap-3">{card('rise-new', { trend: 'up', market: true })}{card('rise-old', { trend: 'up', tone: 'rise' })}{card('fall-new', { trend: 'down', market: true })}{card('fall-old', { trend: 'down', tone: 'fall' })}</View>
      <StatCardGroup testID="group-new" variant="joined">{card('join-new-a', { trend: 'up' })}{card('join-new-b', { trend: 'up' })}</StatCardGroup>
      <StatCardGroup testID="group-old" joined>{card('join-old-a', { trend: 'up' })}{card('join-old-b', { trend: 'up' })}</StatCardGroup>
      <StatStrip testID="xs-new" variant="inline" size="xs" items={[{ label: '首次上线', value: '08:12' }]} />
      <StatStrip testID="xs-old" variant="inline" size="small" items={[{ label: '首次上线', value: '08:12' }]} />
      <StatStrip testID="sm-new" variant="inline" size="sm" items={[{ label: '首次上线', value: '08:12' }]} />
      <StatStrip testID="sm-old" variant="inline" size="body" items={[{ label: '首次上线', value: '08:12' }]} />
    </View>
  )
}

function Misc() {
  return (
    <View class="gap-3" style={{ width: 300 }}>
      <SectionHeader testID="section-new" variant="caption" title="录音" />
      <SectionHeader testID="section-old" size="caption" title="录音" />
      <SectionHeader testID="section-both" size="caption" variant="default" title="录音" />
      <EmptyState testID="empty-new" variant="inline" title="暂无备注" />
      <EmptyState testID="empty-old" size="inline" title="暂无备注" />
      <EmptyState testID="empty-both" size="inline" variant="block" title="暂无备注" />
      <RetryRow testID="row-new" loading onRetry={() => {}} />
      <RetryRow testID="row-old" busy onRetry={() => {}} />
      <RetryRow testID="row-both" busy loading={false} onRetry={() => {}} />
    </View>
  )
}

function List() {
  const row = <Text class="text-foreground">行</Text>
  return (
    <View testID="lists" class="gap-3" style={{ width: 360 }}>
      <ListRow testID="flush-new" variant="flush" selected content={row} onPress={() => {}} />
      <ListRow testID="flush-old" flush selected content={<Text class="text-foreground">行</Text>} onPress={() => {}} />
      <ListRow testID="inset" selected content={<Text class="text-foreground">行</Text>} onPress={() => {}} />
      <View class="flex-row gap-3">
        <IconBadge testID="badge-new" icon="check" accessibilityLabel="已验证" />
        <IconBadge testID="badge-old" icon="check" label="已验证" />
        <IconBadge testID="badge-both" icon="check" label="旧" accessibilityLabel="已验证" />
      </View>
      <TouchGroup testID="group-new" variant="plain"><TouchRow testID="detail-new" label="接待" detail="已满" detailTone="warning" /></TouchGroup>
      <TouchGroup testID="group-old" plain><TouchRow testID="detail-old" label="接待" detail="已满" detailClass="text-warning-text" /></TouchGroup>
      <TouchGroup testID="group-inset"><TouchRow testID="detail-plain" label="接待" detail="已满" /></TouchGroup>
    </View>
  )
}

function Confirm() {
  const ask = (key: string, confirm: Partial<RowActionConfirm>): RowAction => ({ key, label: key, confirm: { title: '停用这一条？', testID: key, ...confirm }, run: () => {} })
  return (
    <View class="flex-1 items-start">
      <RowActionsCell testID="row" actions={[ask('new', { variant: 'dialog' }), ask('old', { weight: 'dialog' }), ask('both', { variant: 'popover', weight: 'dialog' })]} />
      <ContextMenuHost />
    </View>
  )
}

function RowFocus() {
  const view: RowAction[] = [{ key: 'view', label: '详情', run: () => {} }]
  return (
    <View class="flex-1 items-start">
      <RowActionsCell testID="focus-new" actions={view} onFocusChange={(focused) => did.set(focused ? '新名进' : '新名出')} />
      <RowActionsCell testID="focus-old" actions={view} onFocusIn={() => did.set('旧名进')} />
      <RowActionsCell testID="focus-both" actions={view} onFocusChange={(focused) => did.set(focused ? '听新名的' : '新名出')} onFocusIn={() => did.set('旧名进')} />
    </View>
  )
}

const CASES: Record<string, () => JSX.Element> = { confirm: () => <Confirm />, focus: () => <RowFocus />, list: () => <List />, table: () => <Table />, chart: () => <Chart />, stat: () => <Stat />, misc: () => <Misc /> }
const which = signal('')
void Storage.getItem('case').then((v) => which.set(v ?? ''))

mount(() => (
  <View class="flex-1 gap-4 p-4 bg-background">
    <If when={CASES[which()]}>{(render) => render()()}</If>
    <Text testID="did">{did() || '没动作'}</Text>
  </View>
))
