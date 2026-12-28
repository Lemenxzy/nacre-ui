import { View, mount } from 'nsh'
import { Badge, Button, IconButton, ListActionRow, DescriptionItem, DescriptionList, FloatSurface, IconBadge, ListBox, ListRow, QueryTable, ToastHost, toast } from 'nacre-ui'
import type { QueryColumn } from 'nacre-ui'

/** 尺寸与语气改名（component-standard §1、§2）：新名与弃用旧名各摆一份，测试比两者的尺寸、颜色与行为一致 */
type Row = { id: string; name: string; note: string }
const rows: Row[] = [{ id: '1', name: '陈智源', note: '备注甲' }]
const columns = (legacy: boolean): QueryColumn<Row>[] => [
  { key: 'name', title: '姓名', width: 120 },
  legacy ? { key: 'note', title: '备注', width: 120, tone: 'muted' } : { key: 'note', title: '备注', width: 120, emphasis: 'muted' },
]
const plainNote: QueryColumn<Row>[] = [{ key: 'name', title: '姓名', width: 120 }, { key: 'note', title: '备注', width: 120 }]

mount(() => (
  <View class="flex-1 flex-row gap-4 p-4 bg-background">
    <View class="w-60 gap-2">
      <ListBox>
        <ListRow testID="row-lg" size="lg" title="lg" onPress={() => {}} />
        <ListRow testID="row-default" title="默认" onPress={() => {}} />
        <ListRow testID="row-md" size="md" title="md" onPress={() => {}} />
        <ListRow testID="row-sm" size="sm" title="sm（旧名）" onPress={() => {}} />
        <ListRow testID="row-md-fixed" size="md" height={32} title="md 定高" onPress={() => {}} />
        <ListRow testID="row-fixed-md" size="md" height={80} title="定高 md" onPress={() => {}} />
        <ListRow testID="row-fixed-sm" size="sm" height={80} title="定高 sm" onPress={() => {}} />
        <ListRow testID="row-fixed-lg" size="lg" height={80} title="定高 lg" onPress={() => {}} />
        <ListActionRow testID="action-default" title="默认行" onPress={() => {}} action={<IconButton icon="close" label="删除" size="xs" onPress={() => {}} />} />
        <ListActionRow testID="action-lg" size="lg" title="lg 行" onPress={() => {}} action={<IconButton icon="close" label="删除" size="xs" onPress={() => {}} />} />
        <ListActionRow testID="action-md" size="md" title="md（旧名）" onPress={() => {}} action={<IconButton icon="close" label="删除" size="xs" onPress={() => {}} />} />
      </ListBox>
      <View class="flex-row gap-2">
        <IconBadge testID="badge-xs" size="xs" icon="user" />
        <IconBadge testID="badge-sm" size="sm" icon="user" />
        <IconBadge testID="badge-md" icon="user" />
      </View>
      <View class="flex-row gap-2">
        <Button testID="btn-destructive" variant="primary" tone="destructive">挂断</Button>
        <Button testID="btn-danger" variant="primary" tone="danger">挂断（旧）</Button>
        <Button testID="btn-plain" variant="primary">确定</Button>
      </View>
      <View class="flex-row gap-2 items-center">
        <Badge testID="count-destructive" count={3} tone="destructive" />
        <Badge testID="count-attention" count={3} tone="attention" />
        <Badge testID="count-brand" count={3} />
        <Badge testID="dot-destructive" dot tone="destructive" />
        <Badge testID="dot-attention" dot tone="attention" />
        <Badge testID="dot-neutral" variant="dot" tone="neutral" />
      </View>
      <View class="flex-row gap-2">
        <Button testID="toast-tone" onPress={() => toast.show({ tone: 'destructive', message: '新名失败' })}>新名</Button>
        <Button testID="toast-kind" onPress={() => toast.show({ kind: 'error', message: '旧名失败' })}>旧名</Button>
      </View>
      <View class="flex-row gap-2">
        <FloatSurface testID="float-default" class="w-8 h-8" />
        <FloatSurface testID="float-shadow" variant="shadow" class="w-8 h-8" />
        <FloatSurface testID="float-bare" bare class="w-8 h-8" />
        <FloatSurface testID="float-solid" variant="solid" class="w-8 h-8" />
        <FloatSurface testID="float-solid-legacy" solid class="w-8 h-8" />
        <FloatSurface testID="float-mark" variant="mark" class="w-8 h-8" />
        <FloatSurface testID="float-mark-legacy" mark class="w-8 h-8" />
        <FloatSurface testID="float-both" variant="default" bare class="w-8 h-8" />
      </View>
    </View>
    <View class="w-72 gap-3">
      <DescriptionList testID="desc-default" density="default">
        <DescriptionItem label="甲" value="一" />
        <DescriptionItem label="乙" value="二" testID="desc-default-2" />
      </DescriptionList>
      <DescriptionList testID="desc-comfortable" density="comfortable">
        <DescriptionItem label="甲" value="一" />
        <DescriptionItem label="乙" value="二" testID="desc-comfortable-2" />
      </DescriptionList>
      <DescriptionList testID="desc-compact" density="compact">
        <DescriptionItem label="甲" value="一" />
        <DescriptionItem label="乙" value="二" testID="desc-compact-2" />
      </DescriptionList>
    </View>
    <View class="w-72 gap-3">
      <View testID="table-compact"><QueryTable keyboard={false} density="compact" sizing="content" columns={columns(false)} rows={rows} /></View>
      <View testID="table-dense"><QueryTable keyboard={false} density="dense" sizing="content" columns={columns(true)} rows={[{ id: '1', name: '陈智源', note: '备注乙' }]} /></View>
      <View testID="table-default"><QueryTable keyboard={false} sizing="content" columns={plainNote} rows={[{ id: '1', name: '陈智源', note: '备注丙' }]} /></View>
    </View>
    <ToastHost />
  </View>
))
