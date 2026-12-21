import { Image, Text, View, token } from 'nsh'
import { Avatar, Badge, CheckMark, Icon, Kbd, ProgressRing, RadioMark, RatioBar, Tag, withAlpha } from 'nacre-ui'
import gallery from '../../docs/gallery.json'
import { tx } from '../../docs/i18n'
import { brandShell } from './brandArt'
import type { GalleryPage } from './pages'

const { series } = gallery
const tones = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'brand'] as const

/** 缩略图里只放只读图形，不让示意控件截走卡片点击或成为第二个键盘停点。 */
export function TileArt(props: { page: GalleryPage }) {
  const index = Array.from(props.page.key).reduce((n, ch) => n + ch.charCodeAt(0), 0) % tones.length
  const tint = () => withAlpha(String(token(tones[index]!)), 0.11)
  const wash = () => withAlpha(String(token('brand')), 0.03)
  return (
    <View class="h-28 items-center justify-center bg-surface" style={{ pointerEvents: 'none', backgroundImage: `linear-gradient(140deg, ${tint()}, ${wash()})` }}>
      <Sample page={props.page} />
    </View>
  )
}

function Sample(props: { page: GalleryPage }) {
  const page = props.page
  if (page.key === 'avatar') return <View class="flex-row items-center gap-1">
    <Avatar name="Mia" size={28} self /><Avatar name="Yuki" size={36} /><Avatar name="Alex" size={28} />
  </View>
  if (page.key === 'charts') return <View class="flex-row gap-1 items-end">
    <Each of={series.slice(4, 20)}>{(v, index) => (
      <View class="w-1.5 rounded-sm bg-brand" style={{ height: v() / 6, opacity: index() === 11 ? 1 : 0.45 }} />
    )}</Each>
  </View>
  if (page.key === 'kbd') return <View class="flex-row items-center gap-2">
    <Kbd surface="raised">⌘</Kbd><Kbd surface="raised">K</Kbd>
  </View>
  if (page.key === 'progress') return <View class="w-32 gap-2">
    <RatioBar label={page.label} ratio={0.72} tone="brand" />
    <RatioBar label={page.label} ratio={0.44} tone="brand-soft" />
  </View>
  if (page.key === 'stat-card') return <View class="flex-row items-center gap-2">
    <ProgressRing value={0.82} size={34} accessibilityLabel="82%" /><Text class="text-title font-semibold text-foreground">82%</Text>
  </View>
  if (page.key === 'chat-message' || page.key === 'chat-reply') return <View class="gap-1.5">
    <View class="rounded-xl rounded-bl-sm bg-background px-3 py-1"><Text class="text-small text-foreground">{tx('你好，Nacre UI', 'Hello, Nacre UI', 'こんにちは、Nacre UI', '你好，Nacre UI')}</Text></View>
    <View class="self-end rounded-xl rounded-br-sm bg-brand px-3 py-1"><Icon name="check-check" color="brand-foreground" size={13} /></View>
  </View>
  if (page.key === 'skeleton') return <View class="w-28 gap-2">
    <View class="h-2.5 rounded-full bg-brand/35" /><View class="h-2.5 w-20 rounded-full bg-brand/15" />
  </View>
  if (page.key === 'tag' || page.key === 'choice-chip') return <View class="flex-row gap-2">
    <Tag tone="brand" label="Nacre UI" /><Tag tone="success" label="TSX" />
  </View>
  if (page.key === 'command-palette') return <View class="rounded-lg bg-card border border-border px-2.5 py-2 gap-2">
    <View class="flex-row gap-2 items-center">
      <Icon name="search" color="muted-foreground" size={13} /><View class="w-16 h-1.5 rounded-full bg-foreground/15" /><Kbd>⌘ K</Kbd>
    </View>
    <View class="flex-row bg-brand/10 gap-2 p-1.5 rounded-md items-center">
      <Icon name="sparkles" color="brand" size={13} /><View class="h-1.5 w-12 rounded-full bg-brand/50" />
    </View>
  </View>
  if (page.key === 'motion') return <View class="flex-row gap-1.5 items-center">
    <View class="w-4 h-4 rounded-full bg-brand/20" /><View class="w-6 h-6 rounded-full bg-brand/40" />
    <View class="w-8 h-8 rounded-full bg-brand items-center justify-center"><Icon name="play" size={15} color="brand-foreground" /></View>
  </View>
  if (page.key === 'slider') return <View class="relative w-32 justify-center">
    <RatioBar label={page.label} ratio={0.62} size="sm" tone="brand" />
    <View class="absolute left-[56%] rounded-full border border-control-border bg-card w-4 h-4" />
  </View>
  if (page.key === 'switch') return <View class="flex-row gap-2">
    <View class="w-9 h-5 rounded-full p-0.5 bg-fill-strong"><View class="w-4 h-4 rounded-full bg-card" /></View>
    <View class="w-9 h-5 rounded-full p-0.5 items-end bg-brand"><View class="w-4 h-4 rounded-full bg-brand-foreground" /></View>
  </View>
  if (page.key === 'checkbox') return <View class="flex-row gap-3">
    <CheckMark checked={false} /><CheckMark checked={false} mixed /><CheckMark checked />
  </View>
  if (page.key === 'radio') return <View class="flex-row gap-3"><RadioMark checked={false} /><RadioMark checked /></View>
  if (page.key === 'badge') return <View class="flex-row items-center gap-2">
    <Badge count={3} /><Badge count={12} tone="neutral" /><Badge count={120} tone="destructive" />
  </View>
  if (page.key === 'button') return <View class="flex-row items-center gap-2">
    <View class="bg-card py-1.5 px-3 border border-border rounded-(--r-control-sm)"><Text class="text-body text-foreground">{tx('取消', 'Cancel', '取消', '取消')}</Text></View>
    <View class="bg-primary py-1.5 px-3 border border-primary rounded-(--r-control-sm)"><Text class="text-body text-primary-foreground">{tx('保存', 'Save', '保存', '儲存')}</Text></View>
  </View>
  if (page.key === 'grow-menu' || page.key === 'presence' || page.key === 'sidebar-status-entry') return <View class="flex-row p-2 gap-2 rounded-lg bg-card items-center">
    <Avatar name="Maya" size={26} self />
    <View class="gap-0.5"><Text class="text-body font-medium text-foreground">Maya</Text>
      <Tag variant="dot" tone="success" label={tx('在线', 'Online', 'オンライン', '在線')} />
    </View>
    <If when={page.key === 'grow-menu'}><Icon name="chevrons-up-down" color="muted-foreground" size={13} /></If>
  </View>
  if (page.key === 'media-viewer' || page.key === 'media-button') return <View class="rounded-lg p-1 border border-border bg-card">
    <Image src={brandShell()} accessible={false} class="h-14 w-24 rounded-md bg-brand/10" style={{ objectFit: 'cover' }} />
  </View>
  if (page.key === 'tabs' || page.key === 'segmented') return <View class="flex-row items-center bg-fill-strong rounded-lg gap-2 p-0.5 pr-2">
    <View class="bg-card px-3 py-1.5 rounded-md"><Icon name="monitor" size={15} color="brand" /></View>
    <Icon name="sun" size={15} color="muted-foreground" /><Icon name="moon" size={15} color="muted-foreground" />
  </View>
  if (page.group === '输入与选择' || page.group === '菜单' || page.key === 'filter') return <View class="gap-1.5">
    <If when={page.key === 'field'}><View class="bg-foreground/30 rounded-full w-10 h-1.5" /></If>
    <View class="flex-row items-center gap-3 bg-card px-3 py-2 rounded-(--r-control-sm) border border-input">
      <Icon name={page.icon} color="muted-foreground" size={14} />
      <View class="w-16 h-1.5 rounded-full bg-foreground/15" />
      <If when={['select','cascader','combobox','dropdown-menu'].includes(page.key)}><Icon name="chevron-down" size={12} color="muted-foreground" /></If>
    </View>
  </View>
  if (page.group === '列表与查询' || page.group === '布局与容器' || ['chat-timeline','timeline','sidebar'].includes(page.key)) return <View class="bg-card rounded-lg p-2.5 gap-2 border border-border">
    <View class="flex-row gap-2 items-center">
      <Icon name={page.icon} size={14} color="brand" />
      <View class="h-1.5 rounded-full w-20 bg-brand/40" />
    </View>
    <View class="h-1 rounded-full bg-foreground/15" />
    <If when={page.key !== 'divider'}><View class="h-1 w-16 rounded-full bg-foreground/15" /></If>
  </View>
  if (page.group === '浮层' || page.group === '反馈') return <View class="gap-2 bg-card p-2.5 rounded-lg border border-border">
    <View class="flex-row gap-2 items-center">
      <Icon name={page.icon} color={page.key === 'alert' ? 'warning' : 'brand'} size={15} />
      <View class="bg-foreground/20 h-1.5 w-20 rounded-full" />
    </View>
    <If when={page.key === 'dialog' || page.key === 'drawer'}><View class="h-3 w-9 rounded self-end bg-brand" /></If>
  </View>
  return <View class="rounded-xl border border-border bg-background p-2.5">
    <Icon name={page.icon} color="brand" size={22} />
  </View>
}
