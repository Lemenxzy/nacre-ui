import { Text, View, signal } from 'nsh'
import { Avatar, Button, CheckRow, EmptyState, Field, Icon, RadioRow, SelectTrigger, Slider, Switch, Tag, TextField, RadioGroup } from 'nacre-ui'
import type { TagTone } from 'nacre-ui'
import { Section } from './Section'

const TONES: TagTone[] = ['neutral', 'success', 'warning', 'destructive', 'info', 'brand']
const NAMES: Record<TagTone, string> = { neutral: '未分配', quiet: '常规', success: '已完成', warning: '处理中', destructive: '已超时', info: '已转接', brand: 'AI' }

/** `align="start"`：高度不一的表单字段按控件顶边对齐（标签留在行首），不竖直居中 */
function Row(props: { label: string; align?: 'center' | 'start'; children?: unknown }) {
  return (
    <View class={`flex-row gap-3 ${props.align === 'start' ? 'items-start' : 'items-center'}`}>
      <Text class="w-16 text-caption text-muted-foreground">{props.label}</Text>
      {props.children as never}
    </View>
  )
}

/** 标签三种长相 × 色调；勾选、单选、开关、滑条；头像兜底；紧凑空态 */
export function KitSection() {
  const checked = signal(true)
  const radio = signal('a')
  const on = signal(true)
  const progress = signal(40)
  return (
    <Section title="标签与表单控件 Tag / Choice" testID="gallery-kit">
      <View class="gap-3">
        <Row label="状态 dot">
          {TONES.map((tone) => <Tag variant="status" size="md" tone={tone} label={NAMES[tone]} />)}
        </Row>
        <Row label="标记 text">
          {TONES.map((tone) => <Tag variant="level" tone={tone} label={NAMES[tone]} />)}
          <Tag variant="level" tone="quiet" label="常规" />
          <Tag variant="level" tone="warning" label="可点" onPress={() => {}} />
        </Row>
        <Row label="着色 soft">
          {TONES.map((tone) => <Tag variant="soft" tone={tone} label={NAMES[tone]} />)}
          <Tag variant="soft" tone="warning" icon="warning-filled" label="带图标" />
        </Row>
        <Row label="选择">
          <CheckRow checked={checked()} onChange={(v) => checked.set(v)} label="同时通知协作人" />
          <CheckRow checked={false} onChange={() => {}} label="禁用" disabled />
          <RadioGroup direction="row">
            <RadioRow variant="inline" checked={radio() === 'a'} onChange={() => radio.set('a')} label="是" />
            <RadioRow variant="inline" checked={radio() === 'b'} onChange={() => radio.set('b')} label="否" />
            <RadioRow variant="inline" checked={false} onChange={() => {}} label="禁用" disabled />
          </RadioGroup>
          <Switch checked={on()} onChange={(v) => on.set(v)} accessibilityLabel="开关" />
          <Switch checked={false} onChange={() => {}} accessibilityLabel="关" />
          <Switch checked onChange={() => {}} accessibilityLabel="禁用开" disabled />
        </Row>
        <Row label="单选整行">
          <View class="w-[260px] rounded-lg border border-border p-1">
            <RadioGroup>
              <RadioRow checked={radio() === 'a'} onChange={() => radio.set('a')} label="自动分配" />
              <RadioRow checked={radio() === 'b'} onChange={() => radio.set('b')} label="指定坐席" />
              <RadioRow checked={false} onChange={() => {}} label="转给主管（无权限）" disabled />
            </RadioGroup>
          </View>
        </Row>
        <Row label="滑条">
          <View class="w-[240px]">
            <Slider value={progress()} max={100} accessibilityLabel="进度" onChange={(v) => progress.set(v)} />
          </View>
          <View class="w-[160px]">
            <Slider value={30} max={100} accessibilityLabel="禁用进度" disabled />
          </View>
        </Row>
        <Row label="头像">
          <Avatar name="智源" />
          <Avatar name="智源" self />
          <Avatar name="客户" person />
          <Avatar name="客户" person size={36} />
          <Avatar name="智源" shape="rounded" />
          <Avatar name="客户" person shape="rounded" size={36} />
        </Row>
        <Row label="字段 md" align="start">
          <View class="w-[260px] gap-4">
            <Field label="分类" required description="选到最细一级">
              <SelectTrigger block placeholder="请选择" accessibilityLabel="分类" />
            </Field>
            <Field label="原因" required error="请填写转派原因" errorTestID="kit-field-error">
              <TextField multiline rows={2} maxLength={200} counter value="" invalid accessibilityLabel="原因" />
            </Field>
          </View>
          <View class="w-[260px] gap-3">
            <Field label="状态" size="sm" labelAccessory={<Icon name="sparkles" size={12} color="muted-foreground" />} action={<Button variant="secondary" size="xs" icon="sparkles">AI 填写</Button>}>
              <SelectTrigger block value="已解决" accessibilityLabel="状态" />
            </Field>
            <Field label="备注" size="sm">
              <TextField placeholder="右栏 sm" accessibilityLabel="备注" />
            </Field>
          </View>
        </Row>
        <Row label="字段横排" align="start">
          <View class="w-[420px] gap-3">
            <Field orientation="horizontal" label="昵称">
              <TextField size="md" value="Jiayi" accessibilityLabel="昵称" />
            </Field>
            <Field orientation="horizontal" label="工号" error="工号已被占用">
              <TextField size="md" value="A1024" invalid accessibilityLabel="工号" />
            </Field>
            <Field orientation="horizontal" label="免打扰">
              <Switch checked onChange={() => {}} accessibilityLabel="免打扰" />
            </Field>
          </View>
        </Row>
        <Row label="空态">
          <View class="w-[260px] rounded-lg border border-border">
            <EmptyState size="sm" icon="clipboard-list" title="暂无客诉记录" description="客户提交的客诉会出现在这里" />
          </View>
        </Row>
      </View>
    </Section>
  )
}
