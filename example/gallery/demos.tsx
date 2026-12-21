// 单个组件页的示例：每个组件一个函数，只摆这个组件（外观 × 尺寸 × 适用状态）。
// 「总览」仍铺旧的 *Section（基线测试与评分用），这里的 testID 一律带 `demo-` 前缀，和总览不重名。
import { Image, Text, View, createMotion, effect, signal, token } from 'nsh'
import type { JSX, Tokens, ViewRef } from 'nsh'
import { CONTROL_SIZES, controlTokenNames, SeparatedText, EMPTY_VALUE } from 'nacre-ui'
import { ICONS_VARIABLE } from '../../src/icons.generated'

const COMPARE: IconName[] = ['check', 'bell', 'chat', 'search', 'send', 'trash', 'sparkles', 'loader', 'phone', 'arrow-right', 'pencil', 'mail']
import type { ControlSize, TokenFamily } from 'nacre-ui'
import {
  Avatar, Badge, Button, CheckBox, CheckRow, Divider, DropdownMenu, EmptyState, HelpTip, Highlight, ICONS, Icon, IconButton, Kbd, Pill,
  PresenceDot, RadioGroup, RadioRow, SearchField, Segmented, SelectMenu, SelectTrigger, Skeleton, Slider, Switch, TextField,
  Disclosure, DisclosureRow, TooltipLabel, textTooltip, toast, Cascader, GrowMenu, GrowMenuFooter, Field, MOTION, Presence, ContentSwap, Dialog, DialogPanel, Card, Enter, PopLayer, Chevron,
} from 'nacre-ui'
import type { ButtonVariant, IconName, Leave } from 'nacre-ui'
import { AGENTS, TREE } from './MenuSection'
import { tx } from '../../docs/i18n'
import { Section } from './Section'

/** 一行：左侧 64 宽的行名，右侧示例可折行 */
function Row(props: { label: string; children?: JSX.Element }) {
  return (
    <View class="flex-row items-start gap-3">
      <Text class="w-16 shrink-0 h-8 leading-8 text-caption text-muted-foreground">{props.label}</Text>
      <View class="flex-1 min-w-0 flex-row flex-wrap items-center gap-3">{props.children}</View>
    </View>
  )
}

const SIZES = ['xs', 'sm', 'md', 'lg'] as const
/** 尺寸行标签里的高度：从结构 token 实时读（调风格种子时跟着变） */
const heightOf = (size: ControlSize) => Number(token(`control-h-${size}` as keyof Tokens))
const VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'outline', 'ghost', 'subtle', 'destructive', 'link']
const VARIANT_NAME: Record<string, string> = { primary: '主按钮', secondary: '次按钮', outline: '描边', ghost: '幽灵', subtle: '次要', destructive: '删除', link: '链接' }

export function ButtonDemo() {
  const n = signal(0)
  return (
    <View class="gap-6">
      <Section title="外观 variant" testID="demo-button-variants">
        <Row label="常态">{VARIANTS.map((v) => <Button variant={v} onPress={() => n.update((x) => x + 1)}>{VARIANT_NAME[v]}</Button>)}</Row>
        <Row label="禁用">{VARIANTS.map((v) => <Button variant={v} disabled>{VARIANT_NAME[v]}</Button>)}</Row>
        <Row label="提交中">
          <Button variant="primary" loading>保存</Button>
          <Button variant="outline" loading>保存</Button>
        </Row>
        <Row label="带图标">
          <Button variant="primary" icon="plus">新增分类</Button>
          <Button variant="outline" icon="export" trailingIcon="chevron-down">导出</Button>
          <Button variant="secondary" icon="sparkles">AI 填写</Button>
        </Row>
        <Row label="浮钮 float">
          <View class="flex-row gap-3 p-3 rounded-xl bg-plane">
            <Button variant="float" icon="arrow-down">3 条新消息</Button>
          </View>
        </Row>
      </Section>
      <Section title="尺寸 size（同一行控件同一档）" testID="demo-button-sizes">
        {SIZES.map((size) => (
          <Row label={`${size} ${heightOf(size)}`}>
            <Button size={size} variant="primary">保存</Button>
            <Button size={size} variant="outline" icon="export">导出</Button>
            <Button size={size} variant="secondary">取消</Button>
          </Row>
        ))}
      </Section>
      <TokenSpec />
      <Text class="text-small text-muted-foreground">{`按下计数 ${n()}`}</Text>
    </View>
  )
}

/**
 * 「由 token 决定」（照 reui UI SDK）：每档按钮的高、圆角、内边距、间距、图标对应哪个 token、当前值多少；
 * 调上方的风格种子，这里的值和按钮一起变
 */
function TokenTable(props: { testID: string; family: TokenFamily; sizes?: readonly ControlSize[]; label?: (size: ControlSize) => string; sample: (size: ControlSize) => JSX.Element }) {
  const value = (name: string) => `${Number(token(name as keyof Tokens))}px`
  return (
    <View testID={props.testID} class="flex-row flex-wrap gap-4">
      {(props.sizes ?? CONTROL_SIZES).map((size) => (
        <Card variant="outline" size="sm" class="w-[296px]">
          <View class="flex-row items-center justify-between gap-3">
            <Text class="text-small font-medium text-foreground">{props.label ? props.label(size) : size}</Text>
            {props.sample(size)}
          </View>
          {controlTokenNames(size, props.family).map((row) => (
            <View class="flex-row items-center gap-2">
              <Text class="w-[72px] text-caption text-muted-foreground">{row.label}</Text>
              <Text class="w-10 text-caption text-foreground tabular-nums text-right">{value(row.token)}</Text>
              <Text class="flex-1 min-w-0 truncate text-caption text-muted-foreground tabular-nums">{`--${row.token}`}</Text>
            </View>
          ))}
        </Card>
      ))}
    </View>
  )
}

/** 组件页末尾的「由 token 决定」一节：同一张表，按控件族换行与示例 */
function TokenSection(props: { id: string; name: string; family: TokenFamily; sizes?: readonly ControlSize[]; label?: (size: ControlSize) => string; sample: (size: ControlSize) => JSX.Element }) {
  return (
    <Section title={`由 token 决定：调上方的风格、圆角、密度、品牌，${props.name}与这张表一起变`} testID={`demo-${props.id}-tokens`}>
      <TokenTable testID={`demo-${props.id}-token-table`} family={props.family} sizes={props.sizes} label={props.label} sample={props.sample} />
    </Section>
  )
}

function TokenSpec() {
  return (
    <Section title="由 token 决定：调上方的风格、圆角、密度、品牌，按钮与这张表一起变" testID="demo-button-tokens">
      <TokenTable testID="demo-button-token-table" family="button" sample={(size) => <Button size={size} variant="primary" icon="plus">新建</Button>} />
      {/* 同一行的控件共用 control-h-* / r-control-*：换圆角、密度后仍等高、同圆角（Segmented 没有 lg） */}
      <Text class="text-small font-medium text-foreground">同一行对齐</Text>
      {(['xs', 'sm', 'md'] as const).map((size) => (
        // 控件收窄到一行放得下（文档栏宽内）；真放不下时折行从控件列起，不跑到行标签下面
        <View testID={`demo-button-row-${size}`} class="flex-row items-start gap-2">
          <View class="w-6 shrink-0 justify-center" style={{ height: heightOf(size) }}>
            <Text class="text-caption text-muted-foreground">{size}</Text>
          </View>
          <View class="flex-1 min-w-0 flex-row flex-wrap items-center gap-2">
            <Button size={size} variant="primary" icon="plus">新建</Button>
            <Button size={size} variant="outline">取消</Button>
            <IconButton size={size} icon="more" label="更多" variant="secondary" />
            <TextField class="w-24" size={size} value="" placeholder="输入框" accessibilityLabel="输入框" />
            <SelectTrigger class="w-28" size={size} value="全部渠道" accessibilityLabel="渠道" />
            <SearchField class="w-24" size={size} value="" onChange={() => {}} placeholder="搜索" />
            <Segmented size={size} value="a" onChange={() => {}} accessibilityLabel="时间段" options={[{ value: 'a', label: '今日' }, { value: 'b', label: '本周' }]} />
          </View>
        </View>
      ))}
    </Section>
  )
}

export function IconButtonDemo() {
  const pinned = signal(false)
  return (
    <View class="gap-6">
      <Section title="外观" testID="demo-iconbutton-variants">
        <Row label="默认">
          <IconButton icon="copy" label="复制" />
          <IconButton icon="more" label="更多" />
          <IconButton icon="sidebar-right" label="收起右侧面板" pressed={pinned()} onPress={() => pinned.update((v) => !v)} />
          <IconButton icon="download" label="下载" disabled />
          <IconButton icon="refresh" label="刷新" loading />
        </Row>
        <Row label="主色 / 圆">
          <IconButton icon="send" label="发送" variant="primary" />
          <IconButton icon="plus" label="添加" variant="secondary" round />
        </Row>
      </Section>
      <Section title="尺寸" testID="demo-iconbutton-sizes">
        {SIZES.map((size) => (
          <Row label={`${size} ${heightOf(size)}`}>
            <IconButton size={size} icon="download" label="下载" />
            <IconButton size={size} icon="send" label="发送" variant="primary" />
            <IconButton size={size} icon="plus" label="添加" variant="secondary" round />
          </Row>
        ))}
      </Section>
      <TokenSection id="iconbutton" name="图标钮" family="icon-button" sample={(size) => <IconButton size={size} icon="more" label="更多" variant="secondary" />} />
    </View>
  )
}

export function IconDemo() {
  const names = Object.keys(ICONS) as IconName[]
  return (
    <View class="gap-6">
      <Section title="尺寸 12 / 14 / 16 / 18 / 20" testID="demo-icon-sizes">
        <Row label="sizes">{[12, 14, 16, 18, 20].map((s) => <Icon name="bell" size={s} color="foreground" />)}</Row>
        <Row label="颜色">
          <Icon name="warning" size={16} color="warning" />
          <Icon name="circle-x" size={16} color="destructive-text" />
          <Icon name="check" size={16} color="success-text" />
          <Icon name="info" size={16} color="brand-text" />
          <Icon name="info" size={16} color="muted-foreground" />
        </Row>
      </Section>
      <Section title="可变线宽（实验）：同一批图标放大到 48，上排等宽描边、下排可变线宽（拐弯处粗、两端细）；种子栏「图标」切换全站" testID="demo-icon-variable">
        <Each of={[ICONS, ICONS_VARIABLE] as const} key={(_, index) => index}>
          {(set, index) => (
            <View class="flex-row flex-wrap items-center gap-5">
              <Text class="w-10 text-caption text-muted-foreground">{index() === 0 ? '等宽' : '变宽'}</Text>
              {COMPARE.map((name) => (
                <Image src={set()[name]} style={{ width: 48, height: 48, tintColor: token('foreground') }} />
              ))}
            </View>
          )}
        </Each>
      </Section>
      <Section title={`图标全集（${names.length}）`} testID="demo-icon-all">
        <View class="flex-row flex-wrap gap-2">
          <Each of={names}>
            {(name) => (
              <View class="w-[104px] h-16 items-center justify-center gap-1.5 rounded-lg bg-plane" tooltip={textTooltip(name())}>
                <Icon name={name()} size={18} color="foreground" />
                <Text class="max-w-[96px] truncate text-caption text-muted-foreground">{name()}</Text>
              </View>
            )}
          </Each>
        </View>
      </Section>
    </View>
  )
}

export function TextFieldDemo() {
  const text = signal('')
  return (
    <View class="gap-6">
      <Section title="状态" testID="demo-textfield-states">
        <Row label="单行">
          <TextField class="w-[200px]" size="md" value={text()} onChange={(v) => text.set(v)} placeholder="点进来看聚焦" accessibilityLabel="示例" />
          <TextField class="w-[200px]" size="md" value="出错的值" invalid accessibilityLabel="出错" />
          <TextField class="w-[200px]" size="md" value="禁用" disabled accessibilityLabel="禁用" />
        </Row>
        <Row label="多行">
          <TextField class="w-[280px]" multiline rows={3} maxLength={200} counter value="底部带计数" accessibilityLabel="多行" />
        </Row>
      </Section>
      <Section title="尺寸" testID="demo-textfield-sizes">
        {SIZES.map((size) => (
          <Row label={`${size} ${heightOf(size)}`}>
            <TextField testID={`demo-textfield-${size}`} class="w-[200px]" size={size} placeholder="输入" accessibilityLabel={`输入 ${size}`} />
          </Row>
        ))}
      </Section>
      <TokenSection id="textfield" name="输入框" family="input" sample={(size) => <TextField class="w-[120px]" size={size} placeholder="输入" accessibilityLabel={`示例 ${size}`} />} />
    </View>
  )
}

export function SearchFieldDemo() {
  const k = signal('')
  const done = signal('')
  return (
    <View class="gap-6">
    <Section title="搜索框：回车提交，有值时出清除钮" testID="demo-searchfield">
      <Row label="状态">
        <SearchField class="w-[220px]" value={k()} onChange={(v) => k.set(v)} onCommit={(v) => done.set(v)} placeholder="搜索会话" />
        <SearchField class="w-[220px]" value="陈智源" onChange={() => {}} />
        <Text class="text-small text-muted-foreground">{`提交：${done() || EMPTY_VALUE}`}</Text>
      </Row>
      {SIZES.map((size) => (
        <Row label={`${size} ${heightOf(size)}`}>
          <SearchField class="w-[220px]" size={size} value="" onChange={() => {}} placeholder="搜索" />
        </Row>
      ))}
    </Section>
    <TokenSection id="searchfield" name="搜索框" family="input" sample={(size) => <SearchField class="w-[120px]" size={size} value="" onChange={() => {}} placeholder="搜索" />} />
    </View>
  )
}

export function SegmentedDemo() {
  const v = signal<'current' | 'pending' | 'closed'>('current')
  const s = signal<'a' | 'b'>('a')
  const opts = [
    { value: 'current' as const, label: '当前会话' },
    { value: 'pending' as const, label: '待处理', count: '3' },
    { value: 'closed' as const, label: '已关闭' },
  ]
  return (
    <View class="gap-6">
    <Section title="分段：选一个值（切换内容面板将另有 Tabs）" testID="demo-segmented">
      {(['xs', 'sm', 'md'] as const).map((size) => (
        <Row label={`${size} ${heightOf(size)}`}>
          <Segmented size={size} value={v()} onChange={(x) => v.set(x)} options={opts} accessibilityLabel="会话" />
        </Row>
      ))}
      <Row label="禁用">
        <Segmented value={s()} onChange={(x) => s.set(x)} disabled accessibilityLabel="时间段" options={[{ value: 'a', label: '今日' }, { value: 'b', label: '本周' }]} />
      </Row>
    </Section>
    <TokenSection id="segmented" name="分段" family="segmented" sizes={['xs', 'sm', 'md']} sample={(size) => <Segmented size={size as 'xs' | 'sm' | 'md'} value="a" onChange={() => {}} accessibilityLabel={`示例 ${size}`} options={[{ value: 'a', label: '今日' }, { value: 'b', label: '本周' }]} />} />
    </View>
  )
}

export function SelectDemo() {
  const lang = signal(tx('zh', 'en', 'en', 'hk'))
  const labels: Record<string, string> = { zh: '简体中文', hk: '繁體中文', en: 'English' }
  return (
    <View class="gap-6">
      <Section title="选择框 SelectTrigger + 下拉 SelectMenu" testID="demo-select">
        <Row label="可用">
          <SelectMenu
            testID="demo-select-lang"
            accessibilityLabel="语言"
            options={[{ value: 'zh', label: '简体中文' }, { value: 'hk', label: '繁體中文' }, { value: 'en', label: 'English' }]}
            value={lang()}
            onChange={(x) => lang.set(x)}
            searchable={false}
            trigger={<SelectTrigger class="w-40" value={labels[lang()]} accessibilityLabel="语言" />}
          />
        </Row>
        <Row label="状态">
          <SelectTrigger class="w-40" placeholder="请选择" accessibilityLabel="占位" />
          <SelectTrigger class="w-40" placeholder="必填未选" invalid accessibilityLabel="出错" />
          <SelectTrigger class="w-40" value="已解决" disabled accessibilityLabel="禁用" />
        </Row>
      </Section>
      <Section title="尺寸" testID="demo-select-sizes">
        {SIZES.map((size) => (
          <Row label={`${size} ${heightOf(size)}`}>
            <SelectTrigger class="w-40" size={size} value="简体中文" accessibilityLabel={`语言 ${size}`} />
          </Row>
        ))}
      </Section>
      <TokenSection id="select" name="选择框" family="field" sample={(size) => <SelectTrigger class="w-[120px]" size={size} value="全部渠道" accessibilityLabel={`示例 ${size}`} />} />
    </View>
  )
}

export function CheckboxDemo() {
  const a = signal(true)
  const b = signal(false)
  return (
    <Section title="勾选：框 CheckBox、带文字 CheckRow；回调都是 onChange(checked)" testID="demo-checkbox">
      <Row label="CheckBox">
        <CheckBox label="选中" checked={a()} onChange={(v) => a.set(v)} />
        <CheckBox label="未选" checked={b()} onChange={(v) => b.set(v)} />
        <CheckBox label="半选" checked={false} mixed onChange={() => {}} />
        <CheckBox label="禁用" checked disabled onChange={() => {}} />
      </Row>
      <Row label="CheckRow">
        <CheckRow checked={a()} onChange={(v) => a.set(v)} label="同时通知协作人" />
        <CheckRow checked={false} mixed onChange={() => {}} label="全部团队（部分已选）" />
        <CheckRow checked={false} onChange={() => {}} label="禁用" disabled />
      </Row>
    </Section>
  )
}

export function RadioDemo() {
  const r = signal('a')
  return (
    <Section title="单选：RadioRow 放在库的 RadioGroup 里，方向键在组内走" testID="demo-radio">
      <Row label="横排">
        <RadioGroup direction="row" accessibilityLabel="是否">
          <RadioRow variant="inline" checked={r() === 'a'} onSelect={() => r.set('a')} label="是" />
          <RadioRow variant="inline" checked={r() === 'b'} onSelect={() => r.set('b')} label="否" />
          <RadioRow variant="inline" checked={false} onSelect={() => {}} label="禁用" disabled />
        </RadioGroup>
      </Row>
      <Row label="整行">
        <View class="w-[260px] rounded-lg border border-border p-1">
          <RadioGroup accessibilityLabel="分配方式">
            <RadioRow checked={r() === 'a'} onSelect={() => r.set('a')} label="自动分配" />
            <RadioRow checked={r() === 'b'} onSelect={() => r.set('b')} label="指定坐席" />
            <RadioRow checked={false} onSelect={() => {}} label="转给主管（无权限）" disabled />
          </RadioGroup>
        </View>
      </Row>
    </Section>
  )
}

export function SwitchDemo() {
  const on = signal(true)
  return (
    <Section title="开关：立即生效的设置（要确认才生效的用勾选）" testID="demo-switch">
      <Row label="状态">
        <Switch checked={on()} onChange={(v) => on.set(v)} accessibilityLabel="开" />
        <Switch checked={false} onChange={() => {}} accessibilityLabel="关" />
        <Switch checked onChange={() => {}} accessibilityLabel="禁用开" disabled />
        <Switch checked={false} onChange={() => {}} accessibilityLabel="禁用关" disabled />
      </Row>
    </Section>
  )
}

export function SliderDemo() {
  const v = signal(40)
  return (
    <Section title="滑条：连续数值（音量、播放进度）" testID="demo-slider">
      <Row label="可用">
        <View class="w-[260px]"><Slider value={v()} max={100} label="进度" onChange={(x) => v.set(x)} /></View>
        <Text class="text-small text-muted-foreground tabular-nums">{String(v())}</Text>
      </Row>
      <Row label="禁用">
        <View class="w-[260px]"><Slider value={30} max={100} label="禁用" disabled /></View>
      </Row>
    </Section>
  )
}

export function BadgeDemo() {
  return (
    <Section title="徽标：未读计数，0 不显示，超过 99 显示 99+" testID="demo-badge">
      <Row label="计数">
        <Badge count={3} />
        <Badge count={28} />
        <Badge count={128} />
        <Badge count={0} />
      </Row>
    </Section>
  )
}

export function PresenceDemo() {
  return (
    <Section title="在线状态：PresenceDot 圆点 / Pill 胶囊" testID="demo-presence">
      <Row label="圆点">
        <PresenceDot kind="online" label="在线" />
        <PresenceDot kind="break" label="小休" />
        <PresenceDot kind="offline" label="离线" />
      </Row>
      <Row label="胶囊">
        <Pill kind="online" label="在线" />
        <Pill kind="break" label="小休" />
        <Pill kind="offline" label="离线" />
      </Row>
    </Section>
  )
}

export function AvatarDemo() {
  return (
    <Section title="头像：按名字取色，无名字时人形兜底，右下角可叠状态" testID="demo-avatar">
      <Row label="尺寸">
        <Avatar name="陈智源" size={24} />
        <Avatar name="陈智源" />
        <Avatar testID="demo-avatar-36" name="陈智源" size={36} />
        <Avatar name="林嘉怡" self size={36} badge={<PresenceDot ring kind="online" label="在线" />} />
      </Row>
      <Row label="兜底">
        <Avatar name="客户" person fallbackTestID="demo-avatar-person" />
        <Avatar name="客户" person tone={['secondary', 'foreground']} />
      </Row>
      <Row label="按人取色">
        <Avatar name="陈智源" colorSeed="mid-101" size={36} />
        <Avatar name="黄诗涵" colorSeed="mid-102" size={36} />
        <Avatar name="Michael Wong" colorSeed="mid-103" size={36} />
        <Avatar name="林嘉怡" colorSeed="agent:2001" size={36} />
      </Row>
      <Row label="形状">
        <Avatar name="林嘉怡" size={36} badge={<PresenceDot ring kind="online" label="在线" />} />
        <Avatar name="陈智源" shape="rounded" size={36} badge={<PresenceDot ring kind="online" label="在线" />} />
      </Row>
    </Section>
  )
}

export function HighlightDemo() {
  return (
    <Section title="关键字高亮：搜索结果里命中的部分" testID="demo-highlight">
      <View class="w-[320px] gap-2">
        <Highlight testID="demo-highlight-1" class="text-body text-muted-foreground" text="港股开户需要准备身份证与地址证明" keyword="开户" />
        <Highlight class="text-body text-muted-foreground" text="美股账户的资金何时到账" keyword="资金" />
      </View>
    </Section>
  )
}

export function KbdDemo() {
  return (
    <Section title="键帽：菜单、提示、帮助里的快捷键" testID="demo-kbd">
      <Row label="键帽">
        <Kbd>⌘K</Kbd>
        <Kbd>⇧⌘E</Kbd>
        <Kbd>Esc</Kbd>
      </Row>
    </Section>
  )
}

export function DividerDemo() {
  return (
    <Section title="分隔线：同一块内容里的分组；块与块之间用留白" testID="demo-divider">
      <View class="w-[320px] gap-3">
        <Text class="text-small text-foreground">上一组</Text>
        <Divider testID="demo-divider-h" />
        <Text class="text-small text-foreground">下一组</Text>
      </View>
      <View class="h-6 flex-row items-center gap-3">
        <Text class="text-small text-foreground">左</Text>
        <Divider testID="demo-divider-v" vertical />
        <Text class="text-small text-foreground">右</Text>
      </View>
    </Section>
  )
}

export function DisclosureDemo() {
  const a = signal(true)
  const b = signal(false)
  return (
    <Section title="展开收起：Disclosure 标题、DisclosureRow 整行" testID="demo-disclosure">
      <View class="w-[320px] gap-2">
        <Disclosure title="质检结果" expanded={a()} onPress={() => a.update((v) => !v)} />
        <If when={a()}>
          <Text class="pl-5 text-small text-muted-foreground">展开后的内容</Text>
        </If>
        <Disclosure title="禁用的分组" expanded={false} onPress={() => {}} disabled />
        <DisclosureRow expanded={b()} onPress={() => b.update((v) => !v)}>
          <SeparatedText class="text-small text-foreground" parts={['今天 14:05', '呼入', '3 分钟']} />
        </DisclosureRow>
      </View>
    </Section>
  )
}

export function DropdownMenuDemo() {
  const last = signal('')
  return (
    <View class="gap-6">
    <Section title="下拉菜单：按钮触发的一组动作；组标题、勾选、快捷键、禁用、危险项" testID="demo-dropdown">
      <Row label="触发">
        <DropdownMenu
          align="start"
          trigger={(open) => <Button variant="outline" icon="more" trailingIcon="chevron-down" expanded={open()} pressed={open()} tooltip={open() ? null : undefined}>操作</Button>}
          items={() => [
            { type: 'heading', label: '会话' },
            { label: '复制链接', icon: 'copy', shortcut: '⌘C', onSelect: () => last.set('复制链接') },
            { label: '导出…', icon: 'export', shortcut: '⇧⌘E', onSelect: () => last.set('导出') },
            { label: '置顶', checked: true, onSelect: () => last.set('置顶') },
            { label: '转接（无权限）', icon: 'reply', disabled: true },
            { type: 'separator' },
            { label: '删除会话', icon: 'trash', destructive: true, onSelect: () => last.set('删除') },
          ]}
        />
        <DropdownMenu trigger={(open) => <IconButton icon="more" label="行操作" pressed={open()} expanded={open()} tooltip={open() ? null : undefined} />} items={() => [{ label: '查看', onSelect: () => last.set('查看') }, { label: '分配', onSelect: () => last.set('分配') }]} />
        <Text class="text-small text-muted-foreground">{`选了：${last() || EMPTY_VALUE}`}</Text>
      </Row>
    </Section>
    <TokenSection
      id="dropdown"
      name="菜单项"
      family="menu-item"
      sizes={['md']}
      label={() => '菜单项'}
      sample={() => (
        <View class="w-[132px] h-(--menu-item-h) px-2 rounded-(--r-menu-item) bg-accent flex-row items-center gap-2">
          <Icon name="copy" size={14} color="muted-foreground" />
          <Text class="text-body text-popover-foreground">复制链接</Text>
        </View>
      )}
    />
    </View>
  )
}

export function TooltipDemo() {
  return (
    <Section title="提示：悬停或键盘聚焦出现；长文字自己折行；快捷键排在右侧" testID="demo-tooltip">
      <Row label="悬停">
        <IconButton icon="copy" label="复制" />
        <Button variant="outline" tooltip="导出当前筛选结果" shortcut="⇧⌘E">导出</Button>
        <TooltipLabel label="悬停看长文字" tooltip="Acme 证券（香港）有限公司机构客户服务部大中华区高净值客户专属服务通道二级子账户" />
        <HelpTip text="帮助提示：解释一个字段的口径，不放操作" />
      </Row>
    </Section>
  )
}

export function ToastDemo() {
  return (
    <Section title="通知 toast：操作结果、错误与重试；不打断操作" testID="demo-toast">
      <Row label="触发">
        <Button onPress={() => toast.show({ tone: 'success', message: '已保存' })}>成功</Button>
        <Button onPress={() => toast.show({ tone: 'destructive', message: '网络异常，请稍后重试', action: { label: '重试', onPress: () => {} } })}>错误 + 重试</Button>
        <Button onPress={() => toast.show({ tone: 'destructive', message: '请求失败', description: '服务暂时不可用，请稍后重试；多次失败请联系管理员。', duration: 10000, key: 'demo-request-error' })}>带说明</Button>
      </Row>
    </Section>
  )
}

export function SkeletonDemo() {
  return (
    <Section title="骨架：首屏加载；形状和真实内容一致，数据到了不跳" testID="demo-skeleton">
      <View class="w-[320px] gap-3 p-4 rounded-xl border border-border">
        <View class="flex-row items-center gap-3">
          <Skeleton class="w-9 h-9 rounded-full" />
          <View class="flex-1 gap-2">
            <Skeleton class="h-3 w-1/2" />
            <Skeleton class="h-2.5 w-3/4" />
          </View>
        </View>
        <Skeleton testID="demo-skeleton-line" class="h-2.5 w-full" />
        <Skeleton class="h-2.5 w-5/6" />
      </View>
    </Section>
  )
}

export function EmptyStateDemo() {
  return (
    <Section title="空态：说明为什么空、接下来能做什么" testID="demo-empty">
      <Row label="默认">
        <View class="w-[320px] h-[200px] rounded-lg border border-border">
          <EmptyState icon="chat" title="暂无会话" description="新的会话接入后会出现在这里" action={<Button size="sm">刷新</Button>} />
        </View>
        <View class="w-[260px] rounded-lg border border-border">
          <EmptyState size="sm" icon="clipboard-list" title="暂无客诉记录" description="客户提交的客诉会出现在这里" />
        </View>
      </Row>
    </Section>
  )
}

export function ComboboxDemo() {
  const one = signal('a')
  return (
    <Section title="组合框：选项多（超过 10 项出搜索行）、可分组、可禁用；输入后回车选第一项" testID="demo-combobox">
      <Row label="单选">
        <SelectMenu
          testID="demo-combo"
          accessibilityLabel="坐席"
          options={AGENTS}
          value={one()}
          onChange={(v) => one.set(v)}
          searchable
          trigger={<SelectTrigger class="w-48" value={AGENTS.find((a) => a.value === one())?.label} accessibilityLabel="坐席" />}
        />
        <Text class="text-small text-muted-foreground">多选见「筛选」页的芯片</Text>
      </Row>
    </Section>
  )
}

export function CascaderDemo() {
  const path = signal<string[]>([])
  return (
    <Section title="级联：逐级下钻 + 搜索，只能选叶子" testID="demo-cascader">
      <View class="w-[240px] gap-2">
        <Cascader testID="demo-cascader" label="分类" tree={TREE} value={path()} onChange={(p) => path.set(p)} placeholder="请选择分类" clearable />
        <Cascader testID="demo-cascader-invalid" label="分类" tree={TREE} value={[]} onChange={() => {}} placeholder="必填未选" invalid />
        <Cascader testID="demo-cascader-disabled" label="分类" tree={TREE} value={['fund', 'in']} onChange={() => {}} disabled />
      </View>
    </Section>
  )
}

export function GrowMenuDemo() {
  const open = signal(false)
  let trigger: ViewRef | undefined
  return (
    <Section title="账号菜单：从入口原地向上长出（侧栏底部），可带子菜单；关闭后焦点回到入口" testID="demo-growmenu">
      <Row label="打开">
        <Button viewRef={(node) => (trigger = node)} variant="outline" pressed={open()} expanded={open()} onPress={() => open.set(!open())}>
          打开账号菜单
        </Button>
        <Text class="text-small text-muted-foreground">开在窗口左下</Text>
      </Row>
      <GrowMenu
        returnFocus={() => trigger}
        open={open()}
        onClose={() => open.set(false)}
        left={24}
        bottom={24}
        width={240}
        items={[
          { type: 'heading', label: '在线，4 个会话' },
          { label: '在线', presence: 'online', checked: true, onSelect: () => open.set(false) },
          { label: '小休', presence: 'break', onSelect: () => open.set(false) },
          { type: 'separator' },
          { label: '外观', icon: 'sun-moon', submenu: [{ label: '跟随系统', checked: true, onSelect: () => {} }, { label: '浅色', onSelect: () => {} }, { label: '深色', onSelect: () => {} }] },
          { label: '退出登录', icon: 'logout', destructive: true, onSelect: () => open.set(false) },
        ]}
        footer={<GrowMenuFooter leading={<Avatar name="智源" self size={28} />} title="智源" subtitle={['在线', '00:12:40']} onPress={() => open.set(false)} />}
      />
    </Section>
  )
}

export function FieldDemo() {
  return (
    <Section title="表单字段：标签、必填、说明、错误文字、标签旁的操作；竖排与横排" testID="demo-field">
      <Row label="竖排">
        <View class="w-[260px] gap-4">
          <Field label="分类" required description="选到最细一级">
            <SelectTrigger block placeholder="请选择" accessibilityLabel="分类" />
          </Field>
          <Field label="原因" required error="请填写转派原因">
            <TextField multiline rows={2} maxLength={200} counter value="" invalid accessibilityLabel="原因" />
          </Field>
        </View>
        <View class="w-[260px] gap-3">
          <Field label="状态" size="sm" action={<Button variant="secondary" size="xs" icon="sparkles">AI 填写</Button>}>
            <SelectTrigger block value="已解决" accessibilityLabel="状态" />
          </Field>
        </View>
      </Row>
      <Row label="横排">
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
    </Section>
  )
}

export function MotionDemo() {
  const shown = signal(true)
  const tab = signal<'a' | 'b'>('a')
  const layer = signal(false)
  const turned = signal(false)
  const enterKey = signal(0)
  return (
    <Section title="动效原语：Enter 进场、Presence 退场后再卸载、PopLayer 浮层淡入淡出、ContentSwap 换内容、Chevron 转向；减少动态效果时都不播" testID="demo-motion">
      <Row label="Enter">
        <Button testID="demo-enter-replay" class="w-[96px]" onPress={() => enterKey.update((n) => n + 1)}>重播</Button>
        {/* 换 key 重新挂载，重播一次进场 */}
        <Each of={[enterKey()]} key={(k) => k}>
          {(k) => (
            <Enter spec={MOTION.popIn} testID="demo-enter" class="px-4 py-2 rounded-lg bg-plane">
              <Text class="text-small text-foreground">{`进场 ${k() + 1}`}</Text>
            </Enter>
          )}
        </Each>
      </Row>
      <Row label="Presence">
        <Button class="w-[96px]" onPress={() => shown.update((v) => !v)}>{shown() ? '收起' : '出现'}</Button>
        <View class="w-[120px] h-10 justify-center">
          <Presence when={shown()}>
            {(_, leave) => <PresenceCard leave={leave} />}
          </Presence>
        </View>
      </Row>
      <Row label="PopLayer">
        {/* 按钮文字两态等宽、浮层放进固定占位：开合时同一行不被挤动 */}
        <Button testID="demo-poplayer-toggle" class="w-[96px]" pressed={layer()} onPress={() => layer.update((v) => !v)}>{layer() ? '关掉浮层' : '打开浮层'}</Button>
        <View class="w-[120px] h-10 justify-center">
          <Presence when={layer()}>
            {(_, leave) => (
              <PopLayer leave={leave} testID="demo-poplayer" class="self-start px-4 py-2 rounded-lg bg-popover border border-border">
                <Text class="text-small text-popover-foreground">浮层内容</Text>
              </PopLayer>
            )}
          </Presence>
        </View>
      </Row>
      <Row label="Chevron">
        <View testID="demo-chevron-toggle" role="button" accessibilityLabel="切换箭头" accessibilityState={{ expanded: turned() }} onPress={() => turned.update((v) => !v)} class="flex-row items-center gap-1.5">
          <Chevron open={turned()} />
          <Text class="text-small text-foreground">{turned() ? '已展开' : '已收起'}</Text>
        </View>
      </Row>
      <Row label="ContentSwap">
        <Segmented value={tab()} onChange={(v) => tab.set(v)} accessibilityLabel="内容" options={[{ value: 'a', label: '第一页' }, { value: 'b', label: '第二页' }]} />
        <ContentSwap value={tab()} class="w-[200px]">
          {(shown) => <Text class="text-small text-foreground">{shown() === 'a' ? '第一页的内容' : '第二页的内容'}</Text>}
        </ContentSwap>
      </Row>
    </Section>
  )
}

function PresenceCard(props: { leave: Leave }) {
  const m = createMotion({ enter: MOTION.popIn })
  effect(() => {
    if (!props.leave.leaving()) return
    m.play(MOTION.popOut).then(() => props.leave.done(), () => props.leave.done())
  })
  return (
    <View class="px-4 py-2 rounded-lg bg-plane" style={m.style}>
      <Text class="text-small text-foreground">弹入 / 弹出</Text>
    </View>
  )
}

export function DialogDemo() {
  const confirm = signal(false)
  const form = signal(false)
  const reason = signal('')
  const busy = signal(false)
  const doomed = signal<string | null>(null)
  const submit = () => {
    busy.set(true)
    setTimeout(() => {
      busy.set(false)
      form.set(false)
      toast.show({ tone: 'success', message: '已转派' })
    }, 900)
  }
  return (
    <Section title="对话框：要用户做决定或填一段表单时打断当前操作；Esc、点遮罩关闭，提交中不可关" testID="demo-dialog">
      <Row label="打开">
        <Button testID="demo-dialog-confirm-open" onPress={() => confirm.set(true)}>确认型</Button>
        <Button testID="demo-dialog-form-open" onPress={() => form.set(true)}>表单型</Button>
        <Button testID="demo-dialog-panel-open" onPress={() => doomed.set('常用回复 A')}>DialogPanel</Button>
      </Row>
      {/* DialogPanel：调用方自己用 Presence 包着，关闭动画期间标题里的名字还在 */}
      <Presence when={doomed()}>
        {(name, leave) => (
          <DialogPanel
            testID="demo-dialog-panel"
            leave={leave}
            onClose={() => doomed.set(null)}
            role="alertdialog"
            width="sm"
            icon="trash"
            tone="destructive"
            title={`删除「${name()}」？`}
            description="删除后不能恢复。"
            footer={
              <>
                <Button onPress={() => doomed.set(null)}>取消</Button>
                <Button variant="destructive" onPress={() => doomed.set(null)}>删除</Button>
              </>
            }
          />
        )}
      </Presence>
      <Dialog
        testID="demo-dialog-confirm"
        open={confirm()}
        onClose={() => confirm.set(false)}
        role="alertdialog"
        width="sm"
        icon="warning"
        tone="warning"
        title="还没写小记，确定结束会话吗？"
        description="结束后客户需要重新发起会话。"
        footer={
          <>
            <Button onPress={() => confirm.set(false)}>取消</Button>
            <Button variant="primary" onPress={() => confirm.set(false)}>结束会话</Button>
          </>
        }
      />
      <Dialog
        testID="demo-dialog-form"
        open={form()}
        onClose={() => form.set(false)}
        dismissible={!busy()}
        title="转派客诉"
        description="转给其他坐席处理，原处理人会收到通知。"
        footerHint={reason().trim() ? undefined : '请填写转派原因'}
        footer={
          <>
            <Button size="md" disabled={busy()} onPress={() => form.set(false)}>取消</Button>
            <Button size="md" variant="primary" loading={busy()} disabled={!reason().trim()} onPress={submit}>转派</Button>
          </>
        }
      >
        <Field label="原因" required>
          <TextField multiline rows={4} maxLength={200} counter value={reason()} onChange={(v) => reason.set(v)} accessibilityLabel="原因" />
        </Field>
        <Field label="备注">
          <TextField multiline rows={3} value="" accessibilityLabel="备注" />
        </Field>
      </Dialog>
    </Section>
  )
}

/** 按钮页「更多」：由 token 决定（画廊专有，不出代码） */
export function ButtonTokens() {
  return <TokenSpec />
}

/** 选择页「更多」：由 token 决定 */
export function SelectTokens() {
  return <TokenSection id="select" name="选择框" family="field" sample={(size) => <SelectTrigger class="w-[120px]" size={size} value="全部渠道" accessibilityLabel={`示例 ${size}`} />} />
}

/** 文档页「更多」：由 token 决定（画廊专有，不出代码） */
export function IconButtonTokens() {
  return <TokenSection id="iconbutton" name="图标钮" family="icon-button" sample={(size) => <IconButton size={size} icon="more" label="更多" variant="secondary" />} />
}

/** 文档页「更多」：由 token 决定（画廊专有，不出代码） */
export function TextFieldTokens() {
  return <TokenSection id="textfield" name="输入框" family="input" sample={(size) => <TextField class="w-[120px]" size={size} placeholder="输入" accessibilityLabel={`示例 ${size}`} />} />
}

/** 文档页「更多」：由 token 决定（画廊专有，不出代码） */
export function SearchFieldTokens() {
  return <TokenSection id="searchfield" name="搜索框" family="input" sample={(size) => <SearchField class="w-[120px]" size={size} value="" onChange={() => {}} placeholder="搜索" />} />
}

/** 文档页「更多」：由 token 决定（画廊专有，不出代码） */
export function SegmentedTokens() {
  return <TokenSection id="segmented" name="分段" family="segmented" sizes={['xs', 'sm', 'md']} sample={(size) => <Segmented size={size as 'xs' | 'sm' | 'md'} value="a" onChange={() => {}} accessibilityLabel={`示例 ${size}`} options={[{ value: 'a', label: '今日' }, { value: 'b', label: '本周' }]} />} />
}

/** 文档页「更多」：由 token 决定（画廊专有，不出代码） */
export function DropdownMenuTokens() {
  return <TokenSection
      id="dropdown"
      name="菜单项"
      family="menu-item"
      sizes={['md']}
      label={() => '菜单项'}
      sample={() => (
        <View class="w-[132px] h-(--menu-item-h) px-2 rounded-(--r-menu-item) bg-accent flex-row items-center gap-2">
          <Icon name="copy" size={14} color="muted-foreground" />
          <Text class="text-body text-popover-foreground">复制链接</Text>
        </View>
      )}
    />
}

/** 图标页「更多」：可变线宽对比（实验，用内部 ICONS_VARIABLE，不出代码） */
export function IconVariableCompare() {
  return (
      <Section title="可变线宽（实验）：同一批图标放大到 48，上排等宽描边、下排可变线宽（拐弯处粗、两端细）；种子栏「图标」切换全站" testID="demo-icon-variable">
        <Each of={[ICONS, ICONS_VARIABLE] as const} key={(_, index) => index}>
          {(set, index) => (
            <View class="flex-row flex-wrap items-center gap-5">
              <Text class="w-10 text-caption text-muted-foreground">{index() === 0 ? '等宽' : '变宽'}</Text>
              {COMPARE.map((name) => (
                <Image src={set()[name]} style={{ width: 48, height: 48, tintColor: token('foreground') }} />
              ))}
            </View>
          )}
        </Each>
      </Section>
  )
}
