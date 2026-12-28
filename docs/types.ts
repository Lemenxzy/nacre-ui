/**
 * 组件文档的源（ADR 0014 文档产品化）：一页一份纯数据（不依赖 nsh，scripts/ui-docs.ts 直接 import），
 * 示例是同名 `<key>.examples.tsx` 里的导出函数——画廊渲染它，脚本提取它的源码当展示代码。
 * 同一份源产出两种形态：画廊组件页（给人看）与 Markdown / llms.txt（给 AI 编程助手看）。
 */

import type { ComponentDocText, GuideDocText } from './locale'

export type DocStatus = 'stable' | 'experimental'

export type PreviewDevice = 'desktop' | 'touch'

export type DocExample = {
  /** 限定能运行此示例的设备。省略时使用页面支持的设备。 */
  device?: PreviewDevice
  /** `<key>.examples.tsx` 里的导出函数名；源码即展示代码 */
  fn: string
  title: string
  /** 一句话：这个示例演示什么、什么时候这么用 */
  description?: string
  /** 手机上的说明（尺寸、交互和桌面不同时写）：手机画廊用它代替 description，Markdown 另起一行「手机：」 */
  touch?: string
  /** 预览区撑满宽度（表格这类没有固有宽度的组件）；默认按内容宽、靠左 */
  wide?: boolean
  /**
   * 状态总表（组件标准 §17）：外观、尺寸、状态每种组合摆一格，用 docs/StateGrid.tsx 排。只看长相：
   * 不给展示代码，Markdown、llms.txt 和 MCP 里也不出；放不下时预览区横向滚
   */
  states?: boolean
  /** 消息流主示例沿用消息行自己的边距，从阅读区域顶部铺开。 */
  layout?: 'thread'
}

export type DocKey = { keys: string; action: string }

export type ComponentDoc = {
  kind: 'component'
  device?: PreviewDevice
  key: string
  title: string
  /** 一句话：做什么、什么时候用 */
  summary: string
  /** 手机上的一句话（和桌面行为不同时写），手机画廊代替 summary */
  touchSummary?: string
  status: DocStatus
  /** 这一页覆盖的库导出（API 表按它出） */
  components: string[]
  /** 页首的主示例 */
  usage: DocExample
  examples: DocExample[]
  /** 键盘：键位 → 行为 */
  keyboard?: DocKey[]
  /** 读屏与无障碍要点 */
  a11y?: string[]
  dos: string[]
  donts: string[]
  /** 相关页的 key */
  related?: string[]
  /** 英文（docs/locale.ts）：en 与 ja-JP 读它，没有时显示中文 */
  en?: ComponentDocText
}

/** 介绍、快速开始这类纯文字页：正文是 Markdown */
export type GuideDoc = {
  kind: 'guide'
  key: string
  title: string
  summary: string
  markdown: string
  en?: GuideDocText
}

export type Doc = ComponentDoc | GuideDoc

export function examplesForDevice(doc: ComponentDoc, device: PreviewDevice) {
  if (doc.device && doc.device !== device) return []
  return [doc.usage, ...doc.examples].filter((example) => !example.device || example.device === device)
}
