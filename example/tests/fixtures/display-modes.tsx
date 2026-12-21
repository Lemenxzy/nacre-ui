import { View, mount } from 'nsh'
import { Alert, Button, PaneHeader, Pager, RadioGroup, RadioRow, Tabs, ToolbarButton } from 'nacre-ui'

// 显示形态与尺寸的新参数（variant / size / display）和已弃用的布尔参数：每个组件三份——
// new 只给新参数，legacy 只给旧布尔，both 两个都给且互相矛盾（新参数为准）
const ITEMS = [
  { value: 'info', label: '客户资料', shortLabel: '资料', icon: 'user' },
  { value: 'notes', label: '服务小记', shortLabel: '小记', icon: 'chat' },
] as const

mount(() => (
  <View class="flex-1 p-4 gap-3 bg-background">
    <View class="flex-row gap-3">
      <Tabs variant="rail" testID="rail-new" orientation="horizontal" size="sm" items={ITEMS} value="info" onChange={() => {}} />
      <Tabs variant="rail" testID="rail-legacy" orientation="horizontal" compact items={ITEMS} value="info" onChange={() => {}} />
      <Tabs variant="rail" testID="rail-both" orientation="horizontal" size="default" compact items={ITEMS} value="info" onChange={() => {}} />
    </View>
    <View class="flex-row gap-3">
      <ToolbarButton testID="tool-new" display="icon" icon="pencil" label="编辑甲" />
      <ToolbarButton testID="tool-legacy" compact icon="pencil" label="编辑乙" />
      <ToolbarButton testID="tool-both" display="labeled" compact icon="pencil" label="编辑丙" />
    </View>
    <View class="w-[720px] gap-1">
      <Pager testID="pager-new" variant="minimal" page={1} pageSize={20} total={60} onPage={() => {}} />
      <Pager testID="pager-legacy" compact page={1} pageSize={20} total={60} onPage={() => {}} />
      <Pager testID="pager-both" variant="default" compact page={1} pageSize={20} total={60} onPage={() => {}} />
    </View>
    <View class="w-[420px]">
      <PaneHeader testID="back-new" title="下载记录" back={{ label: '返回甲', variant: 'icon', onPress: () => {} }} />
      <PaneHeader testID="back-legacy" title="下载记录" back={{ label: '返回乙', compact: true, onPress: () => {} }} />
      <PaneHeader testID="back-both" title="下载记录" back={{ label: '返回丙', variant: 'labeled', compact: true, onPress: () => {} }} />
    </View>
    <RadioGroup accessibilityLabel="是否">
      <RadioRow testID="radio-new" variant="inline" label="是" checked onSelect={() => {}} />
      <RadioRow testID="radio-legacy" inline label="否" checked={false} onSelect={() => {}} />
      <RadioRow testID="radio-both" variant="default" inline label="不确定" checked={false} onSelect={() => {}} />
    </RadioGroup>
    <Alert testID="alert-new" announce="off" variant="inline" actions={<Button testID="alert-new-button" size="sm" variant="outline">上线</Button>}>
      已挂起
    </Alert>
    <Alert testID="alert-legacy" announce="off" inline actions={<Button testID="alert-legacy-button" size="sm" variant="outline">上线</Button>}>
      已挂起
    </Alert>
    <Alert testID="alert-both" announce="off" variant="default" inline actions={<Button testID="alert-both-button" size="sm" variant="outline">上线</Button>}>
      已挂起
    </Alert>
  </View>
))
