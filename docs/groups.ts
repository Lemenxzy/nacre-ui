export const GROUPS = ['开始', '基础', '操作', '输入与选择', '展示', '图表', '布局与容器', '列表与查询', '导航', '菜单', '浮层', '反馈', '聊天'] as const

/** 画廊导航和 AI 索引共用分类译名。 */
export const groupLabels: Record<string, [string, string, string]> = {
  开始: ['Getting started', 'はじめに', '開始'],
  基础: ['Foundations', '基礎', '基礎'],
  操作: ['Actions', 'アクション', '操作'],
  输入与选择: ['Inputs', '入力と選択', '輸入與選擇'],
  展示: ['Display', '表示', '展示'],
  图表: ['Charts', 'グラフ', '圖表'],
  布局与容器: ['Layout', 'レイアウト', '佈局與容器'],
  列表与查询: ['Lists and queries', 'リストと検索', '列表與查詢'],
  导航: ['Navigation', 'ナビゲーション', '導覽'],
  菜单: ['Menus', 'メニュー', '選單'],
  浮层: ['Overlays', 'オーバーレイ', '浮層'],
  聊天: ['Chat', 'チャット', '聊天'],
  反馈: ['Feedback', 'フィードバック', '回饋'],
}
