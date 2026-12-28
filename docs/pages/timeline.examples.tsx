import { Text, View, signal } from 'nsh'
import { Button, EmptyState, Tag, Timeline, TEXT_SIZE, SeparatedText, EMPTY_VALUE } from 'nacre-ui'
import type { TimelineItem } from 'nacre-ui'
import { tx } from '../i18n'

export function TimelineUsage() {
  return (
    <View class="w-80 max-w-full">
      <Timeline
        testID="timeline-usage"
        items={[
          {
            id: '3',
            time: '2026-11-05 14:20',
            marker: 'strong',
            content: tx('林嘉怡 将工单标记为已完结', 'Jiayi Lin marked the ticket as finished', 'リン・ジアイー がチケットを完了にしました', '林嘉怡 將工單標記為已完結'),
            testID: 'timeline-usage-first',
          },
          { id: '2', time: '2026-11-05 10:02', marker: 'subtle', content: tx('陈思远 接手处理', 'Siyuan Chen took over', 'チェン・スーユエン が担当を引き継ぎました', '陳思遠 接手處理') },
          { id: '1', time: '2026-11-04 18:45', marker: 'subtle', content: tx('客户创建工单', 'Customer created the ticket', 'お客様がチケットを作成しました', '客戶創建工單'), testID: 'timeline-usage-last' },
        ]}
      />
    </View>
  )
}

export function TimelineCurrent() {
  return (
    <View class="w-80 max-w-full">
      <Timeline
        testID="timeline-current"
        size="md"
        items={[
          { id: 'ivr', marker: 'default', content: tx('进入 IVR', 'Entered IVR', 'IVR に入りました', '進入 IVR') },
          { id: 'queue', marker: 'muted', content: tx('排队，32 秒', 'Queued, 32s', '待機、32 秒', '排隊，32 秒') },
          {
            id: 'talk',
            marker: 'success',
            current: true,
            testID: 'timeline-current-node',
            content: (
              <View class="flex-row items-baseline gap-1.5">
                <Text class={`${TEXT_SIZE.small} text-foreground`}>{tx('通话中', 'On call', '通話中', '通話中')}</Text>
                <Text class={`${TEXT_SIZE.caption} text-success-text`}>{tx('当前', 'Current', '現在', '當前')}</Text>
              </View>
            ),
          },
        ]}
      />
    </View>
  )
}

export function TimelineRich() {
  return (
    <View class="w-70 max-w-full">
      <Timeline
        testID="timeline-rich"
        items={[
          {
            id: 'b',
            time: '2026-11-05 09:30',
            marker: 'warning',
            testID: 'timeline-rich-long',
            content: (
              <View class="gap-0.5">
                <Text class={`${TEXT_SIZE.small} text-foreground`}>
                  {tx(
                    '工单被退回：处理结论缺少客户确认的截图，请补充后重新提交。',
                    'Ticket returned: the resolution lacks a screenshot of the customer’s confirmation. Add it and resubmit.',
                    'チケットが差し戻されました：処理結果にお客様の確認スクリーンショットがありません。追加して再提出してください。',
                    '工單被退回：處理結論缺少客戶確認的截圖，請補充後重新提交。',
                  )}
                </Text>
                <View class="flex-row items-center gap-1.5">
                  <Text class={`${TEXT_SIZE.caption} text-muted-foreground`}>{tx('王敏', 'Min Wang', 'ワン・ミン', '王敏')}</Text>
                  <Tag label={tx('质检', 'QA', '品質管理', '質檢')} />
                </View>
              </View>
            ),
          },
          { id: 'a', time: '2026-11-04 16:12', marker: 'subtle', content: tx('提交处理结论', 'Resolution submitted', '処理結果を提出しました', '提交處理結論') },
        ]}
      />
    </View>
  )
}

export function TimelineTimeStart() {
  return (
    <View class="w-80 max-w-full">
      <Timeline
        testID="timeline-start"
        timePlacement="start"
        items={[
          { id: 'c', time: '14:20', marker: 'subtle', testID: 'timeline-start-0', content: tx('登录 App', 'Signed in to the app', 'アプリにログインしました', '登入 App') },
          { id: 'b', time: '09:05', marker: 'subtle', testID: 'timeline-start-1', content: tx('查看持仓', 'Viewed holdings', '保有銘柄を確認しました', '查看持倉') },
          { id: 'a', time: '2026-11-04 18:45', marker: 'subtle', testID: 'timeline-start-2', content: tx('提交入金申请', 'Submitted a deposit request', '入金申請を提出しました', '提交入金申請') },
        ]}
      />
    </View>
  )
}

export function TimelineCollapse() {
  const steps = [
    tx('林嘉怡 将工单标记为已完结', 'Lin Jiayi marked the ticket resolved', 'Lin Jiayi がチケットを解決済みにしました', '林嘉怡 將工單標記為已完結'),
    tx('周雅 回复客户', 'Zhou Ya replied to the customer', 'Zhou Ya がお客様に返信しました', '周雅 回覆客戶'),
    tx('分配给 周雅', 'Assigned to Zhou Ya', 'Zhou Ya に割り当てました', '分配給 周雅'),
    tx('升级为重大客诉', 'Escalated to a major complaint', '重大な苦情にエスカレーションしました', '升級為重大客訴'),
    tx('客户创建工单', 'Customer created the ticket', 'お客様がチケットを作成しました', '客戶創建工單'),
  ]
  // 方向可在挂载后切（按窗口宽在横排、竖排间换）：切走再切回，展开过的记录仍展开
  const horizontal = signal(false)
  return (
    <View class="w-80 max-w-full gap-3 items-start">
      <Button testID="timeline-collapse-orientation" size="sm" variant="secondary" onPress={() => horizontal.update((v) => !v)}>
        {tx('切换横排 / 竖排', 'Toggle orientation', '横 / 縦を切り替え', '切換橫排 / 豎排')}
      </Button>
      <Timeline
        testID="timeline-collapse"
        collapseAfter={3}
        orientation={horizontal() ? 'horizontal' : 'vertical'}
        connector="compact"
        items={steps.map((content, i) => ({ id: String(i), time: `11-06 09:${String(40 - i * 5).padStart(2, '0')}`, marker: i === 0 ? 'strong' : 'subtle', content, testID: `timeline-collapse-${i}` }))}
      />
    </View>
  )
}

export function TimelineFewItems() {
  const one: TimelineItem[] = [{ id: 'a', time: '2026-11-04 18:45', marker: 'strong', content: tx('客户创建工单', 'Customer created the ticket', 'お客様がチケットを作成しました', '客戶創建工單'), testID: 'timeline-single-node' }]
  const none: TimelineItem[] = []
  return (
    <View class="flex-row flex-wrap items-start gap-8">
      <View class="w-60 max-w-full">
        <Timeline testID="timeline-single" items={one} />
      </View>
      <View class="w-60 max-w-full">
        <If when={none.length > 0} else={<EmptyState testID="timeline-none" size="sm" title={tx('还没有处理记录', 'No activity yet', '対応履歴はまだありません', '還沒有處理記錄')} />}>
          <Timeline items={none} />
        </If>
      </View>
    </View>
  )
}

/** 一行一个 Timeline：分页加载、虚拟列表里这样写。除了最后一条都给 continues，线就接得上 */
export function TimelineContinues() {
  const all = [
    tx('v5 林嘉怡 改了自动回复的语气', 'v5 Lin Jiayi changed the reply tone', 'v5 Lin Jiayi が自動返信の口調を変更', 'v5 林嘉怡 改了自動回覆的語氣'),
    tx('v4 周雅 加了两条转人工规则', 'v4 Zhou Ya added two handoff rules', 'v4 Zhou Ya が有人対応の条件を 2 件追加', 'v4 周雅 加了兩條轉人工規則'),
    tx('v3 周雅 关掉了夜间回复', 'v3 Zhou Ya turned off night replies', 'v3 Zhou Ya が夜間の返信をオフにした', 'v3 周雅 關掉了夜間回覆'),
    tx('v2 林嘉怡 换了知识库', 'v2 Lin Jiayi switched the knowledge base', 'v2 Lin Jiayi がナレッジを変更', 'v2 林嘉怡 換了知識庫'),
  ]
  const shown = signal(2)
  return (
    <View class="w-80 max-w-full gap-3 items-start">
      <View class="self-stretch">
        <Each of={all.slice(0, shown())} key={(content) => content}>
          {(content, index) => (
            <Timeline
              size="md"
              timePlacement="start"
              timeWidth={36}
              continues={index() < all.length - 1}
              items={[{ id: 'row', testID: `timeline-continues-${index()}`, time: `09:${String(40 - index() * 5).padStart(2, '0')}`, marker: index() === 0 ? 'strong' : 'subtle', content: content() }]}
            />
          )}
        </Each>
      </View>
      <Button testID="timeline-continues-more" size="sm" variant="secondary" onPress={() => shown.set(shown() === 2 ? all.length : 2)}>
        {shown() === 2 ? tx('加载更多', 'Load more', 'さらに読み込む', '載入更多') : tx('重新来', 'Start over', '最初から', '重新來')}
      </Button>
    </View>
  )
}

export function TimelineSteps() {
  const time = (text: string) => <Text class={`${TEXT_SIZE.caption} text-muted-foreground tabular-nums`}>{text}</Text>
  return (
    <View class="flex-row flex-wrap gap-8">
      <View class="w-80 max-w-full">
        <Timeline
          testID="timeline-steps"
          size="md"
          items={[
            { id: 'submit', marker: 'done', testID: 'timeline-steps-done', title: tx('林嘉怡 发起申请', 'Jiayi Lin submitted the request', 'リン・ジアイー が申請しました', '林嘉怡 發起申請'), content: time('2026-11-05 09:30') },
            {
              id: 'review',
              marker: 'current',
              testID: 'timeline-steps-current',
              title: tx('一级审批', 'First review', '一次承認', '一級審批'),
              tag: { label: tx('已等待 3 小时', 'Waiting 3 hours', '3 時間待機中', '已等待 3 小時'), testID: 'timeline-steps-tag' },
              content: time('2026-11-05 09:31'),
            },
            { id: 'end', marker: 'end', testID: 'timeline-steps-end', title: <Text class={`${TEXT_SIZE.small} text-muted-foreground`}>{tx('流程结束', 'End of flow', 'フロー終了', '流程結束')}</Text> },
          ]}
        />
      </View>
      <View class="w-80 max-w-full">
        <Timeline
          testID="timeline-steps-rejected"
          size="md"
          items={[
            { id: 'submit', marker: 'done', title: tx('林嘉怡 发起申请', 'Jiayi Lin submitted the request', 'リン・ジアイー が申請しました', '林嘉怡 發起申請'), content: time('2026-11-05 09:30') },
            {
              id: 'review',
              marker: 'failed',
              testID: 'timeline-steps-failed',
              title: <SeparatedText parts={[tx('一级审批', 'First review', '一次承認', '一級審批'), tx('已驳回', 'Rejected', '却下', '已駁回')]} class={`${TEXT_SIZE.small} text-destructive-text`} />,
              content: time('2026-11-05 11:02'),
            },
            { id: 'end', marker: 'failed', title: tx('流程结束，已驳回', 'End of flow, Rejected', 'フロー終了、却下', '流程結束，已駁回') },
          ]}
        />
      </View>
    </View>
  )
}

export function TimelineHorizontal() {
  return (
    <View class="gap-4 w-[560px] max-w-full">
      <Timeline
        testID="timeline-horizontal"
        orientation="horizontal"
        items={[
          {
            id: 'submitted',
            title: tx('提交申请', 'Submitted', '申請', '提交申請'),
            marker: 'success',
            gap: tx('2 小时', '2 hours', '2 時間', '2 小時'),
            content: <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>2026-11-05 10:02</Text>,
            testID: 'timeline-horizontal-submitted',
          },
          {
            id: 'reviewed',
            title: tx('审核通过', 'Approved', '承認', '審核通過'),
            marker: 'success',
            content: <Text class={`${TEXT_SIZE.small} text-foreground tabular-nums`}>2026-11-05 12:15</Text>,
            testID: 'timeline-horizontal-reviewed',
          },
          {
            id: 'opened',
            title: tx('开户完成', 'Opened', '口座開設', '開戶完成'),
            marker: 'subtle',
            tag: { label: tx('待复核', 'Awaiting review', '再審査待ち', '待複核'), tone: 'warning', testID: 'timeline-horizontal-opened-tag' },
            content: <Text class={`${TEXT_SIZE.small} text-muted-foreground tabular-nums`}>{EMPTY_VALUE}</Text>,
            testID: 'timeline-horizontal-opened',
          },
        ]}
      />
      <View class="flex-row">
        <Timeline
          testID="timeline-compact"
          orientation="horizontal"
          connector="compact"
          items={[
            { id: 'a', title: tx('已受理', 'Received', '受付', '已受理'), marker: 'success' },
            { id: 'b', title: tx('转入中', 'Transferring', '移管中', '轉入中'), marker: 'success' },
            { id: 'c', title: tx('已完成', 'Done', '完了', '已完成'), marker: 'subtle' },
          ]}
        />
      </View>
      {/* 不给标题：正文就是这一步，标签跟在正文后面 */}
      <Timeline
        testID="timeline-horizontal-untitled"
        orientation="horizontal"
        items={[
          { id: 'a', content: tx('已提交', 'Submitted', '提出済み', '已提交'), marker: 'done', testID: 'timeline-untitled-a' },
          { id: 'b', content: tx('审核中', 'In review', '審査中', '審核中'), marker: 'current', tag: { label: tx('已等待 3 小时', 'Waiting 3 hours', '3 時間待機中', '已等待 3 小時'), testID: 'timeline-untitled-tag' } },
        ]}
      />
      {/* 窄了折行：连线跟着后一步一起换行，不会剩一段横线挂在行尾 */}
      <View class="w-20">
        <Timeline
          testID="timeline-compact-narrow"
          orientation="horizontal"
          connector="compact"
          items={[
            { id: 'a', title: tx('已受理', 'Received', '受付', '已受理'), marker: 'success', testID: 'timeline-narrow-a' },
            { id: 'b', title: tx('转入中', 'Transferring', '移管中', '轉入中'), marker: 'success', testID: 'timeline-narrow-b' },
          ]}
        />
      </View>
    </View>
  )
}
