/**
 * 首页的看板：数据、配色和文字，文档站首页（site/src/components/Featured.astro）和画廊首页（example/gallery/HomeBoard.tsx）共用这一份。
 * 渠道从下到上固定为网页、应用内、电话、邮件。中性配色用四档纯灰，其他配色用两档品牌色、两档蓝灰。警示色只标低于目标的地方。
 */
export const hours = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)
/** 满意度的目标，百分比 */
export const target = 85
const agents = ['Maya', 'Leo', 'Nora', 'Yuki', 'Alex']

type Source = { channels: number[][]; wait: number[]; score: number[]; solved: number[]; agents: number[] }
// 人一多，响应变慢，满意度跟着掉。两天忙的时段不一样，没达标的小时也不一样
const today: Source = {
  channels: [
    [12, 19, 27, 34, 30, 23, 25, 36, 40, 31, 21, 14],
    [9, 14, 20, 25, 23, 18, 19, 27, 30, 25, 17, 12],
    [7, 10, 12, 14, 13, 10, 12, 16, 17, 14, 9, 6],
    [4, 5, 7, 8, 8, 7, 7, 9, 9, 9, 7, 5],
  ],
  wait: [18, 24, 41, 66, 52, 29, 22, 35, 71, 48, 26, 19],
  score: [92, 91, 88, 83, 86, 90, 93, 89, 81, 86, 91, 94],
  solved: [84, 86, 83, 76, 78, 82, 85, 81, 74, 79, 84, 88],
  agents: [96, 93, 89, 84, 78],
}
const yesterday: Source = {
  channels: [
    [9, 14, 19, 22, 20, 17, 21, 26, 31, 37, 33, 20],
    [7, 11, 15, 18, 17, 15, 17, 21, 24, 28, 25, 15],
    [5, 8, 10, 11, 10, 9, 10, 12, 14, 16, 14, 8],
    [3, 5, 6, 7, 6, 6, 6, 8, 8, 9, 8, 5],
  ],
  wait: [16, 21, 27, 33, 30, 24, 26, 34, 45, 69, 58, 27],
  score: [93, 92, 91, 90, 89, 91, 92, 90, 87, 82, 84, 90],
  solved: [86, 87, 85, 84, 83, 85, 86, 84, 81, 73, 76, 84],
  agents: [91, 95, 86, 88, 80],
}
const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0)
function summary({ channels, wait, score, solved, agents: scores }: Source) {
  const total = hours.map((_, i) => sum(channels.map((row) => row[i]!)))
  const count = sum(total)
  // 当天的数按每小时的会话量加权
  const mean = (values: number[]) => Math.round(sum(values.map((v, i) => v * total[i]!)) / count)
  return {
    channels, total, count, score,
    byChannel: channels.map(sum),
    mean: { wait: mean(wait), score: mean(score), solved: mean(solved) },
    ranking: scores.map((value, i) => ({ name: agents[i]!, value })).sort((a, b) => b.value - a.value),
  }
}
/** 今天、昨天 */
export const days = [summary(today), summary(yesterday)] as const

/** 静止时停在 16:00；播放走 15:00、16:00、17:00，每格 1.5 秒 */
export const story = { rest: 8, hours: [7, 8, 9], beat: 1500 }

export type Palette = 'whale' | 'neutral' | 'olo' | 'amber'
export type Scheme = 'dark' | 'light'
export const channelColors: Record<Palette, Record<Scheme, readonly string[]>> = {
  whale: { dark: ['#8876EE', '#BBB0FB', '#657997', '#A5B5CB'], light: ['#694CDB', '#A393F1', '#526884', '#A7BBCF'] },
  neutral: { dark: ['#D4D4D4', '#A2A2A2', '#7D7D7D', '#646464'], light: ['#404040', '#6F6F6F', '#969696', '#C3C3C3'] },
  olo: { dark: ['#26B5B1', '#85DAD4', '#657997', '#A5B5CB'], light: ['#007877', '#56BCB5', '#526884', '#A7BBCF'] },
  amber: { dark: ['#E5A63B', '#F3D18C', '#657997', '#A5B5CB'], light: ['#C4760B', '#EDB855', '#526884', '#A7BBCF'] },
}
/** 看板底、满意度折线、坐席横条、低于目标 */
export const boardColors: Record<Scheme, Record<'surface' | 'line' | 'bar' | 'bad', string>> = {
  dark: { surface: '#202127', line: '#F5F5F9', bar: '#6F7C95', bad: '#FF8A83' },
  light: { surface: '#FFFFFF', line: '#17191F', bar: '#8794A9', bad: '#B5352E' },
}
/** 中性配色的渠道和横条按原来的 OKLab 明度取最接近的纯灰。其他配色沿用蓝灰横条。 */
export function boardColorsFor(palette: Palette, scheme: Scheme) {
  const colors = boardColors[scheme]
  return palette === 'neutral' ? { ...colors, bar: scheme === 'dark' ? '#7C7C7C' : '#939393' } : colors
}

type Translate = (zh: string, en: string, ja: string, hk: string) => string
export const boardWords = (t: Translate) => ({
  board: t('看板图表', 'Dashboard charts', 'ダッシュボードのグラフ', '看板圖表'),
  all: t('全部图表', 'Browse charts', 'グラフ一覧', '全部圖表'),
  day: t('日期', 'Day', '日付', '日期'),
  today: t('今天', 'Today', '今日', '今天'),
  yesterday: t('昨天', 'Yesterday', '昨日', '昨天'),
  volume: t('会话量', 'Conversations', '会話数', '對話量'),
  wait: t('首次响应', 'First response', '初回応答', '首次回應'),
  score: t('满意度', 'Satisfaction', '満足度', '滿意度'),
  solved: t('解决率', 'Resolved', '解決率', '解決率'),
  trend: t('分时趋势', 'Hour by hour', '時間別の推移', '分時趨勢'),
  trendLabel: t('按小时查看会话量与满意度', 'Conversations and satisfaction by hour', '時間ごとの会話数と満足度', '按小時查看對話量與滿意度'),
  leftAxis: t('会话量 · 左轴', 'Conversations · left axis', '会話数 · 左軸', '對話量 · 左軸'),
  rightAxis: t('满意度 · 右轴', 'Satisfaction · right axis', '満足度 · 右軸', '滿意度 · 右軸'),
  mix: t('渠道占比', 'By channel', 'チャネル別', '渠道佔比'),
  ranking: t('坐席满意度', 'Satisfaction by agent', '担当者別の満足度', '客服滿意度'),
  allDay: t('全天', 'All day', '終日', '全日'),
  chats: t('个会话', 'chats', '件', '個對話'),
  channels: [t('网页', 'Web', 'ウェブ', '網頁'), t('应用内', 'In-app', 'アプリ内', 'App 內'), t('电话', 'Phone', '電話', '電話'), t('邮件', 'Email', 'メール', '電郵')],
  target: t('目标', 'Target', '目標', '目標'),
  goal: t('目标 {n}%', 'Target {n}%', '目標 {n}%', '目標 {n}%').replace('{n}', String(target)),
  met: t('达到目标', 'On target', '目標どおり', '達到目標'),
  above: t('高于目标 {n} 个百分点', '{n} pts above target', '目標より {n} ポイント上', '高於目標 {n} 個百分點'),
  under: t('低于目标 {n} 个百分点', '{n} pts below target', '目標より {n} ポイント下', '低於目標 {n} 個百分點'),
  below: t('低于目标', 'Below target', '目標未達', '低於目標'),
  seconds: t(' 秒', 's', ' 秒', ' 秒'),
  points: t(' 个百分点', ' pt', ' ポイント', ' 個百分點'),
  than: [t('较昨日 {n}', '{n} vs yesterday', '昨日比 {n}', '較昨日 {n}'), t('较今日 {n}', '{n} vs today', '今日比 {n}', '較今日 {n}')],
  same: [t('与昨日持平', 'Same as yesterday', '昨日と同じ', '與昨日持平'), t('与今日持平', 'Same as today', '今日と同じ', '與今日持平')],
  play: t('播放演示', 'Play demo', 'デモを再生', '播放示範'),
  pause: t('暂停演示', 'Pause demo', 'デモを一時停止', '暫停示範'),
})
export type BoardWords = ReturnType<typeof boardWords>

/** 四个指标：当天的数，和另一天比差多少 */
export function boardKpis(day: number, w: BoardWords) {
  const [d, other] = [days[day]!, days[1 - day]!]
  const kpi = (key: 'volume' | 'wait' | 'score' | 'solved', value: string, delta: number, unit: string) => ({
    key, label: w[key], value,
    than: delta ? w.than[day]!.replace('{n}', (delta > 0 ? '+' : '−') + Math.abs(delta) + unit) : w.same[day]!,
  })
  return [
    kpi('volume', String(d.count), Math.round((d.count / other.count - 1) * 100), '%'),
    kpi('wait', d.mean.wait + w.seconds, d.mean.wait - other.mean.wait, w.seconds),
    kpi('score', d.mean.score + '%', d.mean.score - other.mean.score, w.points),
    kpi('solved', d.mean.solved + '%', d.mean.solved - other.mean.solved, w.points),
  ]
}

/** 某个小时的读数：时间、合计、各渠道、满意度和离目标多远 */
export function boardReading(day: number, hour: number, w: BoardWords) {
  const d = days[day]!
  const score = d.score[hour]!
  const gap = score - target
  return {
    hour: hours[hour]!, total: d.total[hour]!, channels: d.channels.map((row) => row[hour]!), score,
    miss: gap < 0,
    gap: gap === 0 ? w.met : (gap > 0 ? w.above : '▼ ' + w.under).replace('{n}', String(Math.abs(gap))),
  }
}
