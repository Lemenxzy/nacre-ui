# 选择 Select

> 从一组选项里选一个。SelectMenu 管弹层与选项（nsh/base 的 Select，列表弹在触发器下方、不盖住触发器），SelectTrigger 是表单里的触发器；选项多于 10 个出搜索行，按标题过滤。

状态：stable，组件：SelectTrigger、SelectMenu

## 引入

```tsx
import { SelectTrigger, SelectMenu } from 'nacre-ui'
```

## 用法

把 SelectTrigger 传给 trigger，打开态和关闭态由菜单同步。自定义按钮需要根据开合切换外观时，使用 trigger 的函数写法。

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectUsage() {
  const lang = signal('zh')
  return (
    <SelectMenu
      testID="demo-select-lang"
      accessibilityLabel="语言"
      options={LANGS}
      value={lang()}
      onChange={(value) => lang.set(value)}
      searchable={false}
      trigger={<SelectTrigger testID="demo-select-lang-trigger" class="w-40" value={labelOf(lang())} accessibilityLabel="语言" />}
    />
  )
}
```

## 示例

### 状态

占位、出错（invalid）、禁用。出错时用 Field 写一句错误，不只靠红边；禁用时在下面写为什么不能改。

```tsx
import { View } from 'nsh'
import { Field, SelectTrigger, TOUCH } from 'nacre-ui'

export function SelectStates() {
  const choose = '请选择'
  const category = '分类'
  const status = '状态'
  const result = '结果'
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={category}>
        <SelectTrigger class="w-full" placeholder={choose} accessibilityLabel={category} />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} required label={status} error="选好状态才能保存">
        <SelectTrigger class="w-full" placeholder={choose} invalid accessibilityLabel={status} />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={result} description="会话已归档，不能再改">
        <SelectTrigger class="w-full" value="已解决" disabled accessibilityLabel={result} />
      </Field>
    </View>
  )
}
```

### 选项禁用、没有选项

单项 disabled 看得到、选不了，方向键跳过它。没有选项时浮层里写「暂无选项」，为什么没有写在字段下面。

```tsx
import { View, signal } from 'nsh'
import { Field, SelectMenu, SelectTrigger, TOUCH } from 'nacre-ui'

export function SelectOptions() {
  const agent = signal('chen')
  const assignee = '接待坐席'
  const group = '技能组'
  const agents = [
    { value: 'lin', label: '林嘉怡' },
    { value: 'zhou', label: '周可欣（已离线）', disabled: true },
    { value: 'chen', label: '陈智源' },
  ]
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={assignee}>
        <SelectMenu block testID="demo-select-agent" accessibilityLabel={assignee} options={agents} value={agent()} onChange={(value) => agent.set(value)}
          trigger={<SelectTrigger block accessibilityLabel={assignee} value={agents.find((o) => o.value === agent())?.label} />} />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={group} description="还没有建技能组">
        <SelectMenu block testID="demo-select-empty" accessibilityLabel={group} options={[]} value="" onChange={() => {}}
          trigger={<SelectTrigger block accessibilityLabel={group} placeholder="请选择" />} />
      </Field>
    </View>
  )
}
```

### 状态色

选项是状态（已解决 / 解决中 / 未解决）时给 tone：选项文字和触发器的值前面都有一个状态点，颜色同列表里 Tag 的 dot。只要有一项带色，每行文字前都留这一列（没色的行空着），触发器显示值时也留：值前的点离触发器左沿 13，和选项行的点同一竖线。不是状态的选项不给。

```tsx
import { signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const STATUSES = [
  { value: 'resolved', label: '已解决', tone: 'success' as const },
  { value: 'processing', label: '解决中', tone: 'warning' as const },
  { value: 'unresolved', label: '未解决', tone: 'destructive' as const },
]

export function SelectTones() {
  const status = signal('')
  return (
    <SelectMenu
      testID="demo-select-status"
      accessibilityLabel="问题状态"
      options={STATUSES}
      value={status()}
      onChange={(value) => status.set(value)}
      trigger={
        <SelectTrigger
          testID="demo-select-status-trigger"
          valueTestID="demo-select-status-value"
          class="w-40"
          value={STATUSES.find((o) => o.value === status())?.label}
          placeholder="问题状态"
          accessibilityLabel="问题状态"
        />
      }
    />
  )
}
```

### 前缀与图标

触发器的值前面可以有前缀（prefix，「热线：」）或行首图标（leading）。展开后选项照常从菜单左边排（离浮层左沿 13，与前缀、图标同一竖线），浮层里不为对齐值加缩进；浮层外缘贴着触发器外缘。触发器按最长选项加上前缀、图标的宽留宽，换值时宽度与行尾箭头不动。前缀以全角冒号结尾时，和值之间不另外加空。

```tsx
import { View, signal } from 'nsh'
import { Icon, SelectMenu, SelectTrigger } from 'nacre-ui'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectPrefix() {
  const lang = signal('zh')
  const line = signal('zh')
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <SelectMenu
        testID="demo-select-globe"
        accessibilityLabel="语言"
        options={LANGS}
        value={lang()}
        onChange={(value) => lang.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="ghost" leading={<Icon name="globe" size={14} color="muted-foreground" />} value={labelOf(lang())} valueTestID="demo-select-globe-value" accessibilityLabel="语言" />}
      />
      <SelectMenu
        testID="demo-select-prefix"
        accessibilityLabel="热线"
        options={LANGS}
        value={line()}
        onChange={(value) => line.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="filled" prefix="热线：" value={labelOf(line())} valueTestID="demo-select-prefix-value" accessibilityLabel="热线" />}
      />
    </View>
  )
}
```

### 尺寸

与 TextField、Button 同一套尺寸档，同一行的控件用同一档。field、filled、ghost 三种长相都是上下双箭头，和「导出 ▾」这类命令下拉分得开。

```tsx
import { View, signal } from 'nsh'
import { SelectMenu, SelectTrigger } from 'nacre-ui'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => {
        const lang = signal('zh')
        return (
          <SelectMenu
            testID={`demo-select-size-${size}`}
            accessibilityLabel={'语言' + ` ${size}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={<SelectTrigger class="w-40" size={size} value={labelOf(lang())} accessibilityLabel={'语言' + ` ${size}`} />}
          />
        )
      })}
      {(['filled', 'ghost'] as const).map((variant) => {
        const lang = signal('zh')
        return (
          <SelectMenu
            testID={`demo-select-${variant}`}
            accessibilityLabel={'语言' + ` ${variant}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={<SelectTrigger variant={variant} size="sm" value={labelOf(lang())} accessibilityLabel={'语言' + ` ${variant}`} />}
          />
        )
      })}
    </View>
  )
}
```

### 点开是面板

点开是日历、时间范围这类面板，不是从几项里挑一个，给 opens="panel"：行尾换成单箭头，打开时朝上。触发器配 Popover 用，打开态用 expanded 传进来。

```tsx
import { signal } from 'nsh'
import { Popover, SelectTrigger, SkinnedCalendar } from 'nacre-ui'

export function SelectPanel() {
  const day = signal('2026-11-12')
  const open = signal(false)
  const label = '回访日期'
  return (
    <Popover
      open={open()}
      onOpenChange={(next) => open.set(next)}
      accessibilityLabel={label}
      trigger={({ open: shown, ref }) => (
        <SelectTrigger testID="demo-select-panel" class="w-40" opens="panel" value={day()} accessibilityLabel={label} expanded={shown()} viewRef={ref} />
      )}
    >
      <SkinnedCalendar
        testID="demo-select-panel-calendar"
        value={day()}
        onChange={(next) => {
          if (typeof next !== 'string') return
          day.set(next)
          open.set(false)
        }}
      />
    </Popover>
  )
}
```

### 邀请成员

搜索团队、选择角色并填写邮箱，在本地创建邀请。团队多于 10 个，浮层自己出搜索行；没填邮箱时按钮旁边写着原因。提交后可核对收件人、团队、角色、语言和有效期，不会发送邮件。

```tsx
import { View, signal, token } from 'nsh'
import { Card, Field, FormActions, Icon, SectionHeader, Segmented, SelectMenu, SelectTrigger, Switch, TextField, joinText } from 'nacre-ui'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]

const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

const inviteTeams = () => [
  { value: 'support', label: '客户支持' },
  { value: 'sales', label: '销售' },
  { value: 'design', label: '设计' },
  { value: 'product', label: '产品' },
  { value: 'research', label: '用户研究' },
  { value: 'marketing', label: '市场' },
  { value: 'operations', label: '运营' },
  { value: 'engineering', label: '工程' },
  { value: 'finance', label: '财务' },
  { value: 'legal', label: '法务' },
  { value: 'people', label: '人力资源' },
]

const inviteRoles = () => [
  { value: 'guest', label: '访客',
    hint: '仅可查看分享给自己的会话。' },
  { value: 'member', label: '成员',
    hint: '可以查看和回复团队会话。' },
  { value: 'admin', label: '管理员',
    hint: '可以管理团队成员和权限。' },
]

export function InviteCard() {
  const gap = () => Number(token('control-gap-sm'))
  const teams = inviteTeams()
  const roles = inviteRoles()
  const lang = signal('zh')
  const team = signal('support')
  const email = signal('')
  const access = signal('member')
  const expires = signal(true)
  const summary = signal('')
  const blurred = signal(false)
  const role = () => roles.find(o => o.value === access())!
  const group = () => teams.find(o => o.value === team())!.label
  const expiry = '7 天后失效'
  const language = '语言'
  const target = '团队'
  const roleLabel = '角色'
  const valid = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email().trim())
  const invalid = () => blurred() && !!email().trim() && !valid()
  const edit = (text: string) => { email.set(text); summary.set(''); blurred.set(false) }
  const invite = () => {
    const duration = expires() ? expiry : '长期有效'
    summary.set(joinText([email().trim(), group(), role().label, labelOf(lang()), duration]))
    email.set('')
  }
  return (
    <Card variant="tile" class="w-96 max-w-full">
      <SectionHeader
        icon={<Icon name={summary() ? 'check' : 'user'} size={16} color={summary() ? 'success' : 'muted-foreground'} />}
        title={summary() ? '邀请已创建' : '邀请成员'}
        hint={summary() || '仅在本地预览，不会发送邮件。'} />
      <View class="flex-row flex-wrap" style={{ gap: gap() * 2 }}>
        <Field label={language} size="sm" class="grow w-36">
          <SelectMenu block testID="invite-lang" accessibilityLabel={language}
            searchable={false} options={LANGS} value={lang()} onChange={lang.set}
            trigger={<SelectTrigger block accessibilityLabel={language}
              value={labelOf(lang())} />} />
        </Field>
        <Field label={target} size="sm" class="grow w-36">
          <SelectMenu block testID="invite-team" accessibilityLabel={target}
            options={teams} value={team()} onChange={team.set}
            trigger={<SelectTrigger block accessibilityLabel={target} value={group()} />} />
        </Field>
      </View>
      <Field label="邮箱" size="sm" required
        description="填好邮箱才能创建邀请。"
        error={invalid() ? '请填写完整的邮箱地址。' : null}>
        <TextField keyboardType="email-address" value={email()} invalid={invalid()} onBlur={() => blurred.set(true)}
          placeholder="alex@example.com" onChange={edit} />
      </Field>
      <Field label={roleLabel} size="sm" description={role().hint}>
        <Segmented fill value={access()} onChange={access.set} options={roles} accessibilityLabel={roleLabel} />
      </Field>
      <Field label={expiry} orientation="horizontal" labelWidth="flex" labelWeight="normal">
        <Switch checked={expires()} onChange={expires.set} accessibilityLabel={expiry} />
      </Field>
      <FormActions size="sm" submitLabel="创建邀请" submitDisabled={!valid()}
        cancelLabel="重置" onCancel={() => {
          edit(''); lang.set('zh'); team.set('support'); access.set('member'); expires.set(true)
        }}
        onSubmit={invite} />
    </Card>
  )
}
```

## 键盘

| 键 | 行为 |
|---|---|
| Space / Return / ↓ | 展开 |
| ↑ ↓ | 在选项间移动，选过的从那一项起 |
| Return | 选中并收起 |
| Esc | 收起，焦点回到触发器 |
| Tab / ⇧Tab | 收起并移走焦点 |

## 无障碍

- 单独用 SelectTrigger 时读屏名是「字段名：当前值」，冒号跟着字段名的语言走。
- 触发器读作组合框：名称是字段名（「语言」），值是当前项（「简体中文」），展开态读作 expanded。
- accessibilityLabel 必填，写字段名。
- 选项要按别名搜（英文名、拼音）时用组合框页的 ComboboxPopover。
- 有搜索框时，按 Tab 收起选项，焦点先回到触发器，再按一下走到下一个控件。

## 该用 / 不该用

**该用**

- 5–10 个互斥选项
- 表单里配 Field 给标签与错误文字

**不该用**

- 2–5 个且都要一眼看到时用（用 Segmented）
- 选项超过 10 个不给搜索（用组合框）

## API

### SelectTrigger

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `value` | `string \| null` | — | 当前值的显示文字；空时显示 placeholder |
| `placeholder` | `string` | — | 当前未选值时展示的占位文字。 |
| `prefix` | `string` | — | 值前的前缀（「热线：」），muted 色。以全角冒号结尾时和值之间不再留间距，冒号自己带着半个字的空 |
| `leading` | `JSX.Element` | — | 值前的附加元素（在线点、图标） |
| `trailing` | `JSX.Element` | — | 占掉箭头位置的元素（给了就不画箭头）。可清除的选择框放一个同宽的空位，清除钮叠在触发器外层： 清除钮放进触发器里，按它会连带打开浮层。只为换一种箭头时不要给，用 `opens` |
| `opens` | `'options' \| 'panel'` | `'options'` | 点开的是什么，决定行尾画哪种箭头。`options` 从几项里挑一个，上下双箭头；`panel` 是一块面板（日历、时间范围），单箭头，打开时朝上。 手机打开的都是底部面板，一律单箭头 |
| `variant` | `'field' \| 'filled' \| 'ghost'` | — | - `field`（默认）：表单里的选择框，macOS 弹出按钮——凸起白底 + 接触影 - `filled`：工具条上的筛选（浅灰实底），常带 prefix - `ghost`：没有底，悬停才有（播放器的倍速） 三种的箭头一样，由 `opens` 决定 |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | — | xs 24（12pt）/ sm 28（默认，13pt）/ md 32 / lg 36（14pt） |
| `textSize` | `'small'` | — | 值与前缀的字号，默认按 size 取。`small`（12pt）给和同排小号按钮并排、要同一字号的触发器（登录页右上角的语言切换，原先是 sm 的文字按钮）； 选项行仍是 13pt，对齐的是左缘 |
| `invalid` | `boolean` | — | 展示错误状态并向读屏报告字段无效。 |
| `disabled` | `boolean` | — | 禁用触发器。 |
| `block` | `boolean` | — | 撑满所在行（配 SelectMenu 的 block） |
| `class` | `string` | — | 宽度等附加类 |
| `expanded` | `boolean` | — | 在 SelectMenu 内自动跟随菜单开合。显式传值可覆盖，也可用于独立触发器。 |
| `testID` | `string` | — | 触发器的测试标识；凸起的边和出错的红边是 `${testID}-edge` |
| `valueTestID` | `string` | — | 值文字自己的 testID（测试读当前值） |
| `accessibilityLabel` | `string` | — | 字段名；没有可见标签时必须给。单独配 Popover 时读屏念「字段名：当前值」；放进 SelectMenu 时由 Select 接管：读作组合框，名称是字段名、值是当前项 |
| `onLayout` | `(event: { bounds: { size: { width: number } } }) => void` | — | 触发器完成测量后返回布局结果。 |
| `viewRef` | `(node: ViewRef) => void` | — | 根节点（浮层关闭后交还焦点用） |

\* 必填

### SelectMenu

| 属性 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `testID` * | `string` | — | 菜单和选项测试标识的前缀。 |
| `accessibilityLabel` * | `string` | — | 字段的读屏名称，也是触控选择面板的标题。 |
| `options` * | `readonly SelectOption[]` | — | 按显示顺序排列的备选项。 |
| `value` * | `string` | — | 当前选中项的值。 |
| `onChange` * | `(value: string) => void` | — | 选中其他选项时返回新值。 |
| `trigger` * | `JSX.Element \| ((open: () => boolean) => JSX.Element)` | — | SelectTrigger 自动跟随菜单开合。自定义触发器可用函数接收开合状态。 |
| `minWidth` | `number` | — | 触发器与浮层的最小宽；默认按内容（最长选项、搜索提示）定，两者同宽。内容超过 200 时触发器停在 200，浮层接着加宽到选项读得全，最宽到窗口两边各留 8 |
| `fitTrigger` | `boolean` | — | 触发器按最长选项留宽（默认 true）。触发器的宽已经由版面定死时（日期行里固定 84 宽的时间框）传 false： 触发器保持自己的宽，浮层比它宽出去的部分仍左沿对齐，放不下时照 dropdownFit 收窄或改右沿对齐 |
| `searchable` | `boolean` | — | 控制搜索行是否可见，默认在选项多于十个时显示。 |
| `placement` | `'top' \| 'bottom'` | — | 弹出方向，默认 bottom；贴着窗口底部的（分页）用 top |
| `disabled` | `boolean` | — | 禁用时不弹出（触发器自己负责禁用样式） |
| `block` | `boolean` | — | 触发器撑满所在行（表单里的整行选择框）；触发器也要传 block。浮层和它同宽，有选项读不全才加宽 |

\* 必填

## 相关

- 组合框 Combobox（combobox）
- 分段 Segmented（segmented）
- 表单字段 Field（field）
