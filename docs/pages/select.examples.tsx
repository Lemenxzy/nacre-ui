import { Text, View, signal, token } from 'nsh'
import { Card, Field, FormActions, Icon, Popover, SectionHeader, Segmented, SelectMenu, SelectTrigger, SkinnedCalendar, Switch, TEXT_SIZE, TextField, joinText, TOUCH } from 'nacre-ui'
import { tx } from '../i18n'
import { StateGrid } from '../StateGrid'

const LANGS = [
  { value: 'zh', label: '简体中文' },
  { value: 'hk', label: '繁體中文' },
  { value: 'en', label: 'English' },
  { value: 'ja', label: '日本語' },
]
const labelOf = (value: string) => LANGS.find((o) => o.value === value)?.label

export function SelectUsage() {
  const lang = signal(tx('zh', 'en', 'ja', 'hk'))
  return (
    <SelectMenu
      testID="demo-select-lang"
      accessibilityLabel={tx('语言', 'Language', '言語', '語言')}
      options={LANGS}
      value={lang()}
      onChange={(value) => lang.set(value)}
      searchable={false}
      trigger={<SelectTrigger testID="demo-select-lang-trigger" class="w-40" value={labelOf(lang())} accessibilityLabel={tx('语言', 'Language', '言語', '語言')} />}
    />
  )
}

const STATUSES = [
  { value: 'resolved', label: tx('已解决', 'Resolved', '解決済み', '已解決'), tone: 'success' as const },
  { value: 'processing', label: tx('解决中', 'In progress', '対応中', '解決中'), tone: 'warning' as const },
  { value: 'unresolved', label: tx('未解决', 'Unresolved', '未解決', '未解決'), tone: 'destructive' as const },
]

export function SelectTones() {
  const status = signal('')
  return (
    <SelectMenu
      testID="demo-select-status"
      accessibilityLabel={tx('问题状态', 'Status', 'ステータス', '問題狀態')}
      options={STATUSES}
      value={status()}
      onChange={(value) => status.set(value)}
      trigger={
        <SelectTrigger
          testID="demo-select-status-trigger"
          valueTestID="demo-select-status-value"
          class="w-40"
          value={STATUSES.find((o) => o.value === status())?.label}
          placeholder={tx('问题状态', 'Status', 'ステータス', '問題狀態')}
          accessibilityLabel={tx('问题状态', 'Status', 'ステータス', '問題狀態')}
        />
      }
    />
  )
}

export function SelectPrefix() {
  const lang = signal(tx('zh', 'en', 'ja', 'hk'))
  const line = signal(tx('zh', 'en', 'ja', 'hk'))
  return (
    <View class="flex-row flex-wrap items-center gap-2">
      <SelectMenu
        testID="demo-select-globe"
        accessibilityLabel={tx('语言', 'Language', '言語', '語言')}
        options={LANGS}
        value={lang()}
        onChange={(value) => lang.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="ghost" leading={<Icon name="globe" size={14} color="muted-foreground" />} value={labelOf(lang())} valueTestID="demo-select-globe-value" accessibilityLabel={tx('语言', 'Language', '言語', '語言')} />}
      />
      <SelectMenu
        testID="demo-select-prefix"
        accessibilityLabel={tx('热线', 'Hotline', 'ホットライン', '熱線')}
        options={LANGS}
        value={line()}
        onChange={(value) => line.set(value)}
        searchable={false}
        trigger={<SelectTrigger variant="filled" prefix={tx('热线：', 'Hotline: ', 'ホットライン：', '熱線：')} value={labelOf(line())} valueTestID="demo-select-prefix-value" accessibilityLabel={tx('热线', 'Hotline', 'ホットライン', '熱線')} />}
      />
    </View>
  )
}

export function SelectStates() {
  const choose = tx('请选择', 'Choose…', '選択してください', '請選擇')
  const category = tx('分类', 'Category', 'カテゴリ', '分類')
  const status = tx('状态', 'Status', 'ステータス', '狀態')
  const result = tx('结果', 'Result', '結果', '結果')
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={category}>
        <SelectTrigger class="w-full" placeholder={choose} accessibilityLabel={category} />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} required label={status} error={tx('选好状态才能保存', 'Choose a status to save', 'ステータスを選ぶと保存できます', '選好狀態才能儲存')}>
        <SelectTrigger class="w-full" placeholder={choose} invalid accessibilityLabel={status} />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={result} description={tx('会话已归档，不能再改', 'This chat is archived and can’t be changed', '会話はアーカイブ済みのため変更できません', '會話已歸檔，不能再改')}>
        <SelectTrigger class="w-full" value={tx('已解决', 'Resolved', '解決済み', '已解決')} disabled accessibilityLabel={result} />
      </Field>
    </View>
  )
}

/** 触发器的长相 × 尺寸 × 状态；只画样子，不接菜单 */
export function SelectTable() {
  const value = tx('已解决', 'Resolved', '解決済み', '已解決')
  const states = [
    { label: tx('平常', 'Default', '通常', '平常'), value },
    { label: tx('没选', 'Empty', '未選択', '未選') },
    { label: tx('打开着', 'Open', '展開中', '打開著'), value, expanded: true },
    { label: tx('出错', 'Error', 'エラー', '出錯'), invalid: true },
    { label: tx('禁用', 'Disabled', '無効', '停用'), value, disabled: true },
  ]
  const rows = (['field', 'filled', 'ghost'] as const).flatMap((variant) => (['xs', 'sm', 'md', 'lg'] as const).map((size) => ({ variant, size, label: `${variant} ${size}` })))
  return (
    <StateGrid labelWidth={72} cellWidth={128} columns={states.map((state) => state.label)}
      rows={rows.map(({ label: row, ...look }) => ({
        label: row,
        cells: states.map(({ label, ...state }) => () => (
          <SelectTrigger class={look.variant === 'field' ? 'w-32' : ''} placeholder={tx('请选择', 'Choose…', '選択', '請選擇')} accessibilityLabel={`${row} ${label}`} {...look} {...state} />
        )),
      }))} />
  )
}

export function SelectOptions() {
  const agent = signal('chen')
  const assignee = tx('接待坐席', 'Assigned agent', '担当オペレーター', '接待坐席')
  const group = tx('技能组', 'Skill group', 'スキルグループ', '技能組')
  const agents = [
    { value: 'lin', label: tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡') },
    { value: 'zhou', label: tx('周可欣（已离线）', 'Zhou Kexin (offline)', 'Zhou Kexin（オフライン）', '周可欣（已離線）'), disabled: true },
    { value: 'chen', label: tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陳智源') },
  ]
  return (
    <View class="flex-row flex-wrap items-start gap-4">
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={assignee}>
        <SelectMenu block testID="demo-select-agent" accessibilityLabel={assignee} options={agents} value={agent()} onChange={(value) => agent.set(value)}
          trigger={<SelectTrigger block accessibilityLabel={assignee} value={agents.find((o) => o.value === agent())?.label} />} />
      </Field>
      <Field size="sm" class={TOUCH ? 'w-full' : 'w-44'} label={group} description={tx('还没有建技能组', 'No skill groups yet', 'スキルグループはまだありません', '還沒有建技能組')}>
        <SelectMenu block testID="demo-select-empty" accessibilityLabel={group} options={[]} value="" onChange={() => {}}
          trigger={<SelectTrigger block accessibilityLabel={group} placeholder={tx('请选择', 'Choose…', '選択してください', '請選擇')} />} />
      </Field>
    </View>
  )
}

export function SelectSizes() {
  return (
    <View class="gap-2">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => {
        const lang = signal(tx('zh', 'en', 'ja', 'hk'))
        return (
          <SelectMenu
            testID={`demo-select-size-${size}`}
            accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${size}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={<SelectTrigger class="w-40" size={size} value={labelOf(lang())} accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${size}`} />}
          />
        )
      })}
      {(['filled', 'ghost'] as const).map((variant) => {
        const lang = signal(tx('zh', 'en', 'ja', 'hk'))
        return (
          <SelectMenu
            testID={`demo-select-${variant}`}
            accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${variant}`}
            options={LANGS}
            value={lang()}
            onChange={(value) => lang.set(value)}
            searchable={false}
            trigger={<SelectTrigger variant={variant} size="sm" value={labelOf(lang())} accessibilityLabel={tx('语言', 'Language', '言語', '語言') + ` ${variant}`} />}
          />
        )
      })}
    </View>
  )
}

export function SelectPanel() {
  const day = signal('2026-11-12')
  const open = signal(false)
  const label = tx('回访日期', 'Follow-up date', 'フォロー日', '回訪日期')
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

const inviteTeams = () => [
  { value: 'support', label: tx('客户支持', 'Support', 'サポート', '客戶支援') },
  { value: 'sales', label: tx('销售', 'Sales', '営業', '銷售') },
  { value: 'design', label: tx('设计', 'Design', 'デザイン', '設計') },
  { value: 'product', label: tx('产品', 'Product', 'プロダクト', '產品') },
  { value: 'research', label: tx('用户研究', 'Research', 'ユーザー調査', '用戶研究') },
  { value: 'marketing', label: tx('市场', 'Marketing', 'マーケティング', '市場') },
  { value: 'operations', label: tx('运营', 'Operations', '運用', '營運') },
  { value: 'engineering', label: tx('工程', 'Engineering', 'エンジニアリング', '工程') },
  { value: 'finance', label: tx('财务', 'Finance', '経理', '財務') },
  { value: 'legal', label: tx('法务', 'Legal', '法務', '法務') },
  { value: 'people', label: tx('人力资源', 'People', '人事', '人力資源') },
]

const inviteRoles = () => [
  { value: 'guest', label: tx('访客', 'Guest', 'ゲスト', '訪客'),
    hint: tx('仅可查看分享给自己的会话。', 'Can only view chats shared with them.', '共有された会話のみ閲覧できます。', '只可查看分享給自己的對話。') },
  { value: 'member', label: tx('成员', 'Member', 'メンバー', '成員'),
    hint: tx('可以查看和回复团队会话。', 'Can view and reply to team chats.', 'チームの会話を閲覧、返信できます。', '可以查看和回覆團隊對話。') },
  { value: 'admin', label: tx('管理员', 'Admin', '管理者', '管理員'),
    hint: tx('可以管理团队成员和权限。', 'Can manage members and permissions.', 'メンバーと権限を管理できます。', '可以管理團隊成員及權限。') },
]

export function InviteCard() {
  const gap = () => Number(token('control-gap-sm'))
  const teams = inviteTeams()
  const roles = inviteRoles()
  const lang = signal(tx('zh', 'en', 'ja', 'hk'))
  const team = signal('support')
  const email = signal('')
  const access = signal('member')
  const expires = signal(true)
  const summary = signal('')
  const blurred = signal(false)
  const role = () => roles.find(o => o.value === access())!
  const group = () => teams.find(o => o.value === team())!.label
  const expiry = tx('7 天后失效', 'Expire after 7 days', '7 日後に失効', '7 天後失效')
  const language = tx('语言', 'Language', '言語', '語言')
  const target = tx('团队', 'Team', 'チーム', '團隊')
  const roleLabel = tx('角色', 'Role', 'ロール', '角色')
  const valid = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email().trim())
  const invalid = () => blurred() && !!email().trim() && !valid()
  const edit = (text: string) => { email.set(text); summary.set(''); blurred.set(false) }
  const invite = () => {
    const duration = expires() ? expiry : tx('长期有效', 'No expiry', '期限なし', '長期有效')
    summary.set(joinText([email().trim(), group(), role().label, labelOf(lang()), duration]))
    email.set('')
  }
  return (
    <Card variant="tile" class="w-96 max-w-full">
      <SectionHeader
        icon={<Icon name={summary() ? 'check' : 'user'} size={16} color={summary() ? 'success' : 'muted-foreground'} />}
        title={summary() ? tx('邀请已创建', 'Invitation created', '招待を作成しました', '邀請已建立') : tx('邀请成员', 'Invite a member', 'メンバーを招待', '邀請成員')}
        hint={summary() || tx('仅在本地预览，不会发送邮件。', 'Local preview only. No email will be sent.', 'プレビューのみで、メールは送信されません。', '僅供本機預覽，不會發送電郵。')} />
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
      <Field label={tx('邮箱', 'Email', 'メールアドレス', '電郵地址')} size="sm" required
        description={tx('填好邮箱才能创建邀请。', 'Enter an email to create the invitation.', 'メールアドレスを入力すると招待を作成できます。', '填好電郵地址才能建立邀請。')}
        error={invalid() ? tx('请填写完整的邮箱地址。', 'Enter a valid email address.', '正しいメールアドレスを入力してください。', '請輸入完整的電郵地址。') : null}>
        <TextField keyboardType="email-address" value={email()} invalid={invalid()} onBlur={() => blurred.set(true)}
          placeholder="alex@example.com" onChange={edit} />
      </Field>
      <Field label={roleLabel} size="sm" description={role().hint}>
        <Segmented fill value={access()} onChange={access.set} options={roles} accessibilityLabel={roleLabel} />
      </Field>
      <Field label={expiry} orientation="horizontal" labelWidth="flex" labelWeight="normal">
        <Switch checked={expires()} onChange={expires.set} accessibilityLabel={expiry} />
      </Field>
      <FormActions size="sm" submitLabel={tx('创建邀请', 'Create invitation', '招待を作成', '建立邀請')} submitDisabled={!valid()}
        cancelLabel={tx('重置', 'Reset', 'リセット', '重設')} onCancel={() => {
          edit(''); lang.set(tx('zh', 'en', 'ja', 'hk')); team.set('support'); access.set('member'); expires.set(true)
        }}
        onSubmit={invite} />
    </Card>
  )
}
