// 手机端对齐与层级的回归夹具：每块是一张模拟卡（左右边距 16、内边距 16，内容左缘 x=32、右缘 x=358），
// 测试量组件可见的边（文字、图标）是否落在卡内容边上，以及中线、颜色层级
import '../../gallery/enableTouchPreview'
import { Text, View, mount, signal } from 'nsh'
import type { JSX } from 'nsh'
import {
  Alert, Avatar, Button, Card, ColumnChart, DescriptionItem, DescriptionList, Disclosure, DisclosureContent, Field, HelpTip,
  IconButton, InlineAction, LineChart, ListRow, PaneHeader, RadioGroup, RadioRow, RecordDisclosure, RetryRow, SectionHeader, SelectTrigger, Sparkline,
  StatCard, StatCardGroup, StatStrip, Tag, TextField, Timeline, TouchGroup, TouchRow, TouchSheet, TEXT_SIZE, EMPTY_VALUE,
} from 'nacre-ui'
import { ComposerFrame } from 'nacre-ui/chat'
import { CallPanelHeader } from 'nacre-ui/call'

const HOURS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00']
const CHATS = [4, 8, 13, 19, 16, 22, 30, 25, 17, 12, 10, 7, 5]

/** 一张模拟卡：外边距 16、内边距 16，白底 */
function Box(props: { id: string; children?: JSX.Element; gap?: number }) {
  return (
    <View testID={props.id} class="mx-4 p-4 rounded-3xl bg-card" style={{ gap: props.gap ?? 12 }}>
      {props.children}
    </View>
  )
}

mount(() => {
  const picked = signal(false)
  const open = signal(true)
  const radio = signal('a')
  const sheet = signal(false)
  const spark = signal(true)
  return (
    <View class="flex-1 bg-plane py-4 gap-4">
      <Text testID="ref-muted" class={`${TEXT_SIZE.small} text-muted-foreground`}>muted</Text>
      <Text testID="ref-fg" class={`${TEXT_SIZE.small} text-foreground`}>fg</Text>
      {/* 1 Tag */}
      <Box id="box-tag">
        <View class="flex-row flex-wrap gap-2">
          <Tag testID="tag-text" variant="text" tone="destructive" label="AI 差错" onPress={() => {}} />
          <Tag variant="soft" tone="warning" label="实时命中" onPress={() => {}} />
        </View>
        <View class="flex-row flex-wrap gap-2">
          <Tag testID="tag-pick" variant="text" label="需回电" selected={picked()} onPress={() => picked.set(!picked())} />
          <Tag testID="tag-next" variant="soft" label="投诉倾向" onPress={() => {}} />
        </View>
      </Box>
      {/* 2 TextField 在卡上 */}
      <Card testID="card-field">
        <TextField testID="tf-single" accessibilityLabel="昵称" defaultValue="Maya" />
        <TextField testID="tf-multi" multiline rows={2} accessibilityLabel="欢迎语" defaultValue="你好" />
      </Card>
      {/* 3 LineChart */}
      <Box id="box-line">
        <LineChart testID="lc" class="h-44" labels={HOURS} series={[{ key: 't', label: '今日', values: CHATS }]} current={6} accessibilityLabel="今日会话量" describe={(i) => HOURS[i]!} />
      </Box>
      {/* 4 / 22 Timeline */}
      <Box id="box-timeline">
        <Timeline
          testID="tl"
          orientation="horizontal"
          items={[
            { id: 'a', title: '提交申请', marker: 'success', gap: '2 小时', content: <Text class={`${TEXT_SIZE.small} tabular-nums`}>2026-11-05 10:02</Text>, testID: 'tl-a' },
            { id: 'b', title: '审核通过', marker: 'success', content: <Text class={`${TEXT_SIZE.small} tabular-nums`}>2026-11-05 12:15</Text>, testID: 'tl-b' },
            { id: 'c', title: '开户完成', marker: 'subtle', tag: { label: '待复核', tone: 'warning' }, content: <Text class={TEXT_SIZE.small}>{EMPTY_VALUE}</Text>, testID: 'tl-c' },
          ]}
        />
        <Timeline
          testID="tl2"
          orientation="horizontal"
          items={[
            { id: 'a', title: '受理', marker: 'success', gap: '1 天' },
            { id: 'b', title: '转入', marker: 'success' },
            { id: 'c', title: '完成', marker: 'subtle' },
          ]}
        />
      </Box>
      {/* 5 SectionHeader 行尾 ghost 按钮 */}
      <Card testID="card-section">
        <SectionHeader title="自动欢迎语" action={<Button testID="sh-edit" variant="ghost" size="sm">编辑</Button>} />
        <Text>正文</Text>
      </Card>
      {/* 5b 行尾操作里带面板：面板里的按钮不受行尾槽位影响；行尾是选择框时前面的按钮不挂；行尾 ghost 图标钮 */}
      <Card testID="card-sh-sheet">
        <SectionHeader title="带面板" action={<>
          <Button testID="shs-edit" variant="ghost" size="sm" onPress={() => sheet.set(true)}>编辑</Button>
          <TouchSheet open={sheet()} onClose={() => sheet.set(false)} title="编辑欢迎语" contentHeight={80}
            right={{ label: '完成', onPress: () => sheet.set(false), testID: 'shs-done' }}>
            <Text>内容</Text>
          </TouchSheet>
        </>} />
      </Card>
      <Card testID="card-sh-select">
        <SectionHeader title="两个操作" action={<>
          <Button testID="shc-edit" variant="ghost" size="sm">编辑</Button>
          <SelectTrigger testID="shc-sel" valueTestID="shc-sel-value" variant="ghost" value="全部" />
        </>} />
      </Card>
      <Card testID="card-sh-icon">
        <SectionHeader title="图标操作" action={<IconButton testID="shi-add" icon="plus" variant="ghost" label="新建" />} />
      </Card>
      {/* 6 RetryRow */}
      <Box id="box-retry">
        <RetryRow testID="retry" onRetry={() => {}} />
      </Box>
      {/* 7 / 8 Disclosure */}
      <Box id="box-disclosure" gap={0}>
        <Disclosure testID="dc" title="质检结果" expanded={open()} onPress={() => open.set(!open())}
          actions={<Button testID="dc-clear" variant="ghost" size="xs">清空</Button>} />
        <DisclosureContent>
          <Text testID="dc-body" class={`${TEXT_SIZE.small} text-muted-foreground`}>服务态度 5 分</Text>
        </DisclosureContent>
      </Box>
      {/* 9 DescriptionList inline 按钮 */}
      <Box id="box-desc">
        <DescriptionList>
          <DescriptionItem label="合并的工单" testID="desc-links">
            <Button testID="desc-link" variant="link" size="inline" onPress={() => {}}>T20261101002</Button>
          </DescriptionItem>
          <DescriptionItem label="会话编号" value="C202611050001" copyValue="C202611050001" testID="desc-copy" />
        </DescriptionList>
      </Box>
      {/* 11 HelpTip */}
      <Box id="box-help">
        <View class="flex-row items-center gap-1"><Text>接待量</Text><HelpTip testID="help" text="今天接待的会话数" /></View>
      </Box>
      {/* 12 StatCard 一组 / joined / StatStrip */}
      <Box id="box-stat">
        <StatCardGroup>
          <StatCard testID="stat-a" title="接待量" value="128" delta={{ label: '+28%', trend: 'up', tone: 'success' }}
            viz={spark() ? <Sparkline class="w-16 h-8 mb-1" values={[4, 9, 7, 15, 12, 18]} min={0} accessibilityLabel="走势" /> : undefined} />
          <StatCard testID="stat-b" title="平均响应" value="38s" delta={{ label: '-6%', trend: 'down', tone: 'success' }} />
        </StatCardGroup>
        <Button testID="stat-spark" size="sm" onPress={() => spark.set(false)}>去掉小图</Button>
        <StatCardGroup>
          <StatCard testID="stat-ref-a" title="接待量" value="128" delta={{ label: '+28%', trend: 'up', tone: 'success' }} />
          <StatCard testID="stat-ref-b" title="平均响应" value="38s" delta={{ label: '-6%', trend: 'down', tone: 'success' }} />
        </StatCardGroup>
        <StatCardGroup variant="joined">
          <StatCard testID="join-a" variant="tray" title="接待量" value="128" />
          <StatCard testID="join-b" variant="tray" title="平均响应" value="38s" />
        </StatCardGroup>
        <StatStrip testID="strip" items={[{ label: '首次在线', value: '09:02', testID: 'strip-first' }, { label: '小休', value: '22m' }]} />
      </Box>
      {/* 13 Alert */}
      <Box id="box-alert">
        <Alert testID="alert" tone="info" dismissible onDismiss={() => {}}>结果已截断，只显示前 100 条</Alert>
      </Box>
      {/* 14 ColumnChart */}
      <Box id="box-column">
        <ColumnChart testID="cc" class="h-32" data={HOURS.slice(1, 11).map((label, i) => ({ key: label, label, value: CHATS[i]! }))} accessibilityLabel="会话" describe={(d) => d.label} />
      </Box>
      {/* 15 PaneHeader */}
      <Box id="box-pane">
        <PaneHeader testID="ph" title={['通话详情', '陈智源 2026-11-05']} back={{ label: '返回上一层的会话详情页面', onPress: () => {} }} />
        <PaneHeader testID="ph-ref" title={['通话详情', '陈智源 2026-11-05']} />
      </Box>
      {/* 16 / 19 Field */}
      <Box id="box-field">
        <Field label="昵称" orientation="horizontal"><TextField accessibilityLabel="昵称" /></Field>
        <Field label="自动回复" orientation="horizontal" labelWidth="flex"><Button>开</Button></Field>
        <Field label="备注" error="不能为空" errorTestID="field-error"><TextField testID="field-error-input" accessibilityLabel="备注" invalid /></Field>
      </Box>
      {/* 17 ListRow */}
      <Box id="box-list" gap={0}>
        <ListRow testID="lr-plain" title="普通行" onPress={() => {}} />
        <ListRow testID="lr-compound" content={<Text testID="lr-compound-text">复合行</Text>} onPress={() => {}} />
        <ListRow testID="lr-compact" size="sm" title="紧凑行" onPress={() => {}} />
      </Box>
      {/* 18 SelectTrigger ghost */}
      <Box id="box-select">
        <View class="flex-row"><SelectTrigger testID="sel-ghost" valueTestID="sel-ghost-value" variant="ghost" value="全部会话" /></View>
      </Box>
      {/* 20 Composer */}
      <Box id="box-composer">
        <ComposerFrame testID="composer" accessibilityLabel="问题" placeholder="问点什么" value="" onChange={() => {}} onSend={() => {}} canSend={false} />
        <ComposerFrame testID="composer-multi" accessibilityLabel="多行问题" placeholder="问点什么" value={'第一行\n第二行\n第三行'} onChange={() => {}} onSend={() => {}} />
      </Box>
      {/* 23 RadioGroup 横排 */}
      <Box id="box-radio">
        <RadioGroup direction="row" accessibilityLabel="是否">
          <RadioRow testID="radio-a" variant="inline" label="是" checked={radio() === 'a'} onChange={() => radio.set('a')} />
          <RadioRow testID="radio-b" variant="inline" label="否" checked={radio() === 'b'} onChange={() => radio.set('b')} />
        </RadioGroup>
      </Box>
      {/* 24 TouchGroup 末行后跟不渲染的 Sheet */}
      <TouchGroup testID="tg">
        <TouchRow testID="tg-first" label="接待状态" />
        <TouchRow testID="tg-last" label="语言" />
        <TouchSheet open={false} onClose={() => {}} title="语言" contentHeight={100}><Text>x</Text></TouchSheet>
      </TouchGroup>
      {/* 25 CallPanelHeader */}
      <Box id="box-call">
        <CallPanelHeader testID="call" title="陈智源" subtitle="138 0000 1234" actions={<Button size="xs">挂断</Button>} />
      </Box>
      {/* 26 RecordDisclosure */}
      <Box id="box-record">
        <RecordDisclosure testID="record" expanded={false} onToggle={() => {}} title={[{ text: '11-05 10:02', testID: 'record-time' }, '呼入']} meta="时长 3 分" summary="客户询问打新中签" />
      </Box>
      {/* 27 Avatar */}
      <Box id="box-avatar">
        <View class="flex-row gap-2"><Avatar testID="av" fallbackTestID="av-text" name="Michael Wong" size={24} /></View>
      </Box>
      {/* 28 InlineAction */}
      <Box id="box-inline">
        <View class="flex-row"><InlineAction testID="ia" accessibilityLabel="查看详情" onPress={() => {}}><Text testID="ia-text" class={TEXT_SIZE.small}>查看详情</Text></InlineAction></View>
      </Box>
    </View>
  )
})
