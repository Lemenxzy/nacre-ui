import type { ComponentDoc } from '../types'

export const doc: ComponentDoc = {
  kind: 'component',
  key: 'timeline',
  title: '时间轴 Timeline',
  summary: '一列按时间排的节点：工单处理记录、通话的各个阶段。只管圆点与连线（末项无连线、当前节点外加同色细环），正文由调用方给；顺序（最新在顶还是在底）由调用方排。orientation="horizontal" 排成从左到右的步骤条（开户、转仓进度）。',
  status: 'experimental',
  components: ['Timeline'],
  usage: {
    fn: 'TimelineUsage',
    title: '用法',
    description: '每项给 id、time（已格式化，在正文上一行）、content；最新一条用 marker="strong"，历史用 subtle。圆点停在首行的中线上，末项下面不画连线。',
  },
  examples: [
    {
      fn: 'TimelineCurrent',
      title: '阶段与当前节点',
      description: '通话这类有颜色语义的阶段用 marker 的状态色；进行中所处的阶段 current，圆点外隔 1 加一圈同色细环、读屏报当前步骤。「当前」这类文字标记由调用方写在 content 里。md 用在详情面板，间距大一档。',
    },
    {
      fn: 'TimelineTimeStart',
      title: '时间在左',
      description: 'timePlacement="start"：时间放到圆点左侧一列（右对齐、等宽数字、caption muted），圆点、时间、正文首行在同一条垂直中线上，连线贯穿到下一项。列宽取各项时间里最宽的（量出来的），也可用 timeWidth 定死；按天分组、时间只写「时:分」的列表用它，同日各行的圆点才对得齐。',
    },
    {
      fn: 'TimelineCollapse',
      title: '折叠',
      description: 'collapseAfter={N}：超过 N 条只排前 N 条，下面一行「展开其余 M 条」，展开后同一处变「收起」，来回切；切换行和正文左缘对齐，折起时第 N 条下面不画连线。defaultExpanded 定初始是否展开。',
    },
    {
      fn: 'TimelineContinues',
      title: '后面还有',
      description: 'continues：最后一项下面照样画连线、留出间距，和下一个 Timeline 接上。分页加载时，还有下一页就给；虚拟列表一行放一个只有一项的 Timeline，除了最后一行都给。各行的时间列和圆点列要一样宽：时间在左时给同一个 timeWidth，步骤类圆点和普通圆点不混用。下面是「展开其余」时不起作用。',
    },
    {
      fn: 'TimelineSteps',
      title: '审批步骤',
      description: '审批流程这类有先后的步骤：已走过的节点 marker="done"（实心成功色圆 + 勾），当前所处的 current（品牌色细环 + 实心点，读屏报当前步骤），最后一个 end（空心圈）表示流程终点；驳回、终止的节点与终点用 failed（实心危险色圆 + 叉）。四者 14 见方，用了任一个时整列圆点按 14 宽居中。步骤名放 title，时间、说明放 content；当前节点的耗时放 tag（默认 warning 淡底），紧跟在标题后面、和首行同一条中线。',
    },
    {
      fn: 'TimelineHorizontal',
      title: '横排步骤条',
      description: 'orientation="horizontal"：从左到右的进度（开户各阶段、转仓阶段）。圆点与标题一行，content（时间、IP）排在标题下面、和标题左缘对齐；连线到达的一步（success / done）画成功色。给了 content 时标题是灰色小标签，没给时标题就是步骤名（到达前景、未到灰）；没给标题时正文就在圆点这一行。connector 默认 fill 撑满步骤间空白，gap 写在连线中间（两步隔了多久）；卡片头里放不下时用 compact，每段 20 宽、可折行。',
    },
    { fn: 'TimelineRich', title: '长正文', description: 'content 可以是多行与标签的组合；连线跟着正文拉长，圆点仍对齐首行。' },
    { fn: 'TimelineFewItems', title: '只有一条、没有记录', description: '只有一条时只画圆点，没有连线。一条都没有时 Timeline 什么也不画，由外面的分区换成 EmptyState，说清还没有什么。' },
  ],
  a11y: ['容器是 list，读屏按顺序读每项的时间与正文。', 'current 的节点报 current（step）；只靠颜色表达状态时，正文里写出状态文字。'],
  dos: ['正文首行用 text-small，和圆点对齐', '用状态色表达阶段的好坏时在正文里写出状态', '超过 5 条用 collapseAfter={5} 折起，能展开也能收起', '审批流程用 done / current / end / failed 标出走过的、当前的、终点与驳回', '长列表一行放一个 Timeline 时，除了最后一行都给 continues，连线接着往下画'],
  donts: ['当向导用（可点的步骤切换用 Tabs / 分段控件）', '每项都用强调色', '在 Timeline 里放可编辑的表单'],
  related: ['description-list', 'chat-timeline'],
  en: {
    title: 'Timeline',
    summary: 'A column of nodes in time order: ticket activity, the stages of a call. It only draws the dots and connectors (none after the last item, a ring around the current node); the caller supplies the content and the order (newest first or last). orientation="horizontal" lays it out as steps from left to right (account opening, transfer progress).',
    examples: {
      TimelineUsage: {
        title: 'Usage',
        description: 'Give each item an id, a time (pre-formatted, on the line above the content) and content; mark the newest with marker="strong" and history with subtle. The dot sits on the middle of the first line, and no connector is drawn below the last item.',
      },
      TimelineCurrent: {
        title: 'Stages and the current node',
        description: 'Use marker’s status colors for stages that carry meaning, like a call’s; mark the stage in progress current, which adds a same-color ring 1pt away from the dot and reports the current step. Text such as “Current” goes in content. md suits detail panels, with one step more spacing.',
      },
      TimelineTimeStart: {
        title: 'Time at the start',
        description: 'timePlacement="start" puts the time in a column left of the dot (right-aligned, tabular figures, caption muted); the dot, the time and the first line of the content share one vertical center and the connector runs on to the next item. The column is as wide as the widest time (measured, not estimated), or fixed with timeWidth. Use it for day-grouped lists whose times are just “HH:mm”, so the dots line up across rows.',
      },
      TimelineCollapse: {
        title: 'Collapse',
        description: 'collapseAfter={N}: beyond N items only the first N show, followed by a “Show M more” row that becomes “Collapse” once expanded, so it toggles both ways. The toggle lines up with the content’s left edge, and no connector is drawn below item N while folded. defaultExpanded sets the initial state.',
      },
      TimelineContinues: {
        title: 'More below',
        description: 'continues: the last item keeps its connector and spacing so it joins the next Timeline. When loading by page, set it while there is another page; in a virtual list with one single-item Timeline per row, set it on every row but the last. Keep the time and dot columns the same width in every row: pass the same timeWidth when time is at the start, and don’t mix step markers with plain dots. It has no effect above a “Show more” row.',
      },
      TimelineSteps: {
        title: 'Approval steps',
        description: 'For ordered steps such as an approval flow: nodes already passed use marker="done" (a solid success circle with a check), the step in progress current (a brand ring with a solid dot, reported as the current step), and the last one end (a hollow circle) for the end of the flow; rejected or terminated nodes and ends use failed (a solid destructive circle with a cross). All four are 14pt square; once any is used, every dot centers in a 14pt column. Put the step name in title and the time or notes in content; the current node’s elapsed time goes in tag (warning soft by default), right after the title, on the first line’s center line.',
      },
      TimelineHorizontal: {
        title: 'Horizontal steps',
        description: 'orientation="horizontal": progress from left to right (account opening stages, transfer stages). The dot and the title share a row and content (time, IP) sits under the title, aligned with its left edge; the connector into a reached step (success / done) takes the success color. With content the title is a muted label; without it the title is the step name (foreground when reached, muted when not); with no title the content sits on the dot’s row. connector defaults to fill, stretching across the space between steps with gap written in the middle (how long the step took); use compact in a card header, where each segment is 20 wide and the row wraps.',
      },
      TimelineRich: { title: 'Long content', description: 'content can combine several lines and tags; the connector stretches with it and the dot stays on the first line.' },
      TimelineFewItems: { title: 'One item, no items', description: 'A single item is just the dot, with no connector. With no items Timeline draws nothing: the section around it shows an EmptyState that says what is missing.' },
    },
    a11y: ['The container is a list; screen readers read each item’s time and content in order.', 'The current node reports current (step); when color alone conveys status, say it in the content too.'],
    dos: ['Use text-small for the first line of content so it lines up with the dot', 'Write the status in the content when status colors carry meaning', 'Fold beyond 5 items with collapseAfter={5}, which expands and collapses again', 'Mark passed, current, final and rejected steps of an approval flow with done / current / end / failed', 'In a long list with one Timeline per row, give continues on every row but the last so the connector runs on'],
    donts: ['Use it as a wizard (switch steps with Tabs or a segmented control)', 'Give every item an accent color', 'Put editable forms in a Timeline'],
  },
}
