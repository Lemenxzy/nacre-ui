import { Image, Scroll, Text, View, safeArea, windowSize } from 'nsh'
import { FOCUS_OUTLINE_INSET, touchContentInset, touchPageValue, touchTextStyle, Button, Icon, TouchGroup, TouchRow, touchTabBarInset } from 'nacre-ui'
import { tx } from '../../docs/i18n'
import gallery from '../../docs/gallery.json'
import { brandShell, pearlLight } from './brandArt'
import { TouchHomeBoard } from './HomeBoard'
import { g } from './lang'
import { touchCatalog, touchLabel } from './touchCategories'
import { TileArt } from './TileArt'
import { labTitle } from './TouchWorkbench'

const featured = gallery.featured.flatMap(key => touchCatalog.components.filter(p => p.key === key)).slice(0, 6)
type HomeProps = { onOpen: (key: string) => void; onBrowse: () => void }

export function TouchHome(props: HomeProps) {
  // 短屏先收紧插图和留白，让看板的四个指标留在首屏
  const compact = () => windowSize().height - safeArea().top - touchTabBarInset() < 672
  return <Scroll testID="touch-home" class="flex-1">
    <View class="pt-1" style={{ gap: compact() ? 12 : touchPageValue('m-section-gap'), paddingBottom: touchTabBarInset() }}>
      <View class="bg-card rounded-3xl overflow-hidden" style={{
        marginHorizontal: touchPageValue('m-page-inset'), paddingHorizontal: touchPageValue('m-card-inset'),
        paddingVertical: compact() ? 12 : touchPageValue('m-card-inset'), gap: compact() ? 8 : 12,
        borderCurve: 'continuous', backgroundImage: pearlLight(),
      }}>
        <View class="flex-row items-center">
          <View class="flex-1" style={{ gap: touchPageValue('m-label-gap') }}>
            <Text testID="touch-hero-title" class="text-foreground" style={touchTextStyle('section')}>{tx('用 TSX 写组件', 'Write UI in TSX', 'TSX で書く UI', '用 TSX 寫元件')}</Text>
            <Text class="text-m-small text-text-secondary">{tx('Rust 驱动原生体验', 'Native UI powered by Rust', 'Rust が支えるネイティブ体験', 'Rust 驅動原生體驗')}</Text>
          </View>
          <Image src={brandShell()} accessible={false} style={{ width: '38%', maxWidth: 130, height: compact() ? 64 : 104, objectFit: 'contain' }} />
        </View>
        <View class="flex-row flex-wrap" style={{ gap: touchPageValue('m-content-gap') }}>
          <Button testID="touch-home-gallery" class="flex-1" variant="primary" size="md" onPress={props.onBrowse}>{g('组件画廊')}</Button>
          <Button testID="touch-start" class="flex-1" variant="outline" size="md" onPress={() => props.onOpen('quick-start')}>{tx('快速开始', 'Quick start', 'はじめる', '快速開始')}</Button>
        </View>
      </View>
      <TouchGroup>
        <TouchRow testID="touch-lab" label={labTitle()} leading={<Icon name="sliders-horizontal" />} chevron
          description={tx('调节控件、排版和投影，复制主题参数', 'Adjust controls, type and shadows', '部品、文字、影を調整してコピー', '調整控制項、排版和投影，複製主題參數')} onPress={() => props.onOpen('workbench')} />
      </TouchGroup>
      <TouchHomeBoard onOpen={props.onOpen} />
      <View style={{ gap: touchPageValue('m-content-gap') }}>
        <Text role="header" class="text-muted-foreground" style={{ ...touchTextStyle('group'), paddingHorizontal: touchContentInset() }}>{tx('精选组件', 'Featured components', 'おすすめ', '精選元件')}</Text>
        <Scroll horizontal class="h-40">
          <View class="flex-row gap-3" style={{ paddingHorizontal: touchPageValue('m-page-inset') }}>
            <Each of={featured} key={page => page.key}>
              {page => <View role="button" accessibilityLabel={touchLabel(page())} testID={'touch-feature-' + page().key}
                class={`group rounded-3xl bg-card w-48 overflow-hidden ${FOCUS_OUTLINE_INSET}`} style={{ borderCurve: 'continuous' }} onPress={() => props.onOpen(page().key)}>
                <TileArt page={page()} />
                <View class="flex-row items-center h-12" style={{ paddingHorizontal: touchPageValue('m-card-inset') }}>
                  <Text class="flex-1 truncate text-foreground" style={touchTextStyle('group')}>{touchLabel(page())}</Text><Icon name="chevron-right" size={16} />
                </View>
                <View accessible={false} class="absolute inset-0 pointer-events-none group-active:bg-touch-press" />
              </View>}
            </Each>
          </View>
        </Scroll>
      </View>
      <TouchGroup>
        <TouchRow testID="touch-home-ai" label={g('AI 与 MCP')} leading={<Icon name="sparkles" />} chevron onPress={() => props.onOpen('ai')} />
      </TouchGroup>
    </View>
  </Scroll>
}
