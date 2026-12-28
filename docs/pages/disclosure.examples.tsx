import { Text, View, signal } from 'nsh'
import type { ViewRef } from 'nsh'
import { Button, Chevron, Disclosure, DisclosureContent, DisclosureRow, Icon, Skeleton, Tag, TEXT_SIZE, iconSize, SeparatedText, joinText } from 'nacre-ui'
import { StateGrid } from '../StateGrid'
import { tx } from '../i18n'

export function DisclosureUsage() {
  const open = signal(true)
  return (
    <View class="w-80 max-w-full gap-1">
      <Disclosure title={tx('质检结果', 'QA results', '品質チェック結果', '質檢結果')} expanded={open()} onPress={() => open.update((v) => !v)} />
      <If when={open()}>
        <DisclosureContent><SeparatedText parts={[tx('服务态度 5 分', 'Service attitude 5', '対応態度 5 点', '服務態度 5 分'), tx('问题已解决', 'Issue resolved', '問題解決済み', '問題已解決'), tx('无违规用语', 'No prohibited language', '不適切な表現なし', '無違規用語')]} class={`${TEXT_SIZE.small} text-muted-foreground`} /></DisclosureContent>
      </If>
    </View>
  )
}

export function DisclosureGroups() {
  const result = signal(true)
  const hits = signal(false)
  return (
    <View class="w-80 max-w-full gap-1">
      <Disclosure title={tx('整体结果', 'Overall result', '総合結果', '整體結果')} expanded={result()} onPress={() => result.update((v) => !v)} />
      <If when={result()}>
        <DisclosureContent><Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('本次会话满意度 4.8，首次响应 12 秒', 'Chat satisfaction 4.8, first response in 12 s', 'このチャットの満足度 4.8、初回応答 12 秒', '本次會話滿意度 4.8，首次回應 12 秒')}</Text></DisclosureContent>
      </If>
      <Disclosure title={tx('实时命中', 'Live matches', 'リアルタイム検出', '即時命中')} count={3} expanded={hits()} onPress={() => hits.update((v) => !v)} />
      <If when={hits()}>
        <DisclosureContent class="gap-1">
          {[tx('开户', 'Account opening', '口座開設', '開戶'), tx('出金', 'Withdrawal', '出金', '出金'), tx('投诉', 'Complaint', '苦情', '投訴')].map((word) => <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{`${tx('命中关键词：', 'Matched keyword: ', '検出キーワード：', '命中關鍵詞：')}${word}`}</Text>)}
        </DisclosureContent>
      </If>
      <Disclosure title={tx('禁用的分组', 'Disabled group', '無効なグループ', '停用的分組')} expanded={false} disabled onPress={() => {}} />
    </View>
  )
}

const calls = () => [
  { id: 'c1', time: tx('今天 14:05', 'Today 14:05', '今日 14:05', '今天 14:05'), direction: tx('呼入', 'Inbound', '着信', '呼入'), status: tx('已接通', 'Connected', '通話済み', '已接通'), summary: [tx('3 分 12 秒', '3 min 12 s', '3 分 12 秒', '3 分 12 秒'), tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), tx('开户 / 资料补充', 'Account opening / Additional documents', '口座開設 / 書類追加', '開戶 / 資料補充')] },
  { id: 'c2', time: tx('昨天 09:40', 'Yesterday 09:40', '昨日 09:40', '昨天 09:40'), direction: tx('呼出', 'Outbound', '発信', '呼出'), status: tx('未接通', 'Not connected', '未応答', '未接通'), summary: [tx('回访', 'Follow-up', '折り返し', '回訪'), tx('陈智源', 'Chen Zhiyuan', 'Chen Zhiyuan', '陈智源'), tx('出金未到账', 'Withdrawal not received', '出金未着', '出金未到帳')] },
]

export function DisclosureRows() {
  const open = signal<string | null>(null)
  return (
    <View class="w-80 max-w-full gap-1.5">
      {calls().map((call) => (
        <View class="rounded-xl bg-card border border-border">
          <DisclosureRow
            testID={`call-row-${call.id}`}
            class="rounded-[13px]"
            accessibilityLabel={joinText([call.time, call.direction, call.status])}
            expanded={open() === call.id}
            onPress={() => open.set(open() === call.id ? null : call.id)}
          >
            <View class="flex-row items-center gap-1.5">
              <Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{call.time}</Text>
              <Tag label={call.direction} />
              <View class="flex-1" />
              <Text class={`shrink min-w-0 truncate ${TEXT_SIZE.caption} text-muted-foreground`}>{call.status}</Text>
              <Chevron expanded={open() === call.id} />
            </View>
            <SeparatedText class={`truncate ${TEXT_SIZE.caption} text-muted-foreground`} parts={call.summary} />
          </DisclosureRow>
          <If when={open() === call.id}>
            <View class="px-2.5 pt-1 pb-2">
              <Text class={`${TEXT_SIZE.small} text-text-secondary`}>{tx('小记：客户已补交地址证明，待审核后回电。', 'Notes: The customer has submitted proof of address; call back after review.', 'メモ：顧客は住所証明を追加提出済み。審査後に折り返し連絡。', '小記：客戶已補交地址證明，待審核後回電。')}</Text>
            </View>
          </If>
        </View>
      ))}
    </View>
  )
}

export function DisclosureLongTitle() {
  const open = signal(false)
  return (
    <View class="w-50 max-w-full gap-1">
      <Disclosure title={joinText([tx('港股开户', 'HK stock account opening', '香港株口座開設', '港股開戶'), tx('未解决', 'Unresolved', '未解決', '未解決'), tx('近 30 天', 'Last 30 days', '過去 30 日', '近 30 天'), tx('二线支持', 'Tier 2 support', '二次サポート', '二線支援')])} expanded={open()} onPress={() => open.update((v) => !v)} />
      <If when={open()}>
        <DisclosureContent><Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('共 12 条会话', '12 chats', '全 12 件のチャット', '共 12 條會話')}</Text></DisclosureContent>
      </If>
    </View>
  )
}

export function DisclosureSubtle() {
  const reasoning = signal(false)
  const tool = signal(false)
  const sources = signal(false)
  return (
    <View class="w-80 max-w-full gap-1">
      <Disclosure
        testID="subtle-reasoning"
        variant="subtle"
        chevron="end"
        leading={<Icon name="sparkles" size={14} color="muted-foreground" />}
        title={tx('思考 4 秒', 'Thought for 4 s', '4 秒間思考', '思考 4 秒')}
        expanded={reasoning()}
        onPress={() => reasoning.update((v) => !v)}
      />
      <If when={reasoning()}>
        <Text class={`pl-3 ml-1.5 border-l border-border ${TEXT_SIZE.small} text-muted-foreground`}>{tx('先查客户的开户进度，再看资料是否齐全。', 'Check the account opening progress first, then whether the documents are complete.', 'まず口座開設の進捗を確認し、次に書類が揃っているかを見る。', '先查客戶的開戶進度，再看資料是否齊全。')}</Text>
      </If>
      <Disclosure
        testID="subtle-tool"
        variant="subtle"
        chevron="end"
        leading={<Icon name="wrench" size={14} color="muted-foreground" />}
        title="query_account_status"
        trailing={<Icon name="check" size={14} color="muted-foreground" />}
        expanded={tool()}
        onPress={() => tool.update((v) => !v)}
      />
      <Disclosure
        testID="subtle-sources"
        variant="subtle"
        chevron="end"
        leading={<Icon name="file" size={14} color="muted-foreground" />}
        title={tx('引用 3 条资料', 'Used 3 sources', '3 件の資料を参照', '引用 3 條資料')}
        expanded={sources()}
        onPress={() => sources.update((v) => !v)}
      />
    </View>
  )
}

export function DisclosureSection() {
  const open = signal(true)
  return (
    <View class="w-80 max-w-full gap-1">
      <Disclosure
        testID="section-remark"
        variant="section"
        chevron="end"
        leading={<Icon name="sparkles" size={14} color="muted-foreground" />}
        title={tx('服务小记', 'Service notes', 'サービスメモ', '服務小記')}
        count={3}
        trailing={<SeparatedText parts={[tx('林嘉怡', 'Lin Jiayi', 'Lin Jiayi', '林嘉怡'), '11-24 14:05']} class={`shrink min-w-0 truncate ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`} />}
        expanded={open()}
        onPress={() => open.update((v) => !v)}
      />
      <If when={open()}>
        <DisclosureContent variant="section" chevron="end" leading={14}>
          <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('客户已补交地址证明，待审核后回电。', 'The customer has submitted proof of address; call back after review.', '顧客は住所証明を追加提出済み。審査後に折り返し連絡。', '客戶已補交地址證明，待審核後回電。')}</Text>
        </DisclosureContent>
      </If>
    </View>
  )
}

export function DisclosureActions() {
  const active = signal(true)
  const ended = signal(true)
  const endedCount = signal(12)
  // 「清空」按完自己收走，键盘焦点交给这一组的标题
  let header: ViewRef | undefined
  return (
    <View class="w-80 max-w-full">
      <Disclosure
        testID="group-active"
        variant="group"
        size="sm"
        title={tx('进行中', 'Active', '対応中', '進行中')}
        count={5}
        expanded={active()}
        onPress={() => active.update((v) => !v)}
      />
      <Disclosure
        testID="group-ended"
        viewRef={(node) => { header = node }}
        variant="group"
        size="sm"
        title={tx('已结束', 'Ended', '終了', '已結束')}
        count={endedCount()}
        actions={
          <If when={endedCount() > 0}>
            <Button testID="group-ended-clear" variant="subtle" size="sm" returnFocus={() => header} onPress={() => endedCount.set(0)}>
              {tx('清空', 'Clear', 'クリア', '清空')}
            </Button>
          </If>
        }
        expanded={ended()}
        onPress={() => ended.update((v) => !v)}
      />
    </View>
  )
}

export function DisclosureTable() {
  const name = tx('服务小记', 'Service notes', 'サービスメモ', '服務小記')
  const looks = ['default', 'subtle', 'group', 'section'] as const
  const states = [
    { label: tx('收起', 'Collapsed', '折りたたみ', '收起'), props: { expanded: false } },
    { label: tx('展开', 'Expanded', '展開', '展開'), props: { expanded: true } },
    { label: tx('带条数', 'With a count', '件数付き', '帶條數'), props: { expanded: true, count: 3 } },
    { label: tx('禁用', 'Disabled', '無効', '停用'), props: { expanded: false, disabled: true } },
  ]
  return (
    <StateGrid cellWidth={152} labelWidth={136} columns={states.map((state) => state.label)}
      rows={[
        ...looks.map((variant) => ({ label: `variant="${variant}"`, cells: states.map((state) => () => <Disclosure variant={variant} chevron={variant === 'default' ? 'start' : 'end'} title={name} {...state.props} onPress={() => {}} />) })),
        ...(['xs', 'sm', 'md', 'lg'] as const).map((size) => ({ label: `group, size="${size}"`, cells: states.map((state) => () => <Disclosure variant="group" size={size} title={name} {...state.props} onPress={() => {}} />) })),
      ]} />
  )
}

export function DisclosureSizes() {
  const open = signal<string | null>('md')
  return (
    <View class="w-80 max-w-full">
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <Disclosure
          testID={`size-${size}`}
          variant="group"
          size={size}
          title={tx('分组', 'Group', 'グループ', '分組') + ' ' + size}
          count={size.length}
          expanded={open() === size}
          onPress={() => open.set(open() === size ? null : size)}
        />
      ))}
    </View>
  )
}

export function DisclosureContents() {
  const name = tx('服务小记', 'Service notes', 'サービスメモ', '服務小記')
  const text = tx('客户已补交地址证明', 'Proof of address received', '住所証明を受領済み', '客戶已補交地址證明')
  const looks = ['default', 'subtle', 'group', 'section'] as const
  const cell = (variant: (typeof looks)[number], chevron: 'start' | 'end', icon: boolean) => (
    <View class="w-full gap-1">
      <Disclosure variant={variant} chevron={chevron} leading={icon ? <Icon name="pencil" size={14} color="muted-foreground" /> : undefined} title={name} expanded onPress={() => {}} />
      <DisclosureContent variant={variant} chevron={chevron} leading={icon ? iconSize(14) : undefined}>
        <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{text}</Text>
      </DisclosureContent>
    </View>
  )
  return (
    <StateGrid
      testID="disclosure-contents"
      labelWidth={136}
      cellWidth={200}
      columns={['chevron="start"', 'chevron="end"', tx('带图标', 'With an icon', 'アイコン付き', '帶圖標')]}
      rows={looks.map((variant) => ({ label: `variant="${variant}"`, cells: [() => cell(variant, 'start', false), () => cell(variant, 'end', false), () => cell(variant, 'end', true)] }))}
    />
  )
}

export function DisclosureRowStates() {
  const call = calls()[0]!
  const states = [
    { label: tx('收起', 'Collapsed', '折りたたみ', '收起'), expanded: false },
    { label: tx('展开', 'Expanded', '展開', '展開'), expanded: true },
    { label: tx('内容还在取', 'Content loading', '内容を読み込み中', '內容還在取'), expanded: true, loading: true },
    { label: tx('禁用', 'Disabled', '無効', '停用'), expanded: false, disabled: true },
  ]
  return (
    <StateGrid
      testID="disclosure-rows"
      labelWidth={120}
      cellWidth={280}
      columns={['DisclosureRow']}
      rows={states.map((state) => ({
        label: state.label,
        cells: [() => (
          <View class="w-full rounded-xl bg-card border border-border">
            <DisclosureRow class="rounded-[13px]" accessibilityLabel={joinText([call.time, call.direction, state.label])} expanded={state.expanded} loading={state.loading} disabled={state.disabled} onPress={() => {}}>
              <View class="flex-row items-center gap-1.5">
                <Text class={`shrink-0 ${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{call.time}</Text>
                <Tag label={call.direction} />
                <View class="flex-1" />
                <Chevron expanded={state.expanded} />
              </View>
            </DisclosureRow>
            <If when={state.expanded}>
              <View class="px-2.5 pt-1 pb-2.5">
                <If when={state.loading} else={<Text class={`${TEXT_SIZE.small} text-text-secondary`}>{tx('待审核后回电', 'Call back after review', '審査後に折り返し連絡', '待審核後回電')}</Text>}>
                  <View class="gap-2"><Skeleton class="h-3 w-full" /><Skeleton class="h-3 w-32" /></View>
                </If>
              </View>
            </If>
          </View>
        )],
      }))}
    />
  )
}
