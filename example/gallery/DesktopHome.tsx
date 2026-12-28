import { Image, Text, View, colorScheme, signal } from 'nsh'
import { Button, Segmented } from 'nacre-ui'
import { HomeBoard } from './HomeBoard'
import { tx } from '../../docs/i18n'
import { brandShell, pearlLight } from './brandArt'
import chatLight from '../assets/site/showcase/chat-light-960.webp'
import chatDark from '../assets/site/showcase/chat-dark-960.webp'
import dashboardLight from '../assets/site/showcase/dashboard-light-960.webp'
import dashboardDark from '../assets/site/showcase/dashboard-dark-960.webp'
import recordsLight from '../assets/site/showcase/records-list-light-960.webp'
import recordsDark from '../assets/site/showcase/records-list-dark-960.webp'
import { categories, componentName, components, exampleCount } from './Catalog'
import { g } from './lang'
import { Workbench } from './Workbench'

type HomeProps = { onNavigate: (key: string) => void; onBrowse: (group: string) => void }
const examples = components.reduce((sum, page) => sum + exampleCount(page), 0)
const families = components.length

function Hero(props: HomeProps & { width: number }) {
  const wide = () => props.width >= 660
  return (
    <View class="relative flex-row items-center rounded-2xl overflow-hidden" style={{ backgroundImage: pearlLight() }}>
      <View class="flex-1 gap-4" classList={{ 'p-9': wide(), 'p-5': !wide() }}>
        <View class="gap-1.5">
          <Text class="font-bold text-foreground" style={{ fontSize: wide() ? 62 : 40, letterSpacing: wide() ? -3 : -2 }}>Nacre UI</Text>
          <Text class="font-semibold text-foreground" classList={{ 'text-heading': wide(), 'text-title': !wide() }}>
            {tx('用 TSX 写组件，Rust 驱动原生体验', 'Write components in TSX. Native UI powered by Rust.', 'TSX で書くコンポーネント。Rust が支えるネイティブ体験。', '用 TSX 寫元件，Rust 驅動原生體驗')}
          </Text>
          <Text class="text-body text-muted-foreground">{tx(
            `${families} 个组件家族，${examples} 个可运行的桌面示例。`, `${families} component families and ${examples} live desktop examples.`,
            `${families} のコンポーネント群と ${examples} 件のデスクトップ使用例。`, `${families} 個元件家族，${examples} 個可執行的桌面範例。`,
          )}</Text>
        </View>
        <View class="flex-row items-center flex-wrap gap-2 pt-1">
          <Button testID="gallery-open-catalog" size="md" variant="primary" trailingIcon="arrow-right" onPress={() => props.onBrowse('')}>
            {tx('打开画廊', 'Open gallery', 'ギャラリーを開く', '開啟畫廊')}
          </Button>
          <Button testID="gallery-start" size="md" variant="outline" onPress={() => props.onNavigate('quick-start')}>{g('快速开始')}</Button>
          <Button testID="gallery-home-ai" size="md" variant="ghost" icon="sparkles" onPress={() => props.onNavigate('ai')}>{g('AI 与 MCP')}</Button>
        </View>
      </View>
      <If when={props.width >= 480}>
        <Image src={brandShell()} accessible={false} style={{ width: Math.min(430, props.width * (wide() ? 0.42 : 0.32)), height: wide() ? 274 : 188, objectFit: 'contain' }} />
      </If>
    </View>
  )
}

function Showcase(props: { onNavigate: HomeProps['onNavigate']; width: number }) {
  const screens = [
    { value: 'chat', label: tx('会话', 'Conversations', '会話', '對話'), light: chatLight, dark: chatDark, pages: ['sidebar', 'list', 'chat-message', 'composer', 'avatar'] },
    { value: 'dashboard', label: tx('工作看板', 'Dashboard', 'ダッシュボード', '工作看板'), light: dashboardLight, dark: dashboardDark, pages: ['stat-card', 'segmented', 'tag', 'card', 'tooltip'] },
    { value: 'records', label: tx('会话记录', 'Records', '会話履歴', '對話記錄'), light: recordsLight, dark: recordsDark, pages: ['filter', 'table', 'select'] },
  ]
  const selected = signal('chat')
  const screen = () => screens.find(item => item.value === selected())!
  const title = tx('从组件到工作台', 'Inside the workspace', 'アプリでの使用例', '從元件到工作台')
  return (
    <View class="gap-3">
      <View class="flex-row flex-wrap gap-3 items-center justify-between">
        <Text class="text-heading font-semibold text-foreground">{title}</Text>
        <Segmented testID="home-screens" tabs accessibilityLabel={title} value={selected()} options={screens} onChange={selected.set} />
      </View>
      <View class="rounded-2xl border border-border bg-surface items-center px-4 py-5 gap-3">
        <Image testID="home-screen" accessibilityLabel={screen().label} src={colorScheme() === 'dark' ? screen().dark : screen().light}
          style={{ width: Math.min(920, props.width - 36), height: Math.min(920, props.width - 36) * 592 / 960, objectFit: 'contain' }} />
        <View class="flex-row flex-wrap justify-center gap-2">
          <Each of={screen().pages} key={id => id}>
            {id => <Button size="xs" variant="ghost" trailingIcon="chevron-right" testID={`showcase-${id()}`} onPress={() => props.onNavigate(id())}>
              {componentName(components.find(p => p.key === id())!)}
            </Button>}
          </Each>
        </View>
      </View>
    </View>
  )
}

export function DesktopHome(props: HomeProps) {
  const width = signal(900)
  const columns = () => Math.max(1, Math.min(4, Math.floor(width() / 222)))
  return (
    <View testID="gallery-page-overview" class="gap-8" onLayout={e => width.set(e.bounds.size.width)}>
      <Hero onNavigate={props.onNavigate} onBrowse={props.onBrowse} width={width()} />
      <HomeBoard width={width()} onNavigate={props.onNavigate} onBrowse={props.onBrowse} />
      <Workbench width={width()} onNavigate={props.onNavigate} />
      <Showcase width={width()} onNavigate={props.onNavigate} />
      <View class="gap-3">
        <View class="flex-row items-center justify-between gap-2 flex-wrap">
          <Text class="text-heading font-semibold text-foreground">{tx('按分类浏览', 'Browse by category', 'カテゴリー別', '按分類瀏覽')}</Text>
          <Button variant="subtle" icon="clipboard-check" testID="gallery-baseline" onPress={() => props.onNavigate('baseline')}>{g('组件基线')}</Button>
        </View>
        <View class="flex-row flex-wrap gap-3">
          <Each of={categories} key={item => item.group}>
            {item => (
              <View style={{ width: Math.floor((width() + 12) / columns()) - 12 }} class="gap-1 py-2 border-t border-border">
                <View class="flex-row items-center">
                  <Button testID={`home-group-${item().group}`} variant="ghost" trailingIcon="chevron-right" onPress={() => props.onBrowse(item().group)}>
                    {g(item().group) + '  ' + item().items.length}
                  </Button>
                </View>
                <Each of={item().items} key={p => p.key}>
                  {page => <View class="flex-row"><Button size="xs" testID={`gallery-home-${page().key}`} variant="subtle"
                    onPress={() => props.onNavigate(page().key)}>{componentName(page())}</Button></View>}
                </Each>
              </View>
            )}
          </Each>
        </View>
      </View>
    </View>
  )
}
