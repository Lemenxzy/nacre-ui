/**
 * 文档的语言（纯函数，不依赖 nsh：画廊与 scripts/ui-docs.ts 共用）。
 *
 * - 库内文案（`packages/ui/locales`）与示例数据（`tx()`）四语：zh-CN、zh-HK、en、ja-JP。
 * - 文档正文两份：zh-CN（源）与 en（每页 `en` 字段）；zh-HK 读 zh-CN，ja-JP 读 en。
 */
import type { ComponentDoc, Doc, DocExample, GuideDoc } from './types'

export type DocLocale = 'zh-CN' | 'zh-HK' | 'en' | 'ja-JP'
/** 画廊与文档站的初始语言。组件库由宿主应用独立设置。 */
export const DEFAULT_GALLERY_LOCALE: DocLocale = 'en'
export const DOC_LOCALES: readonly DocLocale[] = ['zh-CN', 'zh-HK', 'en', 'ja-JP']
export const LOCALE_LABELS: Record<DocLocale, string> = { 'zh-CN': '简体中文', 'zh-HK': '繁體中文', en: 'English', 'ja-JP': '日本語' }

/** 示例数据按语言取：日文缺省用英文，繁体缺省用简体 */
export function pick(locale: DocLocale, zh: string, en: string, ja?: string, hk?: string): string {
  switch (locale) {
    case 'en':
      return en
    case 'ja-JP':
      return ja ?? en
    case 'zh-HK':
      return hk ?? zh
    default:
      return zh
  }
}

/** 文档正文用哪一份：en 与 ja-JP 读英文，其余读中文 */
export const proseIsEnglish = (locale: DocLocale) => locale === 'en' || locale === 'ja-JP'

/** 一页的英文：组件页只覆盖文字字段，键位、组件名、示例函数名不变 */
export type ComponentDocText = {
  title: string
  summary: string
  touchSummary?: string
  /** 示例函数名 → 标题与说明（含 usage） */
  examples: Record<string, { title: string; description?: string; touch?: string }>
  /** 与 `keyboard` 同序的行为说明 */
  keyboard?: string[]
  a11y?: string[]
  dos: string[]
  donts: string[]
}
export type GuideDocText = { title: string; summary: string; markdown: string }

const example = (ex: DocExample, text?: ComponentDocText): DocExample => {
  const t = text?.examples[ex.fn]
  return t ? { ...ex, title: t.title, description: t.description, touch: t.touch } : ex
}

/** 按语言换上英文；没有英文的页原样返回（`translated` 为 false） */
export function localizeDoc<D extends Doc>(doc: D, locale: DocLocale): { doc: D; translated: boolean } {
  if (!proseIsEnglish(locale)) return { doc, translated: true }
  if (doc.kind === 'guide') {
    const en = (doc as GuideDoc).en
    if (!en) return { doc, translated: false }
    return { doc: { ...doc, ...en } as D, translated: true }
  }
  const c = doc as ComponentDoc
  const en = c.en
  if (!en) return { doc, translated: false }
  const out: ComponentDoc = {
    ...c,
    title: en.title,
    summary: en.summary,
    touchSummary: en.touchSummary,
    usage: example(c.usage, en),
    examples: c.examples.map((ex) => example(ex, en)),
    keyboard: c.keyboard?.map((k, i) => ({ keys: k.keys, action: en.keyboard?.[i] ?? k.action })),
    a11y: en.a11y ?? c.a11y,
    dos: en.dos,
    donts: en.donts,
  }
  return { doc: out as D, translated: true }
}

/** 文档页与 Markdown 的固定标题 */
export const DOC_CHROME = {
  'zh-CN': {
    import: '引入', examples: '示例', extras: '更多', a11y: '键盘与无障碍', keyboard: '键盘', accessibility: '无障碍',
    guidelines: '该用 / 不该用', dos: '该用', donts: '不该用', related: '相关', onThisPage: '本页', prev: '上一页', next: '下一页',
    preview: '预览', code: '代码', copyCode: '复制代码', codeCopied: '已复制代码', copyForAi: '复制给 AI',
    copyForAiTip: '复制本页的 Markdown（用法、示例代码、API、键盘与无障碍），粘贴给 AI 编程助手', copiedForAi: '已复制本页 Markdown，可以直接粘贴给 AI',
    status: '状态', components: '组件', key: '键', action: '行为', prop: '属性', type: '类型', default: '默认', description: '说明', required: '必填',
    noProps: '没有属性。', seeSource: '（见源码）', untranslated: '',
  },
  en: {
    import: 'Import', examples: 'Examples', extras: 'More', a11y: 'Keyboard and accessibility', keyboard: 'Keyboard', accessibility: 'Accessibility',
    guidelines: 'Do / Don’t', dos: 'Do', donts: 'Don’t', related: 'Related', onThisPage: 'On this page', prev: 'Previous', next: 'Next',
    preview: 'Preview', code: 'Code', copyCode: 'Copy code', codeCopied: 'Code copied', copyForAi: 'Copy for AI',
    copyForAiTip: 'Copy this page as Markdown (usage, example code, API, keyboard and accessibility) for an AI coding assistant', copiedForAi: 'Copied this page as Markdown, ready to paste into an AI assistant',
    status: 'Status', components: 'Components', key: 'Key', action: 'Action', prop: 'Prop', type: 'Type', default: 'Default', description: 'Description', required: 'required',
    noProps: 'No props.', seeSource: '(see the source)', untranslated: 'This page has no English text yet; it is shown in Chinese.',
  },
} as const
export type DocChrome = (typeof DOC_CHROME)['zh-CN']
export const chromeOf = (locale: DocLocale): DocChrome => (proseIsEnglish(locale) ? DOC_CHROME.en : DOC_CHROME['zh-CN']) as DocChrome
