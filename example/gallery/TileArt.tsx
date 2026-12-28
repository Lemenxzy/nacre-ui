import { Image, Text, View, token } from 'nsh'
import { Avatar, Icon, ProgressRing, withAlpha } from 'nacre-ui'
import gallery from '../../docs/gallery.json'
import { tx } from '../../docs/i18n'
import { brandShell } from './brandArt'
import type { GalleryPage } from './pages'

const { series } = gallery
const tones = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'brand'] as const

/** 手机首页「精选组件」的缩略图。只放只读图形，不让示意控件截走卡片点击或成为第二个键盘停点。目录里的画面在 tiles/ */
export function TileArt(props: { page: GalleryPage }) {
  const index = Array.from(props.page.key).reduce((n, ch) => n + ch.charCodeAt(0), 0) % tones.length
  const tint = () => withAlpha(String(token(tones[index]!)), 0.11)
  const wash = () => withAlpha(String(token('brand')), 0.03)
  return (
    <View class="h-28 items-center justify-center bg-surface" style={{ pointerEvents: 'none', backgroundImage: `linear-gradient(140deg, ${tint()}, ${wash()})` }}>
      <TileSample page={props.page} />
    </View>
  )
}

function TileSample(props: { page: GalleryPage }) {
  const page = props.page
  if (page.key === 'charts') return <View class="flex-row gap-1 items-end">
    <Each of={series.slice(4, 20)}>{(v, index) => (
      <View class="w-1.5 rounded-sm bg-brand" style={{ height: v() / 6, opacity: index() === 11 ? 1 : 0.45 }} />
    )}</Each>
  </View>
  if (page.key === 'chat-message') return <View class="gap-1.5">
    <View class="rounded-xl rounded-bl-sm bg-background px-3 py-1"><Text class="text-small text-foreground">{tx('你好，Nacre UI', 'Hello, Nacre UI', 'こんにちは、Nacre UI', '你好，Nacre UI')}</Text></View>
    <View class="self-end rounded-xl rounded-br-sm bg-brand px-3 py-1"><Icon name="check-check" color="brand-foreground" size={14} /></View>
  </View>
  if (page.key === 'motion') return <View class="flex-row gap-1.5 items-center">
    <View class="w-4 h-4 rounded-full bg-brand/20" /><View class="w-6 h-6 rounded-full bg-brand/40" />
    <View class="w-8 h-8 rounded-full bg-brand items-center justify-center"><Icon name="play" size={16} color="brand-foreground" /></View>
  </View>
  if (page.key === 'avatar') return <View class="flex-row items-center gap-1">
    <Avatar name="Mia" size={28} self /><Avatar name="Yuki" size={36} /><Avatar name="Alex" size={28} />
  </View>
  if (page.key === 'stat-card') return <View class="flex-row items-center gap-2">
    <ProgressRing value={0.82} size={34} accessibilityLabel="82%" /><Text class="text-title font-semibold text-foreground">82%</Text>
  </View>
  if (page.key === 'media-viewer') return <View class="rounded-lg p-1 border border-border bg-card">
    <Image src={brandShell()} accessible={false} class="h-14 w-24 rounded-md bg-brand/10" style={{ objectFit: 'cover' }} />
  </View>
  return <View class="rounded-xl border border-border bg-background p-2.5">
    <Icon name={page.icon} color="brand" size={20} />
  </View>
}
