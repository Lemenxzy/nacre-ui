import { Clipboard, Scroll, Text, View, cleanup, keymap, signal, windowSize } from 'nsh'
import type { JSX, ScrollRef, ViewRef } from 'nsh'
import { TextView } from 'nsh/base'
import { touchContentInset, touchPageValue, touchTextStyle, Button, Card, CardSurface, SurfaceToneContext, Divider, FOCUS_OUTLINE, FocusRegion, Icon, IconButton, Kbd, PRESS, Segmented, SelectMenu, SelectTrigger, Tag, scrollbarTheme, toast, SeparatorDot, joinText } from 'nacre-ui'
import manifest from '../../exports.json'
import { EXAMPLE_CODE } from '../../docs/generated/examples'
import { EXAMPLE_CODE_I18N } from '../../docs/generated/examples-i18n'
import { PAGE_MARKDOWN } from '../../docs/generated/markdown'
import { PAGE_MARKDOWN_EN } from '../../docs/generated/markdown-en'
import { chromeOf, localizeDoc, proseIsEnglish } from '../../docs/locale'
import { tx } from '../../docs/i18n'
import { g, galleryLocale } from './lang'
import { PAGE_IMPORTS } from '../../docs/generated/imports'
import type { ComponentDoc, DocExample, GuideDoc } from '../../docs/types'
import { ApiSection } from './ApiSection'
import { ReadingPane, readingScroll } from './ReadingPane'
import type { ReadingNav } from './ReadingPane'

/**
 * 文档页（docs/pages 的源 → 画廊）：照 shadcn / coss / reui 的组件页——标题区、主示例、引入、示例（预览 / 代码）、
 * 由 token 决定、键盘与无障碍、该用 / 不该用、API、相关；右侧本页目录，底部上一页 / 下一页，右上「复制给 AI」。
 */
export type DocNav = { label: string; key: string } | null

type Anchor = { id: string; title: string; nested?: boolean }

const CODE_CLASSES = {
  root: 'text-small text-foreground',
  // 右侧 36 是复制钮的固定 lane（24 钮 + 右 6 + 间隔 6）：长行在 lane 左边横向滚动，不从钮底下穿过
  codeBlock: 'rounded-lg bg-surface border border-border pr-9',
  codeBlockCode: 'text-[12px] leading-[18px] font-mono',
  code: 'font-mono text-[12px] bg-surface rounded px-1',
}

/** 手机代码块：放在 12 圆角的白卡里、内缩 8，所以圆角 4（同心）、浅灰底、不描边；复制钮在上方工具行，不占右侧 lane */
const PHONE_CODE_CLASSES = {
  ...CODE_CLASSES,
  // TextView 的代码块默认带描边，显式去掉
  codeBlock: 'rounded-[4px] bg-muted border-0',
}

const PROSE_CLASSES = {
  ...CODE_CLASSES,
  root: 'text-body text-foreground',
  paragraph: 'text-body leading-[22px]',
  listItem: 'text-body leading-[22px]',
  heading2: 'text-title font-semibold mt-2',
  heading3: 'text-body font-semibold',
}

const PHONE_PROSE_CLASSES = {
  ...PHONE_CODE_CLASSES,
  root: 'text-m-body text-foreground',
  paragraph: 'text-m-body leading-[24px]',
  listItem: 'text-m-body leading-[24px]',
  heading2: 'text-m-title font-semibold mt-2',
  heading3: 'text-m-body font-semibold',
}

export async function copySource(code: string) {
  await Clipboard.writeText(code.trimEnd())
  toast.show({ tone: 'success', message: c().codeCopied, essential: true })
}

/** 示例源码与预览共用工具行，独立代码块保留右上角的复制按钮。 */
export function CodeBlock(props: { code: string; lang?: string; testID?: string; phone?: boolean; embedded?: boolean }) {
  const copy = () => copySource(props.code)
  if (props.phone) {
    return <View testID={props.testID}>
      <View class="flex-row items-center justify-between pl-4">
        <Text class="font-mono text-m-caption text-muted-foreground">{props.lang ?? 'tsx'}</Text>
        <Button testID={`${props.testID}-copy`} icon="copy" variant="subtle" size="md" onPress={copy}>{c().copyCode}</Button>
      </View>
      <TextView document={{ blocks: [{ type: 'codeBlock', language: props.lang ?? 'tsx', code: props.code.trimEnd(), wrap: true }] }}
        classes={PHONE_CODE_CLASSES} selectable />
    </View>
  }
  if (props.embedded) {
    return <View testID={props.testID}>
      <TextView markdown={'```tsx\n' + props.code.trimEnd() + '\n```'}
        classes={{ ...CODE_CLASSES, codeBlock: 'bg-surface border-0 rounded-none' }} selectable />
    </View>
  }
  return (
    <View testID={props.testID} class="relative">
      <TextView markdown={'```' + (props.lang ?? 'tsx') + '\n' + props.code.trimEnd() + '\n```'} classes={CODE_CLASSES} selectable />
      <View class="absolute top-1.5 right-1.5">
        <IconButton testID={props.testID ? `${props.testID}-copy` : undefined} icon="copy" size="xs" label={c().copyCode} onPress={copy} />
      </View>
    </View>
  )
}

/** 指南正文：按代码围栏拆开，文字段给 TextView，代码段给 CodeBlock（带复制钮） */
export function Prose(props: { markdown: string; testID?: string; phone?: boolean }) {
  const parts = () => {
    const out: { code?: string; lang?: string; text?: string }[] = []
    const re = /```(\w*)\n([\s\S]*?)```/g
    let at = 0
    for (let m = re.exec(props.markdown); m; m = re.exec(props.markdown)) {
      if (m.index > at) out.push({ text: props.markdown.slice(at, m.index) })
      out.push({ code: m[2], lang: m[1] || 'text' })
      at = m.index + m[0].length
    }
    if (at < props.markdown.length) out.push({ text: props.markdown.slice(at) })
    return out.filter((p) => p.code !== undefined || p.text?.trim())
  }
  return (
    <View testID={props.testID} class="gap-3">
      <Each of={parts()} key={(_, i) => i}>
        {(part, i) => (
          <If when={part().code !== undefined} else={<TextView markdown={part().text ?? ''} classes={props.phone ? PHONE_PROSE_CLASSES : PROSE_CLASSES} selectable />}>
            <CodeBlock phone={props.phone} code={part().code ?? ''} lang={part().lang} testID={props.testID ? `${props.testID}-code-${i()}` : undefined} />
          </If>
        )}
      </Each>
    </View>
  )
}

/**
 * 手机上的说明只留第一句、去掉参照链接：桌面文档的后几句多是悬停、Tab 序列、桌面尺寸这类桌面行为，
 * 手机导语和脚注要短（完整说明在桌面文档与 Markdown 里）。写了 touch / touchSummary 的不截。
 */
export function phoneText(text: string | undefined): string | undefined {
  if (!text) return text
  const clean = text.replace(/`([^`]*)`/g, '$1').replace(/[（(][^（()）]*https?:\/\/[^）)]*[）)]/g, '').replace(/https?:\/\/\S+/g, '').trim()
  const zh = clean.match(/^[\s\S]*?。/)
  if (zh) return zh[0]
  const en = clean.match(/^[\s\S]*?[.!?](?=\s|$)/)
  return en ? en[0] : clean
}

/** 手机示例的版式：padded 白卡留 16 内边距（默认）；flush 白卡不留内边距（示例本身是整行）；
 * framed 不包白卡、只留两侧 16（示例自带描边框或手机屏幕框）；bare 什么都不包（示例自带分组卡 TouchGroup，或自己留了边距）
 */
export type PhoneLayout = 'padded' | 'flush' | 'framed' | 'bare'

export function exampleSource(key: string) {
  return EXAMPLE_CODE_I18N[galleryLocale()]?.[key] ?? EXAMPLE_CODE[key] ?? ''
}

/** 一个示例：标题、说明、预览 / 代码切换 */
export function ExampleBlock(props: { pageKey: string; example: DocExample; phone?: boolean; phoneLayout?: PhoneLayout; mark?: (id: string, y: number) => void; render?: () => JSX.Element; showTitle?: boolean; focusRef?: (focus: () => void) => void }) {
  const tab = signal<'preview' | 'code'>('preview')
  const key = `${props.pageKey}/${props.example.fn}`
  const code = () => exampleSource(key)
  const Render = props.render ?? (() => <Text class="text-small text-muted-foreground">{tx('示例缺失', 'Example unavailable', '使用例なし', '缺少範例')}</Text>)
  if (props.phone) {
    // 手机示例照 iOS 分组列表与 antd-mobile / Vant 的演示页：灰底页上，组标题是小号次要字、行尾一个「代码」切换，
    // 示例放在无描边的白卡里（mx-4、圆角 12、内边距 16），说明是卡下的脚注。卡里不再套卡，标题不和示例抢层级。
    // 预览节点归示例页持有；查看源码时取下节点，回来后仍能继续操作。
    // padded：普通示例，白卡内边距 16；flush：示例自己是整行（TouchRow、底部导航），白卡不留内边距；
    // bare：示例自带分组卡（TouchGroup），不再包白卡，直接放在灰底上
    const layout = props.example.layout === 'thread' ? 'thread' : props.phoneLayout ?? 'padded'
    // 白卡（padded / flush）告诉里面的控件它们铺在卡片色上：手机多行输入框据此退成实底，不和卡同色
    const content = <View class="min-w-0 justify-center" classList={{ 'min-h-[72px]': layout === 'padded' }} style={layout === 'padded' ? { padding: touchPageValue('m-card-inset') } : undefined}>
      <CardSurface.Provider value={layout === 'padded' || layout === 'flush'}>
        <SurfaceToneContext.Provider value={layout === 'padded' || layout === 'flush' ? 'card' : layout === 'thread' ? 'background' : 'grouped'}><Render /></SurfaceToneContext.Provider>
      </CardSurface.Provider>
    </View>
    const preview = props.pageKey === 'table' || props.example.states
      ? <Scroll horizontal testID={`phone-pan-${props.example.fn}`}><View classList={{ 'w-[620px]': !props.example.states }}>{content}</View></Scroll>
      : content
    const showingCode = () => tab() === 'code'
    return <View testID={`example-${props.example.fn}`} class="gap-1.5">
      <View class="min-h-8 flex-row items-end justify-between" style={{ paddingLeft: touchContentInset(), paddingRight: touchPageValue('m-page-inset'), gap: touchPageValue('m-content-gap') }}>
        <Text role="header" class="flex-1 min-w-0 pb-1 text-muted-foreground" style={touchTextStyle('group')}>{props.example.title}</Text>
        <If when={!props.example.states}>
          <Button testID={`example-${props.example.fn}-tab`} variant={showingCode() ? 'ghost' : 'subtle'} size="xs" round pressed={showingCode()}
            accessibilityLabel={joinText([props.example.title, showingCode() ? c().preview : c().code])}
            onPress={() => tab.set(showingCode() ? 'preview' : 'code')}>{showingCode() ? c().preview : c().code}</Button>
        </If>
      </View>
      <View testID={`phone-preview-${props.example.fn}`} style={{
        marginHorizontal: (layout === 'bare' || layout === 'thread') && !showingCode() ? 0 : touchPageValue('m-page-inset'),
        borderCurve: 'continuous',
      }} classList={{
        'rounded-3xl bg-card overflow-hidden': layout === 'padded' || layout === 'flush' || showingCode(),
        'bg-background': layout === 'thread' && !showingCode(),
      }}>
        <If when={!showingCode()} else={
          <View class="px-2 pb-2"><CodeBlock phone code={code()} testID={`example-${props.example.fn}-code`} /></View>
        }>{preview}</If>
      </View>
      <If when={props.example.touch ?? phoneText(props.example.description)}>{(text) => <Text class="pt-0.5 text-muted-foreground" style={{ ...touchTextStyle('caption'), paddingHorizontal: touchContentInset() }}>{text()}</Text>}</If>
    </View>
  }
  // 和触控画廊一样，切换到代码时保留表单输入和控件状态。
  const preview = props.example.states ? (
    <Scroll horizontal testID={`example-${props.example.fn}-pan`} class="bg-background">
      <View class="p-6"><Render /></View>
    </Scroll>
  ) : (
    <View class="min-h-[128px] bg-background" classList={{
      'justify-center p-6': props.example.layout !== 'thread',
      'items-center': props.example.wide !== true && props.example.layout !== 'thread' && windowSize().width >= 720,
      'items-start': props.example.wide !== true && windowSize().width < 720,
    }}>
      <Render />
    </View>
  )
  return (
    <View testID={`example-${props.example.fn}`} class="gap-2" onLayout={(e) => props.mark?.(props.example.fn, e.bounds.origin.y)}>
      <If when={props.showTitle !== false}>
        <Text class="text-body font-semibold text-foreground">{props.example.title}</Text>
      </If>
      <If when={props.example.description}>{(text) => <Text class="text-small text-muted-foreground">{text()}</Text>}</If>
      <View class="rounded-lg border border-border overflow-hidden">
        <If when={!props.example.states}>
          <View class="h-10 px-3 flex-row items-center justify-between border-b border-border bg-plane">
            <Segmented
              testID={`example-${props.example.fn}-tab`}
              // 切的是示例的内容面板：页签语义，方向键切到哪个就显示哪个
              tabs
              focusRef={props.focusRef}
              size="xs"
              accessibilityLabel={`${props.example.title}: ${c().preview} / ${c().code}`}
              value={tab()}
              onChange={(value) => tab.set(value)}
              options={[
                { value: 'preview', label: c().preview },
                { value: 'code', label: c().code },
              ]}
            />
            {/* 预览态 Tab 直达示例。切到代码后 Tab 进入复制按钮。 */}
            <IconButton icon="copy" size="xs" label={c().copyCode} focusable={tab() === 'code'}
              testID={`example-${props.example.fn}-${tab()}-copy`} onPress={() => copySource(code())} />
          </View>
        </If>
        <If when={tab() === 'preview'} else={<CodeBlock embedded code={code()} testID={`example-${props.example.fn}-code`} />}>
          {preview}
        </If>
      </View>
    </View>
  )
}

function SectionTitle(props: { id: string; title: string; onLayout: (id: string, y: number) => void }) {
  return (
    <View testID={`doc-section-${props.id}`} onLayout={(e) => props.onLayout(props.id, e.bounds.origin.y)} class="pt-4 gap-1">
      <Text class="text-title font-semibold text-foreground">{props.title}</Text>
    </View>
  )
}

/** 文档页的固定文字按画廊语言（换语言时整页重建，不必响应） */
const c = () => chromeOf(galleryLocale())

function StatusTag(props: { components: string[] }) {
  const statuses = () => props.components.map((name) => (manifest.exports as Record<string, { status: string }>)[name]?.status ?? 'internal')
  const status = () => (statuses().every((s) => s === 'stable') ? 'stable' : 'experimental')
  return <Tag testID="doc-status" variant="soft" tone={status() === 'stable' ? 'success' : 'warning'} label={status()} />
}

export async function copyForAi(key: string, uri = false) {
  const en = proseIsEnglish(galleryLocale())
  const text = uri ? `nacre://docs/${en ? 'en' : 'zh-CN'}/${key}` : (en ? PAGE_MARKDOWN_EN : PAGE_MARKDOWN)[key]
  if (!text) return
  try {
    await Clipboard.writeText(text)
    toast.show({ tone: 'success', message: uri
      ? tx('已复制 MCP 资源地址', 'MCP resource URI copied', 'MCP リソースの URI をコピーしました', '已複製 MCP 資源位址')
      : c().copiedForAi })
  } catch {
    toast.show({ tone: 'destructive', message: tx('无法写入剪贴板', 'Could not copy to clipboard', 'コピーできませんでした', '無法寫入剪貼簿') })
  }
}

function Header(props: { group: string; title: string; summary: string; pageKey: string; components?: string[]; showApi?: (name: string) => void; untranslated?: boolean; entryRef?: (focus: () => void) => void }) {
  return (
    <View class="gap-3">
      <Text class="text-small text-muted-foreground">{`${g('组件库')} › ${g(props.group)}`}</Text>
      <View class="flex-row flex-wrap items-center gap-2">
        <View class="flex-1 min-w-[180px] flex-row flex-wrap items-center gap-2">
          <Text class="text-heading font-semibold text-foreground">{props.title}</Text>
          <If when={props.components}>{(names) => <StatusTag components={names()} />}</If>
        </View>
        <View class="flex-row items-center gap-1">
          <Button testID="doc-copy-ai" viewRef={(node) => props.entryRef?.(() => node.focus())} variant="outline" size="sm" icon="copy" tooltip={c().copyForAiTip} onPress={() => copyForAi(props.pageKey)}>
            {c().copyForAi}
          </Button>
          <Button testID="doc-copy-uri" variant="ghost" size="sm" onPress={() => copyForAi(props.pageKey, true)}
            tooltip={tx('复制本页 MCP 资源地址', 'Copy MCP resource URI', 'MCP リソースの URI をコピー', '複製本頁 MCP 資源位址')}>
            {tx('复制 MCP 地址', 'Copy MCP URI', 'MCP URI をコピー', '複製 MCP 位址')}
          </Button>
        </View>
      </View>
      <Text class="text-body text-muted-foreground">{props.summary}</Text>
      {/* 英文还没写的页：说一声，正文显示中文 */}
      <If when={props.untranslated}>
        <Text testID="doc-untranslated" class="text-small text-warning-text">{c().untranslated}</Text>
      </If>
      <If when={props.components}>
        {(names) => (
          <View class="flex-row flex-wrap gap-1.5">
            <Each of={names()} key={(name) => name}>
              {(name) => <Tag testID={`doc-props-${name()}`} variant="outline" tone="neutral" label={name()} onPress={() => props.showApi?.(name())} />}
            </Each>
          </View>
        )}
      </If>
    </View>
  )
}

function PrevNext(props: { prev: DocNav; next: DocNav; onNavigate: (key: string) => void }) {
  function link(page: NonNullable<DocNav>, next: boolean) {
    const direction = next ? c().next : c().prev
    return (
      <View testID={next ? 'doc-next' : 'doc-prev'} role="button" accessibilityLabel={joinText([direction, page.label])}
        onPress={() => props.onNavigate(page.key)}
        class={`flex-1 min-w-0 flex-row items-center p-3 gap-2 rounded-xl border border-border hover:bg-hover-tint transition-colors duration-150 ${FOCUS_OUTLINE}`}>
        <If when={!next}><Icon name="arrow-left" color="muted-foreground" size={16} /></If>
        <View class="flex-1 min-w-0 gap-0.5" classList={{ 'items-end': next }}>
          <Text class="text-caption text-muted-foreground">{direction}</Text>
          <Text class="text-body font-medium text-foreground" classList={{ 'text-right': next }}>{page.label}</Text>
        </View>
        <If when={next}><Icon name="arrow-right" color="muted-foreground" size={16} /></If>
      </View>
    )
  }
  return (
    <View class="flex-row gap-3 pt-6">
      <If when={props.prev} else={<View class="flex-1" />}>{p => link(p(), false)}</If>
      <If when={props.next} else={<View class="flex-1" />}>{n => link(n(), true)}</If>
    </View>
  )
}

function Toc(props: { anchors: Anchor[]; active: string; onJump: (id: string) => void; onBackToNav: () => void }) {
  // 区域⑤：F6 进来落在当前章节；↑↓ / Home / End 在目录项之间移焦点（到头停住），⏎ / Space 跳到章节
  const items = new Map<string, ViewRef>()
  let unbind: (() => void) | null = null
  const release = () => {
    unbind?.()
    unbind = null
  }
  cleanup(release)
  const bindFor = (id: string) => {
    release()
    const go = (pick: (index: number, count: number) => number) => () => {
      const list = props.anchors
      const at = list.findIndex((a) => a.id === id)
      const next = list[Math.max(0, Math.min(list.length - 1, pick(at, list.length)))]
      if (next) items.get(next.id)?.focus()
    }
    unbind = keymap.bind({ up: go((i) => i - 1), down: go((i) => i + 1), home: go(() => 0), end: go((_, n) => n - 1), left: props.onBackToNav })
  }
  return (
    <FocusRegion id="gallery-toc" order={5} class="shrink-0" entry={() => {
      const item = items.get(props.active) ?? items.get(props.anchors[0]?.id ?? '')
      return item ? () => item.focus() : null
    }}>
    <Scroll testID="doc-toc" class="w-[180px] flex-1" scrollbar={scrollbarTheme()}>
    <View class="pl-3 pr-6 py-6 gap-1">
      <Text class="pb-1 text-caption font-medium text-muted-foreground">{c().onThisPage}</Text>
      <Each of={props.anchors} key={(a) => a.id}>
        {(a) => (
          // 当前项：foreground，其余 muted（不加竖条之类的装饰，2026-11-27 用户定；选中不改字重，component-standard `6）
          <View
            testID={`doc-toc-${a().id}`}
            ref={(node) => items.set(a().id, node)}
            onFocus={() => bindFor(a().id)}
            onBlur={release}
            role="button"
            accessibilityLabel={a().nested ? joinText([c().examples, a().title]) : a().title}
            // 当前章节用 aria-current=location（role=button 不支持 aria-selected）
            accessibilityState={{ current: props.active === a().id ? 'location' : undefined }}
            onPress={() => props.onJump(a().id)}
            // 左右各留 4：焦点环不贴住文字
            class={`flex-row items-center py-1 px-2 -mx-2 rounded-md hover:bg-hover-tint ${FOCUS_OUTLINE}`}
            classList={{ 'bg-selected-tint': props.active === a().id, 'pl-5': !!a().nested }}
          >
            <Text class="flex-1 min-w-0 text-small" classList={{ 'text-foreground': props.active === a().id, 'text-muted-foreground hover:text-foreground': props.active !== a().id }}>
              {a().title}
            </Text>
          </View>
        )}
      </Each>
    </View>
    </Scroll>
    </FocusRegion>
  )
}

/** 组件文档页 */
export function ComponentDocPage(props: {
  initialAnchor?: string
  doc: ComponentDoc
  group: string
  examples: Record<string, () => JSX.Element>
  /** 画廊专有的节（由 token 决定、完整基线示例），放在示例之后，不出代码 */
  extras?: (() => JSX.Element)[]
  prev: DocNav
  next: DocNav
  onNavigate: (key: string) => void
  navigation: ReadingNav
  /** 页 key → 页名（「相关」显示页名，不显示 key） */
  labelOf?: (key: string) => string
  /** 嵌在文档站里：只留示例与画廊专有的节，引入、键盘与无障碍、该用 / 不该用、API 在站点的组件文档页，这里给「查看文档」 */
  onOpenDoc?: (key: string) => void
}) {
  const slim = () => !!props.onOpenDoc
  let scroll: ScrollRef | undefined
  const reading = readingScroll()
  /** 区域④的入口：「用法」示例的预览 / 代码页签 */
  let bodyFocus: (() => void) | undefined
  const offsets = new Map<string, number>()
  const active = signal('usage')
  const apiFilter = signal('')
  const compactToc = () => windowSize().width < 900
  let tocTrigger: ViewRef | undefined
  // 文字按画廊语言（en / ja-JP 读英文）；换语言时整页重建
  const { doc, translated } = localizeDoc(props.doc, galleryLocale())
  const examples = doc.examples.filter((example) => example.device !== 'touch')
  const anchors: Anchor[] = [
    { id: 'usage', title: doc.usage.title },
    ...(slim() ? [] : [{ id: 'import', title: c().import }]),
    ...(examples.length ? [{ id: 'examples', title: c().examples }] : []),
    ...examples.map((ex) => ({ id: ex.fn, title: ex.title, nested: true })),
    ...(props.extras?.length ? [{ id: 'extras', title: c().extras }] : []),
    ...(!slim() && (doc.keyboard?.length || doc.a11y?.length) ? [{ id: 'a11y', title: c().a11y }] : []),
    ...(slim() ? [] : [{ id: 'guidelines', title: c().guidelines }, { id: 'api', title: 'API' }]),
    ...(!slim() && doc.related?.length ? [{ id: 'related', title: c().related }] : []),
  ]
  let target = props.initialAnchor
  const mark = (id: string, y: number) => {
    offsets.set(id, y)
    if (target === id && scroll) {
      target = undefined
      scroll.scrollTo({ y: Math.max(0, y - 8), animated: false })
    }
  }
  const jump = (id: string) => {
    active.set(id)
    scroll?.scrollTo({ y: Math.max(0, (offsets.get(id) ?? 0) - 8), animated: true })
  }
  // 目录跟随滚动：取顶边以上最后一个节（到底时取最后一节）
  const follow = (y: number, atEnd: boolean) => {
    if (atEnd) return active.set(anchors[anchors.length - 1]!.id)
    let current = anchors[0]!.id
    for (const a of anchors) if ((offsets.get(a.id) ?? Infinity) <= y + 40) current = a.id
    active.set(current)
  }
  return (
    <View class="flex-1 min-h-0" classList={{ 'flex-row': !compactToc() }}>
      <If when={compactToc()}>
        <FocusRegion id="gallery-toc" order={5} class="shrink-0" entry={() => () => tocTrigger?.focus()}>
          <View class="px-5 py-1.5 border-b border-border">
            <SelectMenu block testID="doc-compact-toc" accessibilityLabel={c().onThisPage} searchable={false}
              options={anchors.map((a) => ({ value: a.id, label: a.title }))} value={active()} onChange={jump}
              trigger={<SelectTrigger block testID="doc-compact-toc" viewRef={(node) => { tocTrigger = node }} prefix={c().onThisPage} value={anchors.find((a) => a.id === active())?.title} accessibilityLabel={c().onThisPage} />}
            />
          </View>
        </FocusRegion>
      </If>
      <ReadingPane nav={props.navigation} label={doc.title} firstControl={() => bodyFocus} scroll={reading}>
      <Scroll
        testID="gallery-scroll"
        ref={(node) => { scroll = node; reading.ref(node) }}
        class="flex-1"
        scrollbar={scrollbarTheme()}
        scrollEventThrottle={50}
        onLayout={reading.onLayout}
        onScroll={(e) => { reading.onScroll(e); follow(e.offset.y, e.offset.y + e.size.height >= e.contentSize.height - 4) }}
      >
        <View testID={`gallery-page-${doc.key}`} class="pt-6 pb-10 gap-4 max-w-[960px]" classList={{ 'px-7': windowSize().width >= 720, 'px-10': windowSize().width < 720 }}>
          <If
            when={slim()}
            else={<Header group={props.group} title={doc.title} summary={doc.summary} pageKey={doc.key} components={doc.components} showApi={(name) => {
              apiFilter.set(name)
              jump('api')
            }} untranslated={!translated} />}
          >
            <View class="flex-row items-center gap-3">
              <Text class="flex-1 min-w-0 text-heading font-semibold text-foreground">{doc.title}</Text>
              <Button testID="doc-open-docs" variant="outline" size="sm" icon="external-link" tooltip={c().readDocsTip} onPress={() => props.onOpenDoc?.(doc.key)}>
                {c().readDocs}
              </Button>
            </View>
          </If>
          <SectionTitle id="usage" title={doc.usage.title} onLayout={mark} />
          <ExampleBlock pageKey={doc.key} example={doc.usage} render={props.examples[doc.usage.fn]} showTitle={false} focusRef={(focus) => (bodyFocus = focus)} />
          <If when={!slim()}>
            <SectionTitle id="import" title={c().import} onLayout={mark} />
            <CodeBlock testID="doc-import" code={PAGE_IMPORTS[doc.key]!} />
          </If>
          <If when={examples.length > 0}>
            <SectionTitle id="examples" title={c().examples} onLayout={mark} />
            <Each of={examples} key={(ex) => ex.fn}>
              {(ex) => <ExampleBlock pageKey={doc.key} example={ex()} mark={mark} render={props.examples[ex().fn]} />}
            </Each>
          </If>
          <If when={props.extras?.length}>
            <SectionTitle id="extras" title={c().extras} onLayout={mark} />
            <Each of={props.extras ?? []} key={(_, index) => index}>
              {(Extra) => {
                const Render = Extra()
                return <Render />
              }}
            </Each>
          </If>
          <If when={!slim() && (doc.keyboard?.length || doc.a11y?.length)}>
            <SectionTitle id="a11y" title={c().a11y} onLayout={mark} />
            <If when={doc.keyboard?.length}>
              <Card variant="outline" size="sm" testID="doc-keyboard">
                <Each of={doc.keyboard ?? []} key={(k) => k.keys}>
                  {(k) => (
                    <View class="flex-row items-center gap-3 py-1">
                      <View class="w-[160px] flex-row flex-wrap gap-1">
                        <Each of={k().keys.split(' / ')} key={(key) => key}>
                          {(key) => <Kbd>{key()}</Kbd>}
                        </Each>
                      </View>
                      <Text class="flex-1 text-small text-foreground">{k().action}</Text>
                    </View>
                  )}
                </Each>
              </Card>
            </If>
            <Each of={doc.a11y ?? []} key={(line) => line}>
              {(line) => <View class="flex-row gap-2"><Text class="text-small text-foreground"><SeparatorDot textSize="small" color="inherit" /></Text><Text class="flex-1 text-small text-foreground">{line()}</Text></View>}
            </Each>
          </If>
          <If when={!slim()}>
          <SectionTitle id="guidelines" title={c().guidelines} onLayout={mark} />
          <View class="gap-4" classList={{ 'flex-row': !compactToc() }}>
            <View class="gap-2 items-start" classList={{ 'flex-1': !compactToc() }}>
              <Tag tone="success" label={c().dos} />
              <Each of={doc.dos} key={(d) => d}>
                {(d) => <View class="flex-row gap-2"><Text class="text-small text-foreground"><SeparatorDot textSize="small" color="inherit" /></Text><Text class="flex-1 text-small text-foreground">{d()}</Text></View>}
              </Each>
            </View>
            <View class="gap-2 items-start" classList={{ 'flex-1': !compactToc() }}>
              <Tag tone="destructive" label={c().donts} />
              <Each of={doc.donts} key={(d) => d}>
                {(d) => <View class="flex-row gap-2"><Text class="text-small text-foreground"><SeparatorDot textSize="small" color="inherit" /></Text><Text class="flex-1 text-small text-foreground">{d()}</Text></View>}
              </Each>
            </View>
          </View>
          <SectionTitle id="api" title="API" onLayout={mark} />
          <ApiSection components={doc.components} bare filter={apiFilter()} onFilter={(value) => apiFilter.set(value)} />
          </If>
          <If when={!slim() && doc.related?.length}>
            <SectionTitle id="related" title={c().related} onLayout={mark} />
            <View class="flex-row flex-wrap items-center gap-2">
              <Each of={doc.related ?? []} key={(k) => k}>
                {(k) => <Tag testID={`doc-related-${k()}`} variant="outline" label={props.labelOf?.(k()) ?? k()} onPress={() => props.onNavigate(k())} />}
              </Each>
            </View>
          </If>
          <Divider />
          <PrevNext prev={props.prev} next={props.next} onNavigate={props.onNavigate} />
        </View>
      </Scroll>
      </ReadingPane>
      <If when={!compactToc()}><Toc anchors={anchors} active={active()} onJump={jump} onBackToNav={props.navigation.backToNav} /></If>
    </View>
  )
}

/** 指南页（介绍、快速开始） */
export function GuideDocPage(props: { doc: GuideDoc; prev: DocNav; next: DocNav; onNavigate: (key: string) => void; navigation: ReadingNav }) {
  const { doc, translated } = localizeDoc(props.doc, galleryLocale())
  let copyFocus: (() => void) | undefined
  const reading = readingScroll()
  return (
    <ReadingPane nav={props.navigation} label={doc.title} firstControl={() => copyFocus} scroll={reading}>
    <Scroll testID="gallery-scroll" class="flex-1" scrollbar={scrollbarTheme()} ref={reading.ref} onLayout={reading.onLayout} onScroll={reading.onScroll} scrollEventThrottle={50}>
      <View testID={`gallery-page-${doc.key}`} class="px-8 pt-6 pb-10 gap-4 max-w-[760px]">
        <Header group="开始" title={doc.title} summary={doc.summary} pageKey={doc.key} untranslated={!translated} entryRef={(focus) => (copyFocus = focus)} />
        <Prose testID="doc-guide" markdown={doc.markdown} />
        <Divider />
        <PrevNext prev={props.prev} next={props.next} onNavigate={props.onNavigate} />
      </View>
    </Scroll>
    </ReadingPane>
  )
}
