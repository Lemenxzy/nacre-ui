import { groupLabels } from '../../docs/groups'
import { setUiLocale, uiLocale } from 'nacre-ui'
import { DOCS } from '../../docs/pages'
import { DEFAULT_GALLERY_LOCALE, DOC_LOCALES, type DocLocale } from '../../docs/locale'

/**
 * 画廊的语言：和组件库同一个（`setUiLocale`），库内文案、示例数据（`tx`）、文档正文一起切换。
 * 壳层（顶栏、种子栏、导航分组）的中文词在下表里换；没有的词原样显示
 */
export const galleryLocale = (): DocLocale => uiLocale()
export const setGalleryLocale = (locale: DocLocale) => setUiLocale(locale)

/** 三端在 mount 前统一设置语言，嵌入预览优先使用宿主页传入的语言。 */
export function applyInitialLocale(lang: unknown): DocLocale {
  const locale = DOC_LOCALES.find(value => value === lang) ?? DEFAULT_GALLERY_LOCALE
  setGalleryLocale(locale)
  return locale
}

/** 中文 → [英文, 日文, 繁中] */
const WORDS: Record<string, [string, string, string]> = {
  组件库: ['Components', 'コンポーネント', '元件庫'],
  外观: ['Appearance', '外観', '外觀'],
  跟随系统: ['System', 'システム', '跟隨系統'],
  浅色: ['Light', 'ライト', '淺色'],
  深色: ['Dark', 'ダーク', '深色'],
  语言: ['Language', '言語', '語言'],
  搜索组件: ['Search components', 'コンポーネントを検索', '搜尋元件'],
  '↑↓ 选组件　→ 看正文': ['↑↓ Browse　→ Read', '↑↓ 選択　→ 本文へ', '↑↓ 選元件　→ 看正文'],
  '← / Esc 回侧栏　→ 进示例': ['← / Esc Sidebar　→ Example', '← / Esc サイドバー　→ 使用例', '← / Esc 回側欄　→ 進範例'],
  '← / Esc 回侧栏　Tab 走控件': ['← / Esc Sidebar　Tab Controls', '← / Esc サイドバー　Tab 操作へ', '← / Esc 回側欄　Tab 選控件'],
  'NSH 组件库：画廊与基线': ['NSH components: gallery and baseline', 'NSH コンポーネント：ギャラリー', 'NSH 元件庫：畫廊與基線'],
  风格种子: ['Style seeds', 'スタイル', '風格種子'],
  品牌: ['Brand', 'ブランド', '品牌'],
  风格: ['Style', 'スタイル', '風格'],
  图标: ['Icons', 'アイコン', '圖示'],
  图标风格: ['Icon style', 'アイコンのスタイル', '圖示風格'],
  '风格是一组种子（圆角 + 密度）；控件、菜单项、列表行、表格行都跟随种子（ADR 0015）': ['Style combines radius and density. It applies to controls, menus, lists and tables (ADR 0015).', 'スタイルは角丸と密度の組み合わせです。コントロール、メニュー、リスト、表に適用されます（ADR 0015）。', '風格由圓角與密度組成，適用於控件、選單、列表及表格（ADR 0015）。'],
  圆角: ['Radius', '角丸', '圓角'],
  密度: ['Density', '密度', '密度'],
  中性: ['Neutral', 'ニュートラル', '中性'],
  青: ['Teal', 'ティール', '青'],
  紫: ['Violet', 'バイオレット', '紫'],
  琥珀: ['Amber', 'アンバー', '琥珀'],
  标准: ['Standard', '標準', '標準'],
  紧凑: ['Compact', 'コンパクト', '緊湊'],
  圆润: ['Soft', 'ソフト', '圓潤'],
  光照: ['Lit', 'ライト', '光照'],
  自定义: ['Custom', 'カスタム', '自訂'],
  无: ['None', 'なし', '無'],
  微: ['Subtle', '小', '微'],
  默认: ['Default', 'デフォルト', '預設'],
  胶囊: ['Full', 'カプセル', '膠囊'],
  宽松: ['Comfy', 'ゆったり', '寬鬆'],
  等宽: ['Uniform', '均一', '等寬'],
  变宽: ['Variable', '可変', '變寬'],
  ...groupLabels,
  'AI 接入': ['AI integration', 'AI 連携', 'AI 接入'],
  介绍: ['Introduction', 'はじめに', '介紹'],
  移动端设计规范: ['Mobile design guidelines', 'モバイルデザインガイド', '流動版設計規範'],
  快速开始: ['Quick start', 'クイックスタート', '快速開始'],
  更新日志: ['Changelog', '更新履歴', '更新日誌'],
  多语言: ['Internationalization', '多言語', '多語言'],
  首页: ['Home', 'ホーム', '首頁'],
  组件画廊: ['Gallery', 'ギャラリー', '元件畫廊'],
  组件基线: ['Component baseline', '表示の基準', '元件基準'],
  文档: ['Docs', 'ドキュメント', '文件'],
  'AI 与 MCP': ['AI & MCP', 'AI と MCP', 'AI 與 MCP'],
  总览: ['Overview', '概要', '總覽'],
  'Token 与主题': ['Tokens and themes', 'トークンとテーマ', 'Token 與主題'],
  排版: ['Typography', 'タイポグラフィ', '排版'],
  表面与层级: ['Surfaces', 'サーフェス', '表面與層級'],
  尺寸与对齐: ['Sizes and alignment', 'サイズと揃え', '尺寸與對齊'],
  动效: ['Motion', 'モーション', '動效'],
  在线状态: ['Presence', 'プレゼンス', '線上狀態'],
}

/** 壳层的一个词按画廊语言取 */
export function g(zh: string): string {
  const w = WORDS[zh]
  if (!w) return zh
  switch (galleryLocale()) {
    case 'en':
      return w[0]
    case 'ja-JP':
      return w[1]
    case 'zh-HK':
      return w[2]
    default:
      return zh
  }
}

/**
 * 页名：中文原样；英文 / 日文取文档页的英文标题，没有时取名字里的英文部分（「按钮 Button」→「Button」），再没有查词表
 */
export function pageLabel(key: string, label: string): string {
  const locale = galleryLocale()
  if (locale === 'zh-CN') return label
  if (locale === 'zh-HK') return g(label)
  const en = DOCS[key]?.en?.title
  if (en) return en
  return label.match(/[A-Za-z][\w ]*$/)?.[0] ?? g(label)
}
